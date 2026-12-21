<?php

namespace App\Http\Requests;

class UpdateCreditoRequest extends StoreCreditoRequest
{
    public function rules(): array
    {
        $rules = parent::rules();

        // No permitir cambiar el propietario del crédito.
        $rules['cliente_id'] = ['prohibited'];

        return $rules;
    }
}
