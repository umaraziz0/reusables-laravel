<?php

declare(strict_types=1);

use App\Notifications\ScalpelFindingsNotification;
use Hryagstn\Scalpel\Data\Finding;
use Hryagstn\Scalpel\Data\FindingCollection;
use Hryagstn\Scalpel\Data\Severity;
use Hryagstn\Scalpel\Events\ScanFinished;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;

beforeEach(function (): void {
    $this->app->detectEnvironment(fn (): string => 'production');
    Config::set('app.dev_email', 'dev@example.com');
});

function scalpelFinding(Severity $severity, string $file = 'storage/app/public/shell.php'): Finding
{
    return Finding::make($severity, $file, null, "PHP file found in non-PHP zone 'storage'.", 'Structural Anomaly');
}

/**
 * @param  list<Finding>  $findings
 */
function finishScalpelScan(array $findings = [], string $context = 'scan', bool $incomplete = false): void
{
    $collection = new FindingCollection($findings);

    if ($incomplete) {
        $collection->markPartial();
    }

    event(new ScanFinished($collection, $context, 120.0));
}

it('emails DEV_EMAIL the findings at or above HIGH', function (): void {
    Notification::fake();
    $critical = scalpelFinding(Severity::CRITICAL, 'public/shell.php');
    $high     = scalpelFinding(Severity::HIGH);

    finishScalpelScan([$critical, $high, scalpelFinding(Severity::MEDIUM, '.env')]);

    Notification::assertSentOnDemandTimes(ScalpelFindingsNotification::class, 1);
    Notification::assertSentOnDemand(
        ScalpelFindingsNotification::class,
        fn (ScalpelFindingsNotification $notification, array $channels, AnonymousNotifiable $notifiable): bool => $notifiable->routes === ['mail' => 'dev@example.com']
            && $notification->findings === [$critical, $high]
            && $notification->host === gethostname(),
    );
});

it('does not email when every finding is below HIGH', function (): void {
    Notification::fake();

    finishScalpelScan([scalpelFinding(Severity::MEDIUM), scalpelFinding(Severity::LOW)]);

    Notification::assertNothingSent();
});

it('emails when the scan is incomplete even without findings', function (): void {
    Notification::fake();

    finishScalpelScan(incomplete: true);

    Notification::assertSentOnDemand(
        ScalpelFindingsNotification::class,
        fn (ScalpelFindingsNotification $notification): bool => $notification->findings === [] && $notification->scanStatus === 'partial',
    );
});

it('emails once while the same findings stay open and again when a new one appears', function (): void {
    Notification::fake();
    $open = scalpelFinding(Severity::HIGH);

    finishScalpelScan([$open]);
    finishScalpelScan([$open]);
    finishScalpelScan([$open, scalpelFinding(Severity::CRITICAL, 'public/new-shell.php')]);

    Notification::assertSentOnDemandTimes(ScalpelFindingsNotification::class, 2);
});

it('sends one resolved email when the findings clear', function (): void {
    Notification::fake();

    finishScalpelScan([scalpelFinding(Severity::HIGH)]);
    finishScalpelScan();
    finishScalpelScan();

    Notification::assertSentOnDemandTimes(ScalpelFindingsNotification::class, 2);
    Notification::assertSentOnDemand(
        ScalpelFindingsNotification::class,
        fn (ScalpelFindingsNotification $notification): bool => $notification->findings === [] && $notification->scanStatus === 'complete',
    );
});

it('does not email for a clean scan with no earlier alert', function (): void {
    Notification::fake();

    finishScalpelScan();

    Notification::assertNothingSent();
});

it('retries on the next run when the email fails to send', function (): void {
    Event::listen(MessageSending::class, fn (): never => throw new RuntimeException('SMTP down'));
    $finding = scalpelFinding(Severity::HIGH);

    expect(fn () => finishScalpelScan([$finding]))->toThrow(RuntimeException::class, 'SMTP down');

    Notification::fake();

    finishScalpelScan([$finding]);

    Notification::assertSentOnDemandTimes(ScalpelFindingsNotification::class, 1);
});

it('ignores baseline diff runs', function (): void {
    Notification::fake();

    finishScalpelScan([scalpelFinding(Severity::CRITICAL)], context: 'diff');

    Notification::assertNothingSent();
});

it('does not email outside production and staging', function (string $environment): void {
    $this->app->detectEnvironment(fn (): string => $environment);
    Notification::fake();

    finishScalpelScan([scalpelFinding(Severity::CRITICAL)]);

    Notification::assertNothingSent();
})->with(['local', 'testing']);

it('emails from staging', function (): void {
    $this->app->detectEnvironment(fn (): string => 'staging');
    Notification::fake();

    finishScalpelScan([scalpelFinding(Severity::CRITICAL)]);

    Notification::assertSentOnDemandTimes(ScalpelFindingsNotification::class, 1);
});

it('does not email when DEV_EMAIL is empty', function (): void {
    Config::set('app.dev_email', '');
    Notification::fake();

    finishScalpelScan([scalpelFinding(Severity::CRITICAL)]);

    Notification::assertNothingSent();
});
