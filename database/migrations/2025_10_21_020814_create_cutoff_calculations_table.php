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
        Schema::create('cutoff_calculations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cutoff_period_id')->constrained('cutoff_periods')->onDelete('cascade');
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->decimal('total_income_amount', 15, 2)->default(0); // Total penjualan produk
            $table->decimal('quantity_sold', 15, 4)->default(0); // Jumlah unit terjual (decimal untuk akurasi)
            $table->decimal('selling_price', 15, 2)->default(0); // Harga jual saat cutoff
            $table->decimal('profit_per_unit', 15, 2)->default(0); // Keuntungan per unit
            $table->decimal('total_profit', 15, 2)->default(0); // Total keuntungan
            $table->decimal('fee_amount', 15, 2)->default(0); // Bagian fee
            $table->decimal('company_amount', 15, 2)->default(0); // Bagian perusahaan (kas)
            $table->decimal('capital_amount', 15, 2)->default(0); // Modal (income - profit)
            $table->timestamps();

            // Unique per cutoff period and product
            $table->unique(['cutoff_period_id', 'product_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cutoff_calculations');
    }
};
