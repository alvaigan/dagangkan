<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CashBalance extends Model
{
    protected $table = 'cash_balance';

    protected $fillable = [
        'current_balance',
        'notes',
    ];

    protected $casts = [
        'current_balance' => 'decimal:2',
    ];

    /**
     * Get current cash balance (singleton pattern)
     */
    public static function getCurrentBalance()
    {
        $record = self::first();
        if (!$record) {
            $record = self::create(['current_balance' => 0]);
        }
        return $record->current_balance;
    }

    /**
     * Update cash balance
     */
    public static function updateBalance($amount, $notes = null)
    {
        $record = self::first();
        if (!$record) {
            $record = self::create(['current_balance' => 0]);
        }

        $record->current_balance = $amount;
        $record->notes = $notes;
        $record->save();

        return $record;
    }

    /**
     * Add to cash balance
     */
    public static function addToBalance($amount, $notes = null)
    {
        $record = self::first();
        if (!$record) {
            $record = self::create(['current_balance' => 0]);
        }

        $record->current_balance += $amount;
        if ($notes) {
            $record->notes = $notes;
        }
        $record->save();

        return $record;
    }

    /**
     * Subtract from cash balance
     */
    public static function subtractFromBalance($amount, $notes = null)
    {
        return self::addToBalance(-$amount, $notes);
    }
}
