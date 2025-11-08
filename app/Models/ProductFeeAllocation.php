<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductFeeAllocation extends Model
{
    protected $fillable = [
        'product_id',
        'fee_recipient_id',
        'percentage',
    ];

    protected $casts = [
        'percentage' => 'decimal:2',
    ];

    /**
     * Product yang di-allocate
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Fee recipient yang menerima
     */
    public function feeRecipient(): BelongsTo
    {
        return $this->belongsTo(FeeRecipient::class);
    }
}
