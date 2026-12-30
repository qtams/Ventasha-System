<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_people_change_their_own_username_and_password_with_the_current_password(): void
    {
        User::factory()->create(['username' => 'taken']);
        $user = User::factory()->create(['username' => 'gate1']); // password: "password"
        $this->actingAs($user);

        $this->putJson('/api/profile', ['username' => 'gate2'])->assertJsonValidationErrors('current_password');
        $this->putJson('/api/profile', ['username' => 'gate2', 'current_password' => 'wrong'])->assertJsonValidationErrors('current_password');
        $this->putJson('/api/profile', ['username' => 'taken', 'current_password' => 'password'])->assertJsonValidationErrors('username');
        $this->putJson('/api/profile', ['username' => 'gate2', 'current_password' => 'password', 'password' => 'newpass123', 'password_confirmation' => 'other'])->assertJsonValidationErrors('password');
        $this->assertSame('gate1', $user->fresh()->username);

        // Blank new password keeps the old one, and the role can't be changed from here.
        $this->putJson('/api/profile', ['username' => 'Gate2', 'current_password' => 'password', 'password' => '', 'role' => 'admin'])->assertOk()->assertJson(['username' => 'gate2', 'role' => 'staff']);
        $this->assertTrue(Hash::check('password', $user->fresh()->password));

        $this->putJson('/api/profile', ['username' => 'gate2', 'current_password' => 'password', 'password' => 'newpass123', 'password_confirmation' => 'newpass123'])->assertOk();
        $this->assertTrue(Hash::check('newpass123', $user->fresh()->password));
    }

    public function test_people_change_or_clear_their_own_email(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);
        $user = User::factory()->create(['username' => 'gate1', 'email' => 'old@example.com']);
        $this->actingAs($user);
        $send = fn (array $data) => $this->putJson('/api/profile', ['username' => 'gate1', 'current_password' => 'password'] + $data);

        $send(['email' => 'Taken@example.com'])->assertJsonValidationErrors('email');
        $send(['email' => 'not an email'])->assertJsonValidationErrors('email');
        $send([])->assertOk()->assertJson(['email' => 'old@example.com']);
        $send(['email' => 'New@example.com'])->assertOk()->assertJson(['email' => 'new@example.com']);
        $send(['email' => ''])->assertOk()->assertJson(['email' => null]);
    }

    public function test_signed_out_people_have_no_profile(): void
    {
        $this->putJson('/api/profile', [])->assertUnauthorized();
    }
}
