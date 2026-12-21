<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\GestorController;
use App\Http\Controllers\CreditoController;

//Conexion Estable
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

//Autorizaciones y Validaciones
Route::prefix('auth')->group(function () {

    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1');

    Route::middleware(['auth:api', 'active'])->group(function () {

        Route::get('/me', [AuthController::class, 'me']);

        Route::post('/logout', [AuthController::class, 'logout']);

    });
});

//Middleware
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

//Usuarios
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

//Clientes
Route::middleware('auth:api')->group(function () {

    Route::get('/clientes', [
        ClienteController::class, 'index'
    ]);

    Route::get('/clientes/{cliente}', [
        ClienteController::class, 'show'
    ]);

    Route::post('/clientes', [
        ClienteController::class, 'store'
    ]);

    Route::put('/clientes/{cliente}', [
        ClienteController::class, 'update'
    ]);

    Route::patch('/clientes/{cliente}/status', [
        ClienteController::class, 'updateStatus'
    ]);

    Route::get('/gestores', [
        GestorController::class, 'index'
    ]);

});

// CRÉDITOS

Route::middleware(['auth:api', 'active']) ->prefix('creditos') ->group(function () {

    Route::get('/', [
        CreditoController::class, 'index'
    ]);

    Route::post('/simular', [
        CreditoController::class, 'simular'
    ]);

    Route::post('/', [
        CreditoController::class, 'store'
    ]);

    Route::get('/{credito}', [
        CreditoController::class, 'show'
    ])->whereNumber('credito');

    Route::put('/{credito}', [
        CreditoController::class, 'update'
    ])->whereNumber('credito');

    Route::patch('/{credito}/aprobar', [
        CreditoController::class, 'aprobar'
    ])->whereNumber('credito');

    Route::patch('/{credito}/rechazar', [
        CreditoController::class, 'rechazar'
    ])->whereNumber('credito');

    Route::patch('/{credito}/desembolsar', [
        CreditoController::class, 'desembolsar'
    ])->whereNumber('credito');

    Route::get('/{credito}/cuotas', [
        CreditoController::class, 'cuotas'
    ])->whereNumber('credito');

});

