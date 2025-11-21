<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InvestorReturn extends Model
{
    use HasFactory;

    protected $fillable = [
        'cutoff_period_id',
        'investor_id',
        'return_amount',
        'return_percentage',
        'paid_at',
        'payment_status',
        'notes',
    ];

    protected $casts = [
        'return_amount' => 'decimal:2',
        'return_percentage' => 'decimal:2',
        'paid_at' => 'date',
    ];

    /**
     * Get investor yang memiliki return ini
     */
    public function investor()
    {
        return $this->belongsTo(Investor::class);
    }

    /**
     * Get cutoff period untuk return ini
     */
    public function cutoffPeriod()
    {
        return $this->belongsTo(CutoffPeriod::class);
    }

    /**
     * Scope untuk returns yang belum dibayar
     */
    public function scopePending($query)
    {
        return $query->where('payment_status', 'pending');
    }

    /**
     * Scope untuk returns yang sudah dibayar
     */
    public function scopePaid($query)
    {
        return $query->where('payment_status', 'paid');
    }

    /**
     * Tandai return sebagai sudah dibayar
     */
    public function markAsPaid()
    {
        $this->update([
            'payment_status' => 'paid',
            'paid_at' => now(),
        ]);
    }
}
