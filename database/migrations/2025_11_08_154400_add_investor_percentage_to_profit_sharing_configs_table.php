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
            $table->decimal('investor_percentage', 5, 2)->default(0)->after('management_fee_percentage');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('profit_sharing_configs', function (Blueprint $table) {
            $table->dropColumn('investor_percentage');
        });
    }
};
