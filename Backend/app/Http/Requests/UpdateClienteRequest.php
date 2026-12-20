<?php

namespace App\Http\Requests;

use App\Http\Requests\Base\BaseClienteRequest;

class UpdateClienteRequest extends BaseClienteRequest
{
    public function rules(): array
    {
        return $this->clienteRules(
            $this->route('cliente')->id
        );
    }
}
