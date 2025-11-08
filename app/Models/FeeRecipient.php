<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FeeRecipient extends Model
{
    protected $fillable = [
        'name',
        'description',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Products yang di-assign ke recipient ini
     */
    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'product_fee_allocations')
            ->withPivot('percentage')
            ->withTimestamps();
    }

    /**
     * Allocations untuk recipient ini
     */
    public function allocations(): HasMany
    {
        return $this->hasMany(ProductFeeAllocation::class);
    }

    /**
     * Fee distributions yang diterima
     */
    public function feeDistributions(): HasMany
    {
        return $this->hasMany(CutoffFeeDistribution::class);
    }

    /**
     * Scope untuk active recipients
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
