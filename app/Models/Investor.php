<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Investor extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'investment_amount',
        'investment_percentage',
        'profit_share_percentage',
        'investment_date',
        'status',
        'notes',
    ];

    protected $casts = [
        'investment_amount' => 'decimal:2',
        'investment_percentage' => 'decimal:2',
        'profit_share_percentage' => 'decimal:2',
        'investment_date' => 'date',
    ];

    /**
     * Get all returns for this investor
     */
    public function returns()
    {
        return $this->hasMany(InvestorReturn::class);
    }

    /**
     * Scope untuk investor aktif
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Get total returns yang sudah diterima
     */
    public function getTotalReturnsAttribute()
    {
        return $this->returns()->sum('return_amount');
    }

    /**
     * Get total returns yang belum dibayar
     */
    public function getPendingReturnsAttribute()
    {
        return $this->returns()
            ->where('payment_status', 'pending')
            ->sum('return_amount');
    }

    /**
     * Get total returns yang sudah dibayar
     */
    public function getPaidReturnsAttribute()
    {
        return $this->returns()
            ->where('payment_status', 'paid')
            ->sum('return_amount');
    }

    /**
     * Validasi total percentage semua investor aktif
     */
    public static function validateTotalPercentage($excludeId = null)
    {
        $query = self::where('status', 'active');

        if ($excludeId) {
            $query->where('id', '!=', $excludeId);
        }

        return $query->sum('profit_share_percentage');
    }
}
