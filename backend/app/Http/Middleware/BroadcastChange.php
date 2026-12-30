<?php

namespace App\Http\Middleware;

use App\Events\ResortChanged;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** After a request that changed something, tells the other screens. Runs once the answer is sent, so scanning doesn't wait for it. */
class BroadcastChange
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        // With its length known, the browser takes the answer at once even if the PHP server keeps the connection open for terminate().
        if ($response->getContent() !== false && $response->getContent() !== '') {
            $response->headers->set('Content-Length', (string) strlen($response->getContent()));
        }

        return $response;
    }

    public function terminate(Request $request, Response $response): void
    {
        if (! $request->isMethodSafe() && $response->isSuccessful()) {
            ResortChanged::dispatch();
        }
    }
}
