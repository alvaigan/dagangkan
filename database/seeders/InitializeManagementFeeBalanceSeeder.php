<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\ManagementFeeBalance;

class InitializeManagementFeeBalanceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create or get management fee balance record
        $balance = ManagementFeeBalance::first();
        if (!$balance) {
            $balance = ManagementFeeBalance::create([
                'current_balance' => 0,
                'notes' => 'Saldo awal fee manajemen',
            ]);
            $this->command->info('Management fee balance record created');
        } else {
            $this->command->info('Management fee balance record already exists');
        }

        $this->command->info('Management Fee Balance: Rp ' . number_format($balance->current_balance, 0, ',', '.'));
    }
}
