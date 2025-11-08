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
        Schema::create('cutoff_fee_distributions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cutoff_calculation_id')->constrained('cutoff_calculations')->onDelete('cascade');
            $table->foreignId('fee_recipient_id')->constrained('fee_recipients')->onDelete('cascade');
            $table->decimal('percentage', 5, 2)->default(0); // Persentase alokasi
            $table->decimal('amount', 15, 2)->default(0); // Jumlah fee yang diterima
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cutoff_fee_distributions');
    }
};
