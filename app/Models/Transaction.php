<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class Transaction extends Model
{
    protected $fillable = [
        'transaction_code',
        'type',
        'amount',
        'description',
        'category_id',
        'product_id',
        'transaction_date',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'transaction_date' => 'date',
    ];

    protected static function boot()
    {
        parent::boot();

        // Auto-generate transaction code before creating
        static::creating(function ($transaction) {
            if (empty($transaction->transaction_code)) {
                $transaction->transaction_code = self::generateTransactionCode();
            }
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'category_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }

    // Scopes
    public function scopeIncome(Builder $query): Builder
    {
        return $query->where('type', 'income');
    }

    public function scopeExpense(Builder $query): Builder
    {
        return $query->where('type', 'expense');
    }

    public function scopeCapitalInjection(Builder $query): Builder
    {
        return $query->where('type', 'capital_injection');
    }

    public function scopeInDateRange(Builder $query, $startDate, $endDate): Builder
    {
        return $query->whereBetween('transaction_date', [$startDate, $endDate]);
    }

    /**
     * Generate unique transaction code
     */
    public static function generateTransactionCode(): string
    {
        $prefix = 'TRX';
        $date = date('Ymd');

        // Get last transaction code for today
        $lastTransaction = self::where('transaction_code', 'LIKE', "{$prefix}-{$date}-%")
            ->orderBy('transaction_code', 'desc')
            ->first();

        if ($lastTransaction) {
            // Extract sequence number and increment
            $lastSequence = (int) substr($lastTransaction->transaction_code, -4);
            $newSequence = $lastSequence + 1;
        } else {
            $newSequence = 1;
        }

        return sprintf('%s-%s-%04d', $prefix, $date, $newSequence);
    }
}
