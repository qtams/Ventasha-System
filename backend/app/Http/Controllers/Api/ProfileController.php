<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;

/** Your own account: change the username, email or password, after typing the current password. */
class ProfileController extends Controller
{
    public function update(Request $request)
    {
        $user = $request->user();
        $request->merge(['username' => mb_strtolower((string) $request->input('username'))]);
        if ($request->filled('email')) {
            $request->merge(['email' => mb_strtolower((string) $request->input('email'))]);
        }
        $data = $request->validate([
            'username' => User::usernameRules($user),
            'email' => ['sometimes', 'nullable', 'email', 'max:255', Rule::unique('users')->ignore($user)],
            'current_password' => ['required', 'string', 'current_password:web'],
            'password' => ['nullable', 'string', User::passwordRule(), 'confirmed'],
        ], ['username.regex' => User::USERNAME_HELP, 'password.confirmed' => User::PASSWORDS_DIFFER]);

        $user->fill(Arr::only($data, ['username', 'email']));
        if (! empty($data['password'])) {
            $user->password = $data['password'];
        }
        $user->save();
        $changed = array_keys(array_diff_key($user->getChanges(), ['updated_at' => 1]));
        if ($changed) {
            AuditLog::record('profile.updated', 'Own '.implode(', ', $changed));
        }

        return $user;
    }
}
