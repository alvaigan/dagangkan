<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Use ALTER TABLE for MySQL compatibility instead of drop/recreate
        Schema::table('cutoff_calculations', function (Blueprint $table) {
            $table->decimal('quantity_sold', 15, 4)->default(0)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('cutoff_calculations', function (Blueprint $table) {
            $table->integer('quantity_sold')->default(0)->change();
        });
    }
};
