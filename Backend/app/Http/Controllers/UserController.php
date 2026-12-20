<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(
            User::with('role')
                ->orderBy('id')
                ->get()
        );
    }

    public function show(User $user)
    {
        return response()->json(
            $user->load('role')
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => [
                'required', 'string', 'max:50',
                'unique:users,username'
            ],
            'email' => [
                'required', 'email', 'max:255',
                'unique:users,email'
            ],
            'password' => ['required', 'string', 'min:12'],
            'role_id' => ['required', 'exists:roles,id'],
        ]);

        $data['activo'] = true;

        $user = User::create($data);

        return response()->json([
            'message' => 'Usuario creado correctamente',
            'user' => $user->load('role'),
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],

            'username' => [
                'required', 'string', 'max:50',
                Rule::unique('users')->ignore($user->id)
            ],

            'email' => [
                'required', 'email', 'max:255',
                Rule::unique('users')->ignore($user->id)
            ],

            'password' => ['nullable', 'string', 'min:12'],
            'role_id' => ['required', 'exists:roles,id'],
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        return DB::transaction(function () use ($user, $data) {
            $actor = User::lockForUpdate()
                ->findOrFail(auth('api')->id());

            if (!$actor->activo || !$actor->hasRole('ADMIN')) {
                abort(403, 'Acceso denegado');
            }

            $target = User::lockForUpdate()
                ->findOrFail($user->id);

            if (
                $actor->id === $target->id &&
                (int) $data['role_id'] !== $target->role_id
            ) {
                return response()->json([
                    'message' => 'No puedes cambiar tu propio rol',
                ], 422);
            }

            $target->update($data);

            return response()->json([
                'message' => 'Usuario actualizado correctamente',
                'user' => $target->load('role'),
            ]);
        });
    }

    public function updateStatus(Request $request, User $user)
    {
        $data = $request->validate([
            'activo' => ['required', 'boolean'],
        ]);

        return DB::transaction(function () use ($user, $data) {
            $actor = User::lockForUpdate()
                ->findOrFail(auth('api')->id());

            if (!$actor->activo || !$actor->hasRole('ADMIN')) {
                abort(403, 'Acceso denegado');
            }

            $target = User::lockForUpdate()
                ->findOrFail($user->id);

            if (
                $actor->id === $target->id &&
                !$data['activo']
            ) {
                return response()->json([
                    'message' => 'No puedes desactivar tu propia cuenta',
                ], 422);
            }

            $target->update([
                'activo' => $data['activo'],
            ]);

            return response()->json([
                'message' => 'Estado actualizado correctamente',
                'user' => $target->load('role'),
            ]);
        });
    }
}
