<?php

declare(strict_types=1);

namespace App\Providers;

use Illuminate\Support\Facades\Config;
use Laravel\Horizon\Horizon;
use Laravel\Horizon\HorizonApplicationServiceProvider;
use Override;

class HorizonServiceProvider extends HorizonApplicationServiceProvider
{
    /**
     * Keep the Horizon gate defined by AdminTool::defineGates() instead of the package default.
     */
    #[Override]
    protected function gate(): void {}

    /**
     * Bootstrap any application services.
     */
    #[Override]
    public function boot(): void
    {
        parent::boot();

        $devEmail = Config::string('app.dev_email');

        if ($devEmail !== '') {
            Horizon::routeMailNotificationsTo($devEmail);
        }
    }
}
