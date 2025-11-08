<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CutoffFeeDistribution extends Model
{
    protected $fillable = [
        'cutoff_calculation_id',
        'fee_recipient_id',
        'percentage',
        'amount',
    ];

    protected $casts = [
        'percentage' => 'decimal:2',
        'amount' => 'decimal:2',
    ];

    /**
     * Cutoff calculation
     */
    public function cutoffCalculation(): BelongsTo
    {
        return $this->belongsTo(CutoffCalculation::class);
    }

    /**
     * Fee recipient
     */
    public function feeRecipient(): BelongsTo
    {
        return $this->belongsTo(FeeRecipient::class);
    }
}
