<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GestorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user('api');

        abort_unless(
            $user->activo &&
            in_array(
                $user->role?->nombre,
                ['ADMIN', 'PRODUCCION'],
                true
            ),
            403
        );

        $gestores = User::query()
            ->where('activo', true)
            ->whereHas('role', function ($query) {
                $query->where('nombre', 'GESTOR');
            })
            ->select('id', 'name', 'username')
            ->orderBy('name')
            ->get();

        return response()->json($gestores);
    }
}
