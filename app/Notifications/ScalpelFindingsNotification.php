<?php

declare(strict_types=1);

namespace App\Notifications;

use App\Listeners\SendScalpelAlert;
use Hryagstn\Scalpel\Data\Finding;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Str;

/**
 * What a scheduled Scalpel scan found on one server: findings at or above the alert
 * severity, an incomplete scan, or, with neither, that an earlier alert has cleared.
 */
class ScalpelFindingsNotification extends Notification
{
    public const int MAX_LISTED_FINDINGS = 20;

    /**
     * @param  list<Finding>  $findings  The findings at or above the alert severity.
     * @param  string  $scanStatus  Scalpel's scan status: complete, partial or failed.
     */
    public function __construct(
        public readonly string $host,
        public readonly array $findings,
        public readonly string $scanStatus,
    ) {}

    public static function isIncomplete(string $scanStatus): bool
    {
        return in_array($scanStatus, ['partial', 'failed'], true);
    }

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        if ($this->findings !== []) {
            return $this->findingsMessage();
        }

        if (self::isIncomplete($this->scanStatus)) {
            return (new MailMessage)
                ->error()
                ->subject($this->subject('scan incomplete'))
                ->line("The scheduled Scalpel scan on {$this->host} finished with status `{$this->scanStatus}`, so some files were not checked. Unreadable files or directories can hide intrusion evidence.")
                ->line('Run this on the server to see which scanners did not finish:')
                ->line($this->command());
        }

        return (new MailMessage)
            ->success()
            ->subject($this->subject('findings resolved'))
            ->line("The latest Scalpel scan on {$this->host} completed and found nothing at " . SendScalpelAlert::ALERT_SEVERITY->value . ' or above.');
    }

    private function findingsMessage(): MailMessage
    {
        $count     = count($this->findings);
        $threshold = SendScalpelAlert::ALERT_SEVERITY->value;

        $message = (new MailMessage)
            ->error()
            ->subject($this->subject("{$count} {$threshold}+ " . Str::plural('finding', $count)))
            ->line("A scheduled Scalpel scan found possible intrusion evidence on {$this->host}:");

        foreach (array_slice($this->findings, 0, self::MAX_LISTED_FINDINGS) as $finding) {
            $location = $finding->line === null ? $finding->file : "{$finding->file}:{$finding->line}";

            $message->line(sprintf(
                '**%s** · %s · %s: %s',
                $finding->severity->value,
                $this->escapeMarkdown($finding->scannerName),
                $this->escapeMarkdown($location),
                $this->escapeMarkdown($finding->description),
            ));
        }

        if ($count > self::MAX_LISTED_FINDINGS) {
            $message->line('…and ' . ($count - self::MAX_LISTED_FINDINGS) . ' more.');
        }

        if (self::isIncomplete($this->scanStatus)) {
            $message->line("The scan was also incomplete (`{$this->scanStatus}`), so some files were not checked.");
        }

        return $message
            ->line('Run this on the server for the full report:')
            ->line($this->command());
    }

    /**
     * File names and descriptions come from the scanned files, so an attacker could name a
     * file to render as a link or formatting in the email. Escape every Markdown control character.
     */
    private function escapeMarkdown(string $text): string
    {
        return addcslashes($text, '\\`*_{}[]()#+-.!|~');
    }

    private function subject(string $summary): string
    {
        return '[' . Config::string('app.name') . "] Scalpel: {$summary} on {$this->host}";
    }

    private function command(): string
    {
        return '`php artisan scalpel:scan --only=' . SendScalpelAlert::SCANNERS . '`';
    }
}
