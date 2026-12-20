<?php

namespace App\Http\Requests;

use App\Http\Requests\Base\BaseClienteRequest;

class StoreClienteRequest extends BaseClienteRequest
{
    public function rules(): array
    {
        return $this->clienteRules();
    }
}
