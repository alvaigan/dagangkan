<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\CashBalance;
use App\Models\Transaction;
use App\Models\CapitalBalance;

class InitializeCashBalanceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Initialize cash balance from existing data
        $cashBalance = CashBalance::first();
        if (!$cashBalance) {
            $cashBalance = CashBalance::create(['current_balance' => 0]);
            $this->command->info('Cash balance record created');
        }

        // Calculate from existing transactions
        $expenses = Transaction::where('type', 'expense')->sum('amount');
        $capitalInjections = Transaction::where('type', 'capital_injection')->sum('amount');
        $completedCutoffs = CapitalBalance::sum('balance');

        $calculatedBalance = $capitalInjections - $expenses + $completedCutoffs;

        $this->command->info("Capital Injections: Rp " . number_format($capitalInjections, 0, ',', '.'));
        $this->command->info("Expenses: Rp " . number_format($expenses, 0, ',', '.'));
        $this->command->info("Completed Cutoffs: Rp " . number_format($completedCutoffs, 0, ',', '.'));
        $this->command->info("Calculated Balance: Rp " . number_format($calculatedBalance, 0, ',', '.'));

        // Update cash balance
        $cashBalance->current_balance = $calculatedBalance;
        $cashBalance->notes = 'Initialized from existing data on ' . now()->toDateTimeString();
        $cashBalance->save();

        $this->command->info('Cash balance updated successfully!');
    }
}
