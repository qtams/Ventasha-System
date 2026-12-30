<?php

use App\Http\Middleware\BroadcastChange;
use App\Http\Middleware\EnsureActive;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withBroadcasting(__DIR__.'/../routes/channels.php', ['prefix' => 'api', 'middleware' => ['api', 'auth:sanctum', 'active']])
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi(); // the SPA signs in with a session cookie (Sanctum)
        $middleware->redirectGuestsTo('/'); // there is no server page to sign in on; the API answers 401
        $middleware->alias(['active' => EnsureActive::class, 'admin' => EnsureAdmin::class, 'live' => BroadcastChange::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
