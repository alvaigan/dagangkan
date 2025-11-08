<?php

namespace App\Observers;

use App\Models\Transaction;
use App\Models\CashBalance;

class TransactionObserver
{
    /**
     * Handle the Transaction "created" event.
     */
    public function created(Transaction $transaction): void
    {
        $this->updateCashBalance($transaction);
    }

    /**
     * Handle the Transaction "updated" event.
     */
    public function updated(Transaction $transaction): void
    {
        // If transaction type or amount changed, recalculate
        if ($transaction->isDirty(['type', 'amount'])) {
            // Reverse old transaction effect
            $oldType = $transaction->getOriginal('type');
            $oldAmount = $transaction->getOriginal('amount');

            if ($oldType === 'expense') {
                CashBalance::addToBalance($oldAmount, "Reversal: {$transaction->description}");
            } elseif ($oldType === 'capital_injection') {
                CashBalance::subtractFromBalance($oldAmount, "Reversal: {$transaction->description}");
            }

            // Apply new transaction effect
            $this->updateCashBalance($transaction);
        }
    }

    /**
     * Handle the Transaction "deleted" event.
     */
    public function deleted(Transaction $transaction): void
    {
        // Reverse transaction effect on cash balance
        if ($transaction->type === 'expense') {
            CashBalance::addToBalance($transaction->amount, "Deleted: {$transaction->description}");
        } elseif ($transaction->type === 'capital_injection') {
            CashBalance::subtractFromBalance($transaction->amount, "Deleted: {$transaction->description}");
        }
    }

    /**
     * Handle the Transaction "restored" event.
     */
    public function restored(Transaction $transaction): void
    {
        $this->updateCashBalance($transaction);
    }

    /**
     * Handle the Transaction "force deleted" event.
     */
    public function forceDeleted(Transaction $transaction): void
    {
        $this->deleted($transaction);
    }

    /**
     * Update cash balance based on transaction type
     */
    private function updateCashBalance(Transaction $transaction): void
    {
        if ($transaction->type === 'expense') {
            // Expense reduces cash
            CashBalance::subtractFromBalance($transaction->amount, "Expense: {$transaction->description}");
        } elseif ($transaction->type === 'capital_injection') {
            // Capital injection increases cash
            CashBalance::addToBalance($transaction->amount, "Capital Injection: {$transaction->description}");
        }
        // Note: 'income' transactions don't directly affect cash until cutoff
    }
}
