<?php

namespace App\Services;

use App\Models\BerthRate;

class BerthRateService
{
    public function create(array $data): BerthRate
    {
        return BerthRate::create([
            'hourly_berth_rate' => round((float) $data['hourly_berth_rate'], 2),
        ]);
    }
}