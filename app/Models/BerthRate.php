<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BerthRate extends Model
{
    protected $fillable = [
        'hourly_berth_rate',
    ];

    protected $casts = [
        'hourly_berth_rate' => 'decimal:2',
    ];

    public function vesselDockings(): HasMany
    {
        return $this->hasMany(VesselDocking::class);
    }
}