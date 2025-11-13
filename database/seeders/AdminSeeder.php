<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@e-rapor.com'],
            [
                'name' => 'Admin',
                'email' => 'admin@e-rapor.com',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
            ]
        );

        $this->command->info('✓ Admin account created successfully!');
        $this->command->info('Email: admin@e-rapor.com');
        $this->command->info('Password: admin123');
    }
}
