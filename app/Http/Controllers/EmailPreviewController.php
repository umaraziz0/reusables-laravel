<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Notifications\ScalpelFindingsNotification;
use Hryagstn\Scalpel\Data\Finding;
use Hryagstn\Scalpel\Data\Severity;
use Illuminate\Http\Request;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Notifications\Messages\MailMessage;

class EmailPreviewController extends Controller
{
    /**
     * Preview the Scalpel alert email. `?state=` picks alert (default), incomplete or resolved.
     */
    public function scalpelAlert(Request $request): MailMessage
    {
        $notification = match ($request->query('state')) {
            'incomplete' => new ScalpelFindingsNotification('web-1', [], 'partial'),
            'resolved'   => new ScalpelFindingsNotification('web-1', [], 'complete'),
            default      => new ScalpelFindingsNotification('web-1', $this->sampleFindings(), 'complete'),
        };

        return $notification->toMail(new AnonymousNotifiable);
    }

    /**
     * More findings than the email lists, so the preview shows the overflow line.
     *
     * @return list<Finding>
     */
    private function sampleFindings(): array
    {
        $findings = [
            Finding::make(Severity::CRITICAL, 'public/uploads/avatar.php.jpg', null, "Double-extension file ('.php.jpg') found in non-PHP zone 'public'.", 'Structural Anomaly'),
            Finding::make(Severity::CRITICAL, 'app/Http/Controllers/HomeController.php', 42, 'eval() of base64_decode() output detected.', 'Obfuscated Code'),
            Finding::make(Severity::HIGH, 'public/.user.ini', 1, 'auto_prepend_file points to a file outside the application.', 'User INI'),
            Finding::make(Severity::HIGH, '.env', null, 'The .env file is world-readable (permissions: 0644).', 'Env Integrity'),
        ];

        foreach (range(1, 21) as $number) {
            $findings[] = Finding::make(Severity::HIGH, "storage/app/public/cache-{$number}.php", null, "PHP file ('.php') found in non-PHP zone 'storage'.", 'Structural Anomaly');
        }

        return $findings;
    }
}
