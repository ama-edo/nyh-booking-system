<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class ApiTest extends TestCase
{
    public function test_ping_endpoint(): void
    {
        $response = $this->getJson('/api/ping');
        $response->assertStatus(200)
                 ->assertJson(['status' => 'ok']);
    }

    public function test_public_accommodations(): void
    {
        $response = $this->getJson('/api/accommodations');
        $response->assertStatus(200)
                 ->assertJsonStructure(['data' => [['id', 'name', 'type', 'startingPrice', 'units']]]);
    }

    public function test_public_availability(): void
    {
        $response = $this->getJson('/api/availability?checkIn=2026-11-01&checkOut=2026-11-05');
        $response->assertStatus(200)
                 ->assertJsonStructure(['data' => ['availableUnitIds', 'count']]);
    }

    public function test_validate_promotion(): void
    {
        $response = $this->postJson('/api/promotions/validate', [
            'code'     => 'BALISUMMER26',
            'subtotal' => 2000000,
        ]);
        $response->assertStatus(200)
                 ->assertJson(['isValid' => true]);
    }

    public function test_admin_login(): void
    {
        $response = $this->postJson('/api/admin/login', [
            'email'    => 'admin@nyh.id',
            'password' => 'password123',
        ]);
        $response->assertStatus(200)
                 ->assertJsonStructure(['data' => ['token', 'user']]);
    }

    public function test_admin_dashboard_authenticated(): void
    {
        $admin = User::where('email', 'admin@nyh.id')->first();
        $response = $this->actingAs($admin, 'sanctum')->getJson('/api/admin/dashboard');

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'data' => [
                         'stats' => [
                             'totalBookingsThisMonth',
                             'todayCheckIns',
                             'todayCheckOuts',
                             'occupancyRate',
                             'revenueThisMonth',
                         ],
                         'todayCheckInList',
                         'todayCheckOutList',
                         'recentBookings',
                     ]
                 ]);
    }

    public function test_admin_calendar_authenticated(): void
    {
        $admin = User::where('email', 'admin@nyh.id')->first();
        $response = $this->actingAs($admin, 'sanctum')->getJson('/api/admin/calendar?year=2026&month=9');

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'data' => [
                         'year',
                         'month',
                         'daysInMonth',
                         'units',
                         'blocks',
                     ]
                 ]);
    }

    public function test_create_and_lookup_booking(): void
    {
        $response = $this->postJson('/api/bookings', [
            'unitId'                => 'unit-006-a',
            'checkIn'               => '2026-11-10',
            'checkOut'              => '2026-11-14',
            'adults'                => 1,
            'children'              => 0,
            'guestDetails'          => [
                'fullName'          => 'Test Guest API',
                'email'             => 'test.guest.api@example.com',
                'phone'             => '+6281299998888',
                'country'           => 'Indonesia',
                'specialRequests'   => 'Late check-in please',
            ],
            'paymentMethod'         => 'bank_transfer',
            'promoCode'             => 'BALISUMMER26',
        ]);

        $response->assertStatus(201)
                 ->assertJsonStructure([
                     'data' => [
                         'booking' => [
                             'id',
                             'bookingNumber',
                             'guestFullName',
                             'grandTotal',
                             'status',
                             'paymentStatus',
                         ],
                         'payment',
                         'guest',
                     ]
                 ]);

        $bookingNumber = $response->json('data.booking.bookingNumber');

        // Verify lookup by booking reference
        $lookupResponse = $this->getJson("/api/bookings/{$bookingNumber}");
        $lookupResponse->assertStatus(200)
                       ->assertJsonPath('data.bookingNumber', $bookingNumber)
                       ->assertJsonPath('data.guestFullName', 'Test Guest API');
    }
}
