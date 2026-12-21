<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCreditoRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user('api');

        return $user
            && $user->activo
            && $user->role?->nombre === 'PRODUCCION';
    }

    public function rules(): array
    {
        return [
            'cliente_id' => [
                'required',
                'integer',
                Rule::exists('clientes', 'id')
                    ->where('activo', true)
            ],

            'monto' => [
                'required',
                'numeric',
                'decimal:0,2',
                'min:0.01',
                'max:999999999999.99'
            ],

            'tasa_interes' => [
                'required',
                'numeric',
                'decimal:0,4',
                'min:0',
                'max:100'
            ],

            'plazo_meses' => [
                'required',
                'integer',
                'min:1',
                'max:120'
            ],

            'observaciones' => [
                'nullable',
                'string',
                'max:2000'
            ]
        ];
    }

    public function messages(): array
    {
        return [
            'cliente_id.required' =>
                'Debe seleccionar un cliente.',

            'cliente_id.exists' =>
                'El cliente no existe o está inactivo.',

            'monto.required' =>
                'Debe ingresar el monto solicitado.',

            'monto.min' =>
                'El monto debe ser mayor que cero.',

            'monto.decimal' =>
                'El monto admite hasta dos decimales.',

            'tasa_interes.required' =>
                'Debe ingresar la tasa de interés mensual.',

            'tasa_interes.max' =>
                'La tasa supera el límite técnico permitido.',

            'plazo_meses.required' =>
                'Debe ingresar el plazo del crédito.',

            'plazo_meses.min' =>
                'El plazo mínimo es de un mes.',

            'plazo_meses.max' =>
                'El plazo máximo es de 120 meses.'
        ];
    }
}
