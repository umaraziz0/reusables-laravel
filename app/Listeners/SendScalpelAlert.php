<?php

declare(strict_types=1);

namespace App\Listeners;

use App\Notifications\ScalpelFindingsNotification;
use Hryagstn\Scalpel\Data\Finding;
use Hryagstn\Scalpel\Data\Severity;
use Hryagstn\Scalpel\Events\ScanFinished;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Notification;

/**
 * Emails DEV_EMAIL when a scheduled Scalpel scan on this server finds HIGH or CRITICAL
 * intrusion evidence or comes back incomplete, and once more when that clears.
 *
 * Each server keeps a fingerprint of what it last reported, so an open finding is
 * reported once rather than on every run.
 */
class SendScalpelAlert
{
    /**
     * The scanners the scheduled scan runs: every scanner except the baseline diff.
     */
    public const string SCANNERS = 'structural,obfuscated,htaccess,userini,env';

    /**
     * The environments the scan is scheduled in and alerts from.
     *
     * @var list<string>
     */
    public const array ENVIRONMENTS = ['production', 'staging'];

    public const Severity ALERT_SEVERITY = Severity::HIGH;

    public function handle(ScanFinished $event): void
    {
        $recipient = Config::string('app.dev_email');

        if ($event->context !== 'scan' || $recipient === '' || ! App::environment(self::ENVIRONMENTS)) {
            return;
        }

        $host     = gethostname() ?: 'unknown';
        $status   = $event->findings->status();
        $alerting = array_values(array_filter(
            $event->findings->all(),
            fn (Finding $finding): bool => $finding->severity->meetsThreshold(self::ALERT_SEVERITY),
        ));

        $fingerprint = $alerting === [] && ! ScalpelFindingsNotification::isIncomplete($status)
            ? null
            : $this->fingerprint($alerting, $status);

        $cacheKey = "scalpel:alert-fingerprint:{$host}";

        if ($fingerprint === Cache::get($cacheKey)) {
            return;
        }

        Notification::route('mail', $recipient)
            ->notifyNow(new ScalpelFindingsNotification($host, $alerting, $status));

        if ($fingerprint === null) {
            Cache::forget($cacheKey);
        } else {
            Cache::forever($cacheKey, $fingerprint);
        }
    }

    /**
     * @param  list<Finding>  $findings
     */
    private function fingerprint(array $findings, string $status): string
    {
        $entries = array_map(
            fn (Finding $finding): string => implode('|', [$finding->severity->value, $finding->scannerName, $finding->file, $finding->line ?? '', $finding->description]),
            $findings,
        );

        sort($entries);

        return hash('sha256', $status . "\n" . implode("\n", $entries));
    }
}
