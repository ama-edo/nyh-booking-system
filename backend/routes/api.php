<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| NYH Booking System — API Routes
|--------------------------------------------------------------------------
|
| Public routes:  Accessible without authentication.
| Admin routes:   Protected by Sanctum API token (auth:sanctum middleware).
|
| All routes return JSON responses.
| Error responses are handled globally in bootstrap/app.php.
|
*/

// -----------------------------------------------------------------------
// Health check
// -----------------------------------------------------------------------
Route::get('/ping', fn () => response()->json(['status' => 'ok', 'service' => 'NYH Booking System API']));

// -----------------------------------------------------------------------
// Authentication
// -----------------------------------------------------------------------
Route::prefix('admin')->group(function () {
    Route::post('/login',  [\App\Http\Controllers\Auth\AdminAuthController::class, 'login']);
    Route::post('/logout', [\App\Http\Controllers\Auth\AdminAuthController::class, 'logout'])
        ->middleware('auth:sanctum');
    Route::get('/me',      [\App\Http\Controllers\Auth\AdminAuthController::class, 'me'])
        ->middleware('auth:sanctum');
});

// -----------------------------------------------------------------------
// Public — Accommodations (browseable without auth)
// -----------------------------------------------------------------------
Route::get('/accommodations',      [\App\Http\Controllers\Public\AccommodationController::class, 'index']);
Route::get('/accommodations/{id}', [\App\Http\Controllers\Public\AccommodationController::class, 'show']);
Route::get('/accommodations/{id}/booked-ranges', [\App\Http\Controllers\Public\AccommodationController::class, 'bookedRanges']);

// -----------------------------------------------------------------------
// Public — Availability check
// -----------------------------------------------------------------------
Route::get('/availability', [\App\Http\Controllers\Public\AvailabilityController::class, 'check']);

// -----------------------------------------------------------------------
// Public — Bookings (user-facing: create, lookup, cancel)
// -----------------------------------------------------------------------
Route::post('/bookings',                       [\App\Http\Controllers\Public\BookingController::class, 'store']);
Route::get('/bookings/{bookingReference}',     [\App\Http\Controllers\Public\BookingController::class, 'show']);
Route::post('/bookings/{bookingReference}/cancel', [\App\Http\Controllers\Public\BookingController::class, 'cancel']);

// -----------------------------------------------------------------------
// Public — Promotions (validate promo code during booking)
// -----------------------------------------------------------------------
Route::post('/promotions/validate', [\App\Http\Controllers\Public\PromotionController::class, 'validate']);

// -----------------------------------------------------------------------
// Admin — Protected routes (require Sanctum API token)
// -----------------------------------------------------------------------
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {

    // Dashboard
    Route::get('/dashboard', [\App\Http\Controllers\Admin\DashboardController::class, 'index']);

    // Calendar
    Route::get('/calendar',  [\App\Http\Controllers\Admin\CalendarController::class, 'index']);

    // Accommodations
    Route::apiResource('/accommodations', \App\Http\Controllers\Admin\AccommodationController::class);

    // Units
    Route::apiResource('/units', \App\Http\Controllers\Admin\UnitController::class);
    Route::patch('/units/{unit}/status', [\App\Http\Controllers\Admin\UnitController::class, 'updateStatus']);
    Route::patch('/units/{unit}/price',  [\App\Http\Controllers\Admin\UnitController::class, 'updatePrice']);

    // Guests
    Route::apiResource('/guests', \App\Http\Controllers\Admin\GuestController::class)
        ->only(['index', 'show', 'store', 'update']);

    // Bookings
    Route::apiResource('/bookings', \App\Http\Controllers\Admin\BookingController::class)
        ->only(['index', 'show', 'store']);
    Route::patch('/bookings/{booking}/status',         [\App\Http\Controllers\Admin\BookingController::class, 'updateStatus']);
    Route::patch('/bookings/{booking}/payment-status', [\App\Http\Controllers\Admin\BookingController::class, 'updatePaymentStatus']);
    Route::post('/bookings/{booking}/cancel',          [\App\Http\Controllers\Admin\BookingController::class, 'cancel']);

    // Payments
    Route::apiResource('/payments', \App\Http\Controllers\Admin\PaymentController::class)
        ->only(['index', 'show', 'store']);
    Route::patch('/payments/{payment}/status', [\App\Http\Controllers\Admin\PaymentController::class, 'updateStatus']);

    // Pricing
    Route::get('/pricing', [\App\Http\Controllers\Admin\PricingController::class, 'index']);
    Route::apiResource('/pricing/rules', \App\Http\Controllers\Admin\PricingRuleController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    // Promotions
    Route::apiResource('/promotions', \App\Http\Controllers\Admin\PromotionController::class)
        ->only(['index', 'show', 'store', 'update']);
    Route::patch('/promotions/{promotion}/status', [\App\Http\Controllers\Admin\PromotionController::class, 'updateStatus']);

    // Reports
    Route::get('/reports', [\App\Http\Controllers\Admin\ReportController::class, 'index']);

    // Settings
    Route::get('/settings',                    [\App\Http\Controllers\Admin\SettingsController::class, 'index']);
    Route::put('/settings/property',           [\App\Http\Controllers\Admin\SettingsController::class, 'updateProperty']);
    Route::put('/settings/booking',            [\App\Http\Controllers\Admin\SettingsController::class, 'updateBooking']);
    Route::put('/settings/notifications',      [\App\Http\Controllers\Admin\SettingsController::class, 'updateNotifications']);
    Route::get('/settings/staff',              [\App\Http\Controllers\Admin\SettingsController::class, 'indexStaff']);
    Route::post('/settings/staff',             [\App\Http\Controllers\Admin\SettingsController::class, 'storeStaff']);
    Route::patch('/settings/staff/{user}/role',   [\App\Http\Controllers\Admin\SettingsController::class, 'updateStaffRole']);
    Route::patch('/settings/staff/{user}/active', [\App\Http\Controllers\Admin\SettingsController::class, 'updateStaffActive']);
});
