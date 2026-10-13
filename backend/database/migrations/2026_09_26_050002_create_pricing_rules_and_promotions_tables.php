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
        Schema::create('pricing_rules', function (Blueprint $table) {
            $table->string('id')->primary(); // e.g. 'rule-1'
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('type'); // 'seasonal', 'weekend', 'length_of_stay', 'early_bird'
            $table->string('adjustment_type'); // 'percentage', 'fixed'
            $table->integer('adjustment_value'); // positive (+15) or negative (-10)
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->jsonb('days_of_week')->nullable(); // e.g. [5, 6]
            $table->unsignedInteger('min_nights')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('promotions', function (Blueprint $table) {
            $table->string('id')->primary(); // e.g. 'promo-1'
            $table->string('code')->unique(); // e.g. 'SUMMER2026'
            $table->text('description')->nullable();
            $table->string('discount_type'); // 'percentage', 'fixed'
            $table->unsignedBigInteger('discount_value'); // e.g. 15 or 50000
            $table->unsignedBigInteger('min_spend')->default(0);
            $table->unsignedBigInteger('max_discount')->nullable();
            $table->date('start_date');
            $table->date('end_date');
            $table->unsignedInteger('usage_limit')->default(100);
            $table->unsignedInteger('usage_count')->default(0);
            $table->string('status')->default('active'); // 'active', 'expired', 'scheduled', 'disabled'
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('promotions');
        Schema::dropIfExists('pricing_rules');
    }
};
