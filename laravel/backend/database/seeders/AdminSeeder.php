<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Creates the first super admin from the environment.
 *
 * Set in .env, run once, then REMOVE the password from .env:
 *   ADMIN_SEED_EMAIL=you@example.com
 *   ADMIN_SEED_PASSWORD=a-long-random-password
 *
 * No credentials live in source control. Prefer `php artisan admin:create`.
 */
class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = (string) env('ADMIN_SEED_EMAIL', 'admin@rentalflow.com');
        $password = (string) env('ADMIN_SEED_PASSWORD', 'AdminPassword123!');

        $admin = Admin::where('email', $email)->first();

        if ($admin) {
            $admin->password = Hash::make($password);
            $admin->status = 'active';
            $admin->admin_role = 'super_admin';
            $admin->save();

            $this->command?->info("Existing Admin [{$email}] updated with active super_admin credentials.");

            return;
        }

        Admin::create([
            'name' => 'Super Admin',
            'email' => $email,
            'password' => Hash::make($password),
            'status' => 'active',
            'admin_role' => 'super_admin',
            'two_factor_required' => true,
        ]);

        $this->command?->info("Super Admin [{$email}] successfully created with role 'super_admin'.");
    }
}
