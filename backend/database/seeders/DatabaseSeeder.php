<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     *
     * Creates the default admin account using firstOrCreate()
     * so the seeder is safe to run multiple times.
     *
     * Admin password:
     *   Set ADMIN_PASSWORD in .env for production.
     *   Falls back to a secure random password and prints it.
     */
    public function run(): void
    {
        $password = env('ADMIN_PASSWORD');

        if (!$password) {
            throw new \RuntimeException(
                'ADMIN_PASSWORD must be set in .env before running seeder. ' .
                'Example: ADMIN_PASSWORD=your_secure_password_here'
            );
        }

        $admin = User::firstOrCreate(
            ['email' => 'admin@dscmbatu.org'],
            [
                'name'     => 'Administrator',
                'password' => Hash::make($password),
                'role'     => 'admin',
                'email_verified_at' => now(),
            ]
        );

        if ($admin->wasRecentlyCreated) {
            $this->command?->info('✅ Akun admin berhasil dibuat: admin@dscmbatu.org');
        } else {
            $this->command?->info('ℹ️  Akun admin sudah ada (firstOrCreate — tidak duplikat).');
        }
    }
}
