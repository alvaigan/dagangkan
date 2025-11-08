<?php

namespace Database\Seeders;

use App\Models\ProfitSharingConfig;
use Illuminate\Database\Seeder;

class ProfitSharingConfigSeeder extends Seeder
{
    public function run(): void
    {
        ProfitSharingConfig::create([
            'name' => 'Konfigurasi Default',
            'description' => 'Pembagian profit 50% fee dan 50% perusahaan',
            'fee_percentage' => 50,
            'company_percentage' => 50,
            'is_active' => true,
        ]);
    }
}
