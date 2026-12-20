<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;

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
