<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\RoleController;

Route::get('/health', function () {
    try {
        DB::select('SELECT 1');

        return response()->json([
            'application' => 'CH Financiamiento',
            'backend' => 'online',
            'database' => 'online',
            'status' => 'OK'
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'application' => 'CH Financiamiento',
            'backend' => 'online',
            'database' => 'offline',
            'status' => 'ERROR'
        ], 503);
    }
});

Route::prefix('auth')->group(function () {

    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1');

    Route::middleware(['auth:api', 'active'])->group(function () {

        Route::get('/me', [AuthController::class, 'me']);

        Route::post('/logout', [AuthController::class, 'logout']);

    });
});

Route::middleware(['auth:api', 'active'])->group(function () {

    Route::get('/admin/test', function () {
        return response()->json([
            'message' => 'Acceso ADMIN autorizado',
        ]);
    })->middleware('role:ADMIN');

    Route::get('/produccion/test', function () {
        return response()->json([
            'message' => 'Acceso PRODUCCION autorizado',
        ]);
    })->middleware('role:PRODUCCION');

    Route::get('/gestor/test', function () {
        return response()->json([
            'message' => 'Acceso GESTOR autorizado',
        ]);
    })->middleware('role:GESTOR');

});

Route::middleware([
    'auth:api',
    'active',
    'role:ADMIN'
])->group(function () {

    Route::get('/roles', [RoleController::class, 'index']);

    Route::apiResource('users', UserController::class)
        ->only(['index', 'show', 'store', 'update']);

    Route::patch(
        '/users/{user}/status',
        [UserController::class, 'updateStatus']
    );
});
