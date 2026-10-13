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
        Schema::create('accommodations', function (Blueprint $table) {
            $table->string('id')->primary(); // e.g. 'acc-1', 'acc-villa-sunset'
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('type'); // 'private_room', 'villa', 'dormitory'
            $table->string('location');
            $table->string('address')->nullable();
            $table->string('status')->default('active'); // 'active', 'inactive', 'maintenance'
            $table->jsonb('images')->default('[]');
            $table->jsonb('amenities')->default('[]');
            $table->unsignedBigInteger('starting_price')->default(0); // in IDR
            $table->timestamps();
            $table->softDeletes();

            $table->index(['type', 'status']);
        });

        Schema::create('accommodation_units', function (Blueprint $table) {
            $table->string('id')->primary(); // e.g. 'unit-1', 'unit-101'
            $table->string('accommodation_id');
            $table->foreign('accommodation_id')->references('id')->on('accommodations')->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('type'); // 'private_room', 'villa', 'dormitory'
            $table->unsignedInteger('capacity')->default(2);
            $table->unsignedBigInteger('price_per_night'); // in IDR
            $table->string('status')->default('active'); // 'active', 'inactive', 'maintenance'
            $table->jsonb('images')->default('[]');
            $table->jsonb('amenities')->default('[]');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['accommodation_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('accommodation_units');
        Schema::dropIfExists('accommodations');
    }
};
