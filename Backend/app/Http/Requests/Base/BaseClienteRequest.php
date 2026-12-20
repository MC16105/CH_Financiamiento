<?php

namespace App\Http\Requests\Base;

use App\Enums\TipoPersona;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

abstract class BaseClienteRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user('api');

        return $user
            && $user->activo
            && $user->role?->nombre === 'PRODUCCION';
    }

    protected function clienteRules(?int $clienteId = null): array
    {
        $documento = Rule::unique('clientes', 'documento');

        if ($clienteId !== null) {
            $documento->ignore($clienteId);
        }

        return [
            'tipo_persona' => [
                'required',
                Rule::enum(TipoPersona::class),
            ],

            // Persona natural
            'nombres' => [
                'required_if:tipo_persona,NATURAL',
                'prohibited_if:tipo_persona,JURIDICA',
                'nullable',
                'string',
                'max:100',
            ],

            'apellidos' => [
                'required_if:tipo_persona,NATURAL',
                'prohibited_if:tipo_persona,JURIDICA',
                'nullable',
                'string',
                'max:100',
            ],

            // Persona jurídica
            'razon_social' => [
                'required_if:tipo_persona,JURIDICA',
                'prohibited_if:tipo_persona,NATURAL',
                'nullable',
                'string',
                'max:200',
            ],

            // Identificación
            'documento' => [
                'required',
                'string',
                'max:20',
                $documento,
            ],

            'nrc' => [
                'required_if:tipo_persona,JURIDICA',
                'nullable',
                'string',
                'max:20',
            ],

            // Contacto
            'telefono' => [
                'required',
                'string',
                'max:20',
            ],

            'email' => [
                'required',
                'email',
                'max:150',
            ],

            'direccion' => [
                'required',
                'string',
                'max:1000',
            ],

            // Ubicación
            'municipio' => [
                'required',
                'string',
                'max:100',
            ],

            'departamento' => [
                'required',
                'string',
                'max:50',
            ],

            // Gestor asignado
            'gestor_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')
                    ->where(function ($query) {
                        $query->where('activo', true)
                            ->whereIn('role_id', function ($roles) {
                                $roles->select('id')
                                    ->from('roles')
                                    ->where('nombre', 'GESTOR');
                            });
                    }),
            ],

            // Campos controlados por el Backend
            'id' => ['prohibited'],
            'creado_por' => ['prohibited'],
            'activo' => ['prohibited'],
            'created_at' => ['prohibited'],
            'updated_at' => ['prohibited'],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'El campo :attribute es obligatorio.',
            'required_if' => 'El campo :attribute es obligatorio para este tipo de persona.',
            'prohibited_if' => 'El campo :attribute no corresponde a este tipo de persona.',
            'documento.unique' => 'Este documento ya está registrado.',
            'email.email' => 'Ingrese un correo electrónico válido.',
            'gestor_id.exists' => 'El gestor seleccionado no existe o está inactivo.',
            'tipo_persona.enum' => 'El tipo de persona no es válido.',
        ];
    }

    public function attributes(): array
    {
        return [
            'tipo_persona' => 'tipo de persona',
            'razon_social' => 'razón social',
            'documento' => 'DUI/NIT',
            'nrc' => 'NRC',
            'telefono' => 'teléfono',
            'email' => 'correo electrónico',
            'direccion' => 'dirección',
            'gestor_id' => 'gestor',
        ];
    }
}
