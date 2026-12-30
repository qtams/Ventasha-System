<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

/** Session sign-in for the SPA (Sanctum stateful). */
class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string'],
        ]);
        $username = mb_strtolower(trim($data['username']));

        // 5 wrong tries a minute per username + IP.
        $key = 'login:'.$username.'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages(['username' => 'Too many attempts. Try again in '.RateLimiter::availableIn($key).' seconds.']);
        }

        $user = User::where('username', $username)->first();
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            RateLimiter::hit($key);
            // Only for real accounts: people sometimes type their password in the username box.
            if ($user) {
                AuditLog::record('login.failed', 'Wrong password', by: $user);
            }
            throw ValidationException::withMessages(['username' => 'Wrong username or password.']);
        }
        if (! $user->isActive()) {
            throw ValidationException::withMessages(['username' => 'This account is inactive. Ask an administrator to turn it back on.']);
        }

        RateLimiter::clear($key);
        Auth::guard('web')->login($user);
        $request->session()->regenerate();
        AuditLog::record('login', 'Signed in', by: $user);

        return $user;
    }

    public function me(Request $request)
    {
        return $request->user();
    }

    public function logout(Request $request)
    {
        AuditLog::record('logout', 'Signed out');
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
