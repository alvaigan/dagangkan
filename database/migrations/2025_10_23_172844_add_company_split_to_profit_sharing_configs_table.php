<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('profit_sharing_configs', function (Blueprint $table) {
            $table->decimal('company_cash_percentage', 5, 2)->default(80.00)->after('company_percentage');
            $table->decimal('management_fee_percentage', 5, 2)->default(20.00)->after('company_cash_percentage');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('profit_sharing_configs', function (Blueprint $table) {
            $table->dropColumn(['company_cash_percentage', 'management_fee_percentage']);
        });
    }
};
