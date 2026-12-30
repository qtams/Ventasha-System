<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

#[Signature('app:create-admin {username} {--name=Administrator}')]
#[Description('Create an admin, or reset an existing one, with a new random password')]
class CreateAdmin extends Command
{
    public function handle(): int
    {
        $username = mb_strtolower($this->argument('username'));
        $password = Str::password(14, symbols: false);
        User::updateOrCreate(['username' => $username], [
            'name' => $this->option('name'), 'password' => $password, 'role' => 'admin', 'status' => 'active',
        ]);
        $this->info("Username: {$username}");
        $this->info("Password: {$password}");

        return self::SUCCESS;
    }
}
