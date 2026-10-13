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
        Schema::create('bookings', function (Blueprint $table) {
            $table->string('id')->primary(); // e.g. 'bk-1'
            $table->string('booking_number')->unique(); // e.g. 'BK-202609-001'
            $table->string('guest_id');
            $table->foreign('guest_id')->references('id')->on('guests')->cascadeOnDelete();
            $table->string('unit_id');
            $table->foreign('unit_id')->references('id')->on('accommodation_units')->cascadeOnDelete();
            $table->string('accommodation_name'); // snapshot at booking time
            $table->string('unit_name'); // snapshot at booking time
            $table->date('check_in');
            $table->date('check_out');
            $table->unsignedInteger('nights');
            $table->unsignedInteger('adults')->default(1);
            $table->unsignedInteger('children')->default(0);
            $table->string('status')->default('pending'); // 'pending', 'confirmed', 'cancelled', 'checked_in', 'checked_out', 'no_show'
            $table->string('payment_status')->default('unpaid'); // 'unpaid', 'pending', 'paid', 'partially_paid', 'refunded', 'failed'
            $table->unsignedBigInteger('subtotal'); // in IDR
            $table->unsignedBigInteger('tax')->default(0); // in IDR
            $table->unsignedBigInteger('discount')->default(0); // in IDR
            $table->unsignedBigInteger('additional_fees')->default(0); // in IDR
            $table->unsignedBigInteger('grand_total'); // in IDR
            $table->string('promotion_id')->nullable();
            $table->foreign('promotion_id')->references('id')->on('promotions')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->text('internal_notes')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['unit_id', 'status', 'check_in', 'check_out']);
            $table->index(['guest_id', 'created_at']);
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->string('id')->primary(); // e.g. 'pay-1'
            $table->string('booking_id');
            $table->foreign('booking_id')->references('id')->on('bookings')->cascadeOnDelete();
            $table->unsignedBigInteger('amount'); // in IDR
            $table->string('method'); // 'bank_transfer', 'credit_card', 'debit_card', 'e_wallet', 'cash', 'other'
            $table->string('status')->default('pending'); // 'unpaid', 'pending', 'paid', 'partially_paid', 'refunded', 'failed'
            $table->string('transaction_id')->nullable()->index();
            $table->timestamp('paid_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['booking_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
        Schema::dropIfExists('bookings');
    }
};
