<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(
        Request $request,
        Closure $next,
        string ...$roles
    ): Response {
        $user = auth('api')->user();

        if (!$user) {
            return response()->json([
                'message' => 'No autenticado',
            ], 401);
        }

        if (!in_array($user->role?->nombre, $roles, true)) {
            return response()->json([
                'message' => 'Acceso denegado',
            ], 403);
        }

        return $next($request);
    }
}
