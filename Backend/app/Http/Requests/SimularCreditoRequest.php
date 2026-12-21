<?php

namespace App\Http\Requests;

use App\Support\FechaNegocio;

class SimularCreditoRequest extends StoreCreditoRequest
{
    public function rules(): array
    {
        $rules = parent::rules();

        unset(
            $rules['cliente_id'],
            $rules['observaciones']
        );

        $rules['fecha_primer_pago'] = [
            'required',
            'date_format:Y-m-d',
            'after:' . FechaNegocio::hoy()
        ];

        return $rules;
    }
}
