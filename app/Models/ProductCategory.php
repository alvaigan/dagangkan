<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductCategory extends Model
{
    protected $fillable = [
        'name',
        'transaction_type',
    ];

    protected $casts = [
        'transaction_type' => 'string',
    ];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'category_id');
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class, 'category_id');
    }

    /**
     * Scope untuk filter berdasarkan transaction type
     */
    public function scopeForTransactionType($query, $type)
    {
        return $query->where('transaction_type', $type);
    }
}
