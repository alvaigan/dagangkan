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
        Schema::table('cutoff_periods', function (Blueprint $table) {
            $table->decimal('investor_total_amount', 15, 2)->default(0)->after('investor_distribution_percentage');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cutoff_periods', function (Blueprint $table) {
            $table->dropColumn('investor_total_amount');
        });
    }
};
