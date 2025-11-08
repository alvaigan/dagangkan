<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CutoffCalculation extends Model
{
    protected $fillable = [
        'cutoff_period_id',
        'product_id',
        'total_income_amount',
        'quantity_sold',
        'selling_price',
        'profit_per_unit',
        'total_profit',
        'fee_amount',
        'company_amount',
        'capital_amount',
    ];

    protected $casts = [
        'total_income_amount' => 'decimal:2',
        'quantity_sold' => 'integer',
        'selling_price' => 'decimal:2',
        'profit_per_unit' => 'decimal:2',
        'total_profit' => 'decimal:2',
        'fee_amount' => 'decimal:2',
        'company_amount' => 'decimal:2',
        'capital_amount' => 'decimal:2',
    ];

    /**
     * Cutoff period
     */
    public function cutoffPeriod(): BelongsTo
    {
        return $this->belongsTo(CutoffPeriod::class);
    }

    /**
     * Product
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Fee distributions
     */
    public function feeDistributions(): HasMany
    {
        return $this->hasMany(CutoffFeeDistribution::class);
    }
}
