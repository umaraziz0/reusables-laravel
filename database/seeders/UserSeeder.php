<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * The number of demo users to seed.
     */
    public const int COUNT = 25;

    /**
     * Seed demo users with stable emails (`demo-user-{n}@example.com`) and
     * Indonesian phone numbers. Safe to re-run.
     *
     * To run: `php artisan db:seed --class=UserSeeder`
     */
    public function run(): void
    {
        foreach (range(1, self::COUNT) as $number) {
            $email = sprintf('demo-user-%d@example.com', $number);

            if (User::query()->where('email', $email)->exists()) {
                continue;
            }

            User::factory()
                ->withIndonesianPhoneNumber()
                ->create(['email' => $email]);
        }
    }
}
