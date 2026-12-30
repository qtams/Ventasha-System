<?php

use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GuestController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\SaleController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// Lets the frontend check the API is up: GET /api/health
Route::get('/health', fn () => ['status' => 'ok']);

// The SPA first calls GET /sanctum/csrf-cookie.
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:30,1');

// Everything else needs a signed-in, active user.
Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/profile', [ProfileController::class, 'update'])->middleware('throttle:10,1');

    // Staff: the guest count and the entrance.
    Route::get('/guests/today', [GuestController::class, 'today']);
    Route::get('/guests/stats', [GuestController::class, 'stats']);
    Route::post('/guests/enter', [GuestController::class, 'enter'])->middleware('live');
    Route::post('/guests/leave', [GuestController::class, 'leave'])->middleware('live');

    Route::middleware(['admin', 'live'])->group(function () {
        Route::get('/audit-logs', [AuditLogController::class, 'index']);
        Route::delete('/audit-logs', [AuditLogController::class, 'clear']);
        Route::delete('/audit-logs/{log}', [AuditLogController::class, 'destroy']);
        Route::apiResource('users', UserController::class)->except('show');

        Route::apiResource('products', ProductController::class)->except('show');
        Route::get('/products/{product}/batches', [TicketController::class, 'index']);
        Route::post('/products/{product}/batches', [TicketController::class, 'store']);
        Route::get('/batches/{batch}/codes', [TicketController::class, 'codes']);
        Route::delete('/batches/{batch}', [TicketController::class, 'destroy']);
        Route::get('/tickets', [TicketController::class, 'search']);
        Route::delete('/tickets', [TicketController::class, 'destroyMany']);
        Route::get('/tickets/{code}', [TicketController::class, 'show']);

        Route::get('/sales', [SaleController::class, 'index']);
        Route::post('/sales', [SaleController::class, 'store']);
        Route::get('/revenue', [SaleController::class, 'revenue']);
        Route::delete('/sales/{sale}', [SaleController::class, 'destroy']);
    });
});
