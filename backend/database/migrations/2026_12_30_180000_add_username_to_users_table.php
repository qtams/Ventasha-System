<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

// People sign in with a username; email is optional.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->string('username', 40)->nullable());

        // Existing accounts get the part of their email before the @, with a number when it is taken.
        foreach (DB::table('users')->orderBy('id')->get(['id', 'email']) as $user) {
            $base = Str::limit(preg_replace('/[^a-z0-9._-]/', '', mb_strtolower(Str::before($user->email, '@'))) ?: 'user', 30, '');
            $username = $base;
            for ($n = 2; DB::table('users')->where('username', $username)->exists(); $n++) {
                $username = $base.$n;
            }
            DB::table('users')->where('id', $user->id)->update(['username' => $username]);
        }

        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 40)->nullable(false)->change();
            $table->string('email')->nullable()->change();
            $table->unique('username');
        });
    }

    // Email stays optional: accounts without one could not be kept otherwise.
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropColumn('username');
        });
    }
};
