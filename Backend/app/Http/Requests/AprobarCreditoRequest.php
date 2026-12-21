<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Support\FechaNegocio;

class AprobarCreditoRequest extends FormRequest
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
            'fecha_primer_pago' => [
                'required',
                'date_format:Y-m-d',
                'after:' . FechaNegocio::hoy()
            ]
        ];
    }

    public function messages(): array
    {
        return [
            'fecha_primer_pago.required' =>
                'Debe indicar la fecha del primer pago.',

            'fecha_primer_pago.date_format' =>
                'La fecha debe tener el formato YYYY-MM-DD.',

            'fecha_primer_pago.after' =>
                'El primer pago debe ser posterior a hoy.'
        ];
    }
}
