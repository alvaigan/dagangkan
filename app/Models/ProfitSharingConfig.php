<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProfitSharingConfig extends Model
{
    protected $fillable = [
        'name',
        'description',
        'fee_percentage',
        'company_percentage',
        'company_cash_percentage',
        'management_fee_percentage',
        'investor_percentage',
        'is_active',
    ];

    protected $casts = [
        'fee_percentage' => 'decimal:2',
        'company_percentage' => 'decimal:2',
        'company_cash_percentage' => 'decimal:2',
        'management_fee_percentage' => 'decimal:2',
        'investor_percentage' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    /**
     * Scope untuk active config
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Get the active profit sharing config
     */
    public static function getActive()
    {
        return static::active()->first();
    }

    /**
     * Validate percentages total to 100
     */
    public function validatePercentages(): bool
    {
        return ($this->fee_percentage + $this->company_percentage) == 100;
    }

    /**
     * Validate company split percentages total to 100
     */
    public function validateCompanySplit(): bool
    {
        return ($this->company_cash_percentage + $this->management_fee_percentage + $this->investor_percentage) == 100;
    }
}
