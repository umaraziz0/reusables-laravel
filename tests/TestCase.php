<?php

declare(strict_types=1);

namespace Tests;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Foundation\Testing\WithCachedConfig;
use Illuminate\Foundation\Testing\WithCachedEvents;
use Illuminate\Foundation\Testing\WithCachedRoutes;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\ParallelTesting;
use Illuminate\Support\Sleep;
use Laravel\Fortify\Features;
use Override;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    use WithCachedConfig;
    use WithCachedEvents;
    use WithCachedRoutes;

    /**
     * Open until the process ends, which releases the lock.
     *
     * @var resource|null
     */
    private static $databaseLock;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();

        Sleep::preventStraySleeping();
    }

    /**
     * @return array<class-string, class-string>
     */
    #[Override]
    protected function setUpTraits(): array
    {
        if (in_array(RefreshDatabase::class, class_uses_recursive(static::class), true)) {
            $this->lockDatabase();
        }

        return parent::setUpTraits();
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }

    /**
     * Wait until no other test run uses this database. Each run starts by rebuilding its tables,
     * which breaks the tests of a run that is still going. Parallel processes have a database each.
     * The "e" mode keeps child processes, such as a browser server, from holding the lock after a killed run.
     */
    private function lockDatabase(): void
    {
        if (self::$databaseLock !== null) {
            return;
        }

        $lock = fopen(sys_get_temp_dir() . '/' . DB::getDatabaseName() . '.lock', 'ce');
        throw_if($lock === false, RuntimeException::class, 'The lock file of the testing database could not be opened.');

        if (! flock($lock, LOCK_EX | LOCK_NB)) {
            if (ParallelTesting::token() === false) {
                fwrite(STDERR, 'Waiting for another test run to finish with the testing database.' . PHP_EOL);
            }

            flock($lock, LOCK_EX);
        }

        self::$databaseLock = $lock;
    }
}
