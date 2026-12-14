<?php

declare(strict_types=1);

use App\Notifications\ScalpelFindingsNotification;
use Hryagstn\Scalpel\Data\Finding;
use Hryagstn\Scalpel\Data\Severity;
use Illuminate\Notifications\AnonymousNotifiable;

it('renders attacker-chosen file names as text, not links or markup', function (): void {
    $finding = Finding::make(Severity::CRITICAL, 'public/[Verify here](https://evil.test)_<b>x</b>.php', null, '**Urgent**: `click` <https://evil.test>', 'Structural Anomaly');

    $html = (string) new ScalpelFindingsNotification('web-1', [$finding], 'complete')
        ->toMail(new AnonymousNotifiable)
        ->render();

    expect($html)
        ->not->toContain('href="https://evil.test"')
        ->not->toContain('<b>x</b>')
        ->not->toContain('<strong>Urgent</strong>')
        ->toContain('public/[Verify here](https://evil.test)_&lt;b&gt;x&lt;/b&gt;.php');
});
