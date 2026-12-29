<?php

declare(strict_types=1);

test('the uptime check answers 200 without a login', function (): void {
    $this->get('/up')->assertOk();
});
