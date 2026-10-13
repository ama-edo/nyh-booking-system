<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Admin User',
                'email' => 'admin@nyh.id',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'is_active' => true,
                'last_login_at' => now(),
            ],
            [
                'name' => 'Dewi Lestari',
                'email' => 'dewi@nyh.id',
                'password' => Hash::make('password123'),
                'role' => 'staff',
                'is_active' => true,
                'last_login_at' => now()->subHours(2),
            ],
            [
                'name' => 'Made Suryana',
                'email' => 'made@nyh.id',
                'password' => Hash::make('password123'),
                'role' => 'staff',
                'is_active' => true,
                'last_login_at' => now()->subDay(),
            ],
            [
                'name' => 'Ketut Wirata',
                'email' => 'ketut@nyh.id',
                'password' => Hash::make('password123'),
                'role' => 'staff',
                'is_active' => false,
                'last_login_at' => now()->subDays(30),
            ],
        ];

        foreach ($users as $data) {
            User::updateOrCreate(['email' => $data['email']], $data);
        }
    }
}
