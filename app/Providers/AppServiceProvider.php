<?php

declare(strict_types=1);

namespace App\Providers;

use App\Database\StrictModels;
use App\Enums\AdminTool;
use App\Enums\Role as RoleEnum;
use App\Models\User;
use Dedoc\Scramble\Configuration\RuleTransformers;
use Dedoc\Scramble\RuleTransformers\RegexRule;
use Dedoc\Scramble\Scramble;
use Dedoc\Scramble\Support\Generator\OpenApi;
use Dedoc\Scramble\Support\Generator\SecurityScheme;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Laravel\Nightwatch\Facades\Nightwatch;
use Laravel\Nightwatch\Records\Query;
use Laravel\Nightwatch\Records\QueuedJob;
use Laravel\Telescope\Jobs\ProcessPendingUpdates;
use Laravel\Telescope\TelescopeServiceProvider as TelescopePackageServiceProvider;
use Override;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    #[Override]
    public function register(): void
    {
        $this->registerTelescope();
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $isLocal   = app()->isLocal();
        $isTesting = app()->runningUnitTests();

        $this->configureDefaults($isLocal, $isTesting);
        StrictModels::configure(logInsteadOfThrowing: app()->isProduction());
        $this->configureScramble();
        $this->configureApiRateLimiting();
        $this->configureAuthorization();
        $this->configureNightwatchFilters();
    }

    /**
     * Telescope is a dev dependency, so it is registered only locally (and only when
     * installed). Package discovery is disabled for it in composer.json.
     */
    private function registerTelescope(): void
    {
        if (! $this->app->environment('local') || ! class_exists(TelescopePackageServiceProvider::class)) {
            return;
        }

        $this->app->register(TelescopePackageServiceProvider::class);
        $this->app->register(TelescopeServiceProvider::class);
    }

    private function configureDefaults(bool $isLocal, bool $isTesting): void
    {
        DB::prohibitDestructiveCommands(
            ! $isLocal && ! $isTesting,
        );

        Password::defaults(
            fn (): Password => Password::min(8)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
        );
    }

    private function configureScramble(): void
    {
        Scramble::configure()
            // The API cleans values up before it checks them, so a published pattern would refuse
            // values that it accepts, such as a name with spaces around it. It also loses the flags
            // of the regex.
            ->withRuleTransformers(function (RuleTransformers $transformers): void {
                $transformers->use(array_values(array_diff($transformers->all(), [RegexRule::class])));
            })
            ->withDocumentTransformers(function (OpenApi $openApi): void {
                $openApi->secure(
                    SecurityScheme::http('bearer')
                );
            });
    }

    private function configureApiRateLimiting(): void
    {
        RateLimiter::for('api', fn (Request $request): Limit => Limit::perMinute(60)->by($request->user()?->id ?: $request->ip()));
    }

    private function configureAuthorization(): void
    {
        Gate::before(function (?User $user, string $ability): ?bool {
            if ($user?->hasRole(RoleEnum::SUPERADMIN->value)) {
                return true;
            }

            return null;
        });

        AdminTool::defineGates();
    }

    private function configureNightwatchFilters(): void
    {
        Nightwatch::rejectQueuedJobs(fn (QueuedJob $job): bool => $job->name === ProcessPendingUpdates::class);

        Nightwatch::rejectQueries(fn (Query $query): bool => str_contains($query->sql, 'telescope_'));
    }
}
