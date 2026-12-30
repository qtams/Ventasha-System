<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * User management, admins only.
 * You can't demote, deactivate or delete yourself, so there is always an admin who can get in.
 */
class UserController extends Controller
{
    public function index()
    {
        return User::orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $user = User::create($this->validated($request));
        AuditLog::record('user.created', "$user->name ($user->username), $user->role");

        return response()->json($user, 201);
    }

    public function update(Request $request, User $user)
    {
        $data = $this->validated($request, $user);
        abort_if(
            $user->is($request->user()) && ($data['role'] !== 'admin' || $data['status'] !== 'active'),
            422, 'You can’t remove your own admin role or deactivate yourself.',
        );
        if (empty($data['password'])) {
            unset($data['password']); // blank = keep the current one
        }
        $user->update($data);
        // Names of what changed, never the values: one of them can be the password.
        $changed = array_keys(array_diff_key($user->getChanges(), ['updated_at' => 1]));
        AuditLog::record('user.updated', "$user->name ($user->username)".($changed ? ': '.implode(', ', $changed) : ', nothing changed'));

        return $user;
    }

    public function destroy(Request $request, User $user)
    {
        abort_if($user->is($request->user()), 422, 'You can’t delete your own account.');
        AuditLog::record('user.deleted', "$user->name ($user->username)");
        $user->delete();

        return response()->noContent();
    }

    private function validated(Request $request, ?User $user = null): array
    {
        $request->merge([
            'username' => mb_strtolower((string) $request->input('username')),
            'email' => mb_strtolower((string) $request->input('email')) ?: null,
        ]);

        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'username' => User::usernameRules($user),
            'email' => ['nullable', 'email', 'max:255', Rule::unique('users')->ignore($user)],
            'password' => [$user ? 'nullable' : 'required', 'string', User::passwordRule(), 'confirmed'],
            'role' => ['required', Rule::in(User::ROLES)],
            'status' => ['required', Rule::in(User::STATUSES)],
        ], ['username.regex' => User::USERNAME_HELP, 'password.confirmed' => User::PASSWORDS_DIFFER]);
    }
}
