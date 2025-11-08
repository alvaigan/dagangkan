<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CutoffPeriod extends Model
{
    protected $fillable = [
        'start_date',
        'end_date',
        'description',
        'status',
        'company_cash_percentage',
        'management_fee_percentage',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'company_cash_percentage' => 'decimal:2',
        'management_fee_percentage' => 'decimal:2',
    ];

    /**
     * Cutoff calculations
     */
    public function calculations(): HasMany
    {
        return $this->hasMany(CutoffCalculation::class);
    }

    /**
     * Capital balances
     */
    public function capitalBalances(): HasMany
    {
        return $this->hasMany(CapitalBalance::class);
    }
}
