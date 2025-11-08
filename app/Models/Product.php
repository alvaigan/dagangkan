<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'product_code',
        'name',
        'description',
        'unit',
        'cost_price',
        'selling_price',
        'profit_per_unit',
        'current_stock',
        'min_stock_threshold',
    ];

    protected $casts = [
        'cost_price' => 'decimal:2',
        'selling_price' => 'decimal:2',
        'profit_per_unit' => 'decimal:2',
        'current_stock' => 'integer',
        'min_stock_threshold' => 'integer',
    ];

    protected static function boot()
    {
        parent::boot();

        // Auto-generate product code before creating
        static::creating(function ($product) {
            if (empty($product->product_code)) {
                $product->product_code = self::generateProductCode();
            }
            // Auto-calculate profit per unit
            $product->profit_per_unit = $product->selling_price - $product->cost_price;
        });

        // Auto-calculate profit per unit before updating
        static::updating(function ($product) {
            if ($product->isDirty(['cost_price', 'selling_price'])) {
                $product->profit_per_unit = $product->selling_price - $product->cost_price;
            }
        });
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class, 'product_id');
    }

    /**
     * Fee recipients untuk produk ini
     */
    public function feeRecipients(): BelongsToMany
    {
        return $this->belongsToMany(FeeRecipient::class, 'product_fee_allocations')
            ->withPivot('percentage')
            ->withTimestamps();
    }

    /**
     * Fee allocations
     */
    public function feeAllocations(): HasMany
    {
        return $this->hasMany(ProductFeeAllocation::class);
    }

    /**
     * Cutoff calculations
     */
    public function cutoffCalculations(): HasMany
    {
        return $this->hasMany(CutoffCalculation::class);
    }

    public function isLowStock(): bool
    {
        return $this->current_stock <= $this->min_stock_threshold;
    }

    /**
     * Generate unique product code
     */
    public static function generateProductCode(): string
    {
        $prefix = 'PRD';
        $date = date('Ymd');

        // Get last product code for today
        $lastProduct = self::where('product_code', 'LIKE', "{$prefix}-{$date}-%")
            ->orderBy('product_code', 'desc')
            ->first();

        if ($lastProduct) {
            // Extract sequence number and increment
            $lastSequence = (int) substr($lastProduct->product_code, -4);
            $newSequence = $lastSequence + 1;
        } else {
            $newSequence = 1;
        }

        return sprintf('%s-%s-%04d', $prefix, $date, $newSequence);
    }
}
