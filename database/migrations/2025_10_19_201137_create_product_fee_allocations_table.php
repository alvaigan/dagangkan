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
        Schema::create('product_fee_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->onDelete('cascade');
            $table->foreignId('fee_recipient_id')->constrained('fee_recipients')->onDelete('cascade');
            $table->decimal('percentage', 5, 2)->default(0); // 0-100%
            $table->timestamps();

            // Unique constraint to prevent duplicate allocations
            $table->unique(['product_id', 'fee_recipient_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('product_fee_allocations');
    }
};
