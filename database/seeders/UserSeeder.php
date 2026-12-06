<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\App;

class UserSeeder extends Seeder
{
    /**
     * The number of demo users to seed.
     */
    public const int COUNT = 25;

    /**
     * Seed demo users with stable emails (`demo-user-{n}@example.com`) and
     * Indonesian phone numbers. Safe to re-run, including after a demo user
     * is soft-deleted. Does nothing outside local and testing, because the
     * users have the UserFactory default credentials.
     *
     * To run: `php artisan db:seed --class=UserSeeder`
     */
    public function run(): void
    {
        if (! App::environment(['local', 'testing'])) {
            return;
        }

        foreach (range(1, self::COUNT) as $number) {
            $email = sprintf('demo-user-%d@example.com', $number);

            if (User::withTrashed()->where('email', $email)->exists()) {
                continue;
            }

            User::factory()
                ->withIndonesianPhoneNumber()
                ->create(['email' => $email]);
        }
    }
}
