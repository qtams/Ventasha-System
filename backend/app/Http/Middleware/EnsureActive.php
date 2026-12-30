<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/** An account turned off by an admin loses access at once, even with an open session. */
class EnsureActive
{
    public function handle(Request $request, Closure $next)
    {
        abort_unless($request->user()?->isActive(), 401, 'This account is inactive.');

        return $next($request);
    }
}
