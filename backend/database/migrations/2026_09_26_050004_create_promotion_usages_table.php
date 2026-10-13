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
        Schema::create('promotion_usages', function (Blueprint $table) {
            $table->id();
            $table->string('promotion_id');
            $table->foreign('promotion_id')->references('id')->on('promotions')->cascadeOnDelete();
            $table->string('booking_id');
            $table->foreign('booking_id')->references('id')->on('bookings')->cascadeOnDelete();
            $table->string('guest_id');
            $table->foreign('guest_id')->references('id')->on('guests')->cascadeOnDelete();
            $table->unsignedBigInteger('discount_applied');
            $table->timestamp('used_at');
            $table->timestamps();

            $table->index(['promotion_id', 'guest_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('promotion_usages');
    }
};
