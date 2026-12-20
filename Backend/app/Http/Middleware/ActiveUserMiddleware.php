<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ActiveUserMiddleware
{
    public function handle(
        Request $request,
        Closure $next
    ): Response {
        $user = auth('api')->user();

        if (!$user) {
            return response()->json([
                'message' => 'No autenticado',
            ], 401);
        }

        if (!$user->activo) {
            return response()->json([
                'message' => 'Usuario deshabilitado',
            ], 403);
        }

        return $next($request);
    }
}
