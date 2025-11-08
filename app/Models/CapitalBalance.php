<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CapitalBalance extends Model
{
    protected $fillable = [
        'cutoff_period_id',
        'balance',
        'description',
    ];

    protected $casts = [
        'balance' => 'decimal:2',
    ];

    /**
     * Cutoff period
     */
    public function cutoffPeriod(): BelongsTo
    {
        return $this->belongsTo(CutoffPeriod::class);
    }
}
