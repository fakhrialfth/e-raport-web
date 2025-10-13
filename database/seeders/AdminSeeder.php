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
            ['email' => 'admin@e-raport.com'],
            [
                'name' => 'Admin',
                'email' => 'admin@e-raport.com',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
            ]
        );

        $this->command->info('✓ Admin account created successfully!');
        $this->command->info('Email: admin@e-raport.com');
        $this->command->info('Password: admin123');
    }
}
