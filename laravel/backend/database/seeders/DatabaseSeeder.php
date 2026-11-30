<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'test@example.com'],
            ['password' => bcrypt('password')]
        );

        // Call the admin seeder to create the admin account
        $this->call(AdminSeeder::class);

        // Seed tenant and caretaker demo accounts
        $this->call(TenantAndCaretakerSeeder::class);
    }
}
