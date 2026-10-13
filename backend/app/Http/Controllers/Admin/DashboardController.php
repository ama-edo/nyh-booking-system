<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AccommodationUnit;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Get admin dashboard overview stats and lists.
     * GET /api/admin/dashboard
     */
    public function index(Request $request): JsonResponse
    {
        $today = $request->query('date', Carbon::today()->format('Y-m-d'));
        $todayCarbon = Carbon::parse($today);
        $monthStart = $todayCarbon->copy()->startOfMonth()->format('Y-m-d');
        $sevenDaysLater = $todayCarbon->copy()->addDays(7)->format('Y-m-d');

        $totalActiveUnits = AccommodationUnit::where('status', 'active')->count();

        // Today check-ins: confirmed bookings with checkIn === today
        $todayCheckInList = Booking::with('guest')
            ->where('status', 'confirmed')
            ->whereDate('check_in', $today)
            ->get()
            ->map(fn($b) => $this->toBookingRow($b));

        // Today check-outs: checked_in bookings with checkOut === today
        $todayCheckOutList = Booking::with('guest')
            ->where('status', 'checked_in')
            ->whereDate('check_out', $today)
            ->get()
            ->map(fn($b) => $this->toBookingRow($b));

        // Currently occupied
        $occupiedUnits = Booking::where('status', 'checked_in')->count();

        // Upcoming check-ins next 7 days
        $upcomingCheckIns = Booking::with('guest')
            ->where('status', 'confirmed')
            ->whereDate('check_in', '>', $today)
            ->whereDate('check_in', '<=', $sevenDaysLater)
            ->orderBy('check_in')
            ->get()
            ->map(fn($b) => $this->toBookingRow($b));

        // Recent bookings (last 10)
        $recentBookings = Booking::with('guest')
            ->orderByDesc('created_at')
            ->limit(10)
            ->get()
            ->map(fn($b) => $this->toBookingRow($b));

        // Stats for current month
        $thisMonthBookings = Booking::whereDate('created_at', '>=', $monthStart)->get();
        $totalBookingsThisMonth = $thisMonthBookings->where('status', '!=', 'cancelled')->count();
        $cancelledThisMonth = $thisMonthBookings->where('status', 'cancelled')->count();
        $revenueThisMonth = (int) $thisMonthBookings
            ->where('status', '!=', 'cancelled')
            ->whereIn('payment_status', ['paid', 'partially_paid'])
            ->sum('grand_total');

        $pendingPaymentsCount = Booking::where('status', '!=', 'cancelled')
            ->whereIn('payment_status', ['unpaid', 'pending'])
            ->count();

        $occupancyRate = $totalActiveUnits > 0
            ? (int) round(($occupiedUnits / $totalActiveUnits) * 100)
            : 0;

        return response()->json([
            'data' => [
                'stats' => [
                    'totalBookingsThisMonth' => $totalBookingsThisMonth,
                    'todayCheckIns'          => $todayCheckInList->count(),
                    'todayCheckOuts'         => $todayCheckOutList->count(),
                    'upcomingBookings7Days'  => $upcomingCheckIns->count(),
                    'occupiedUnits'          => $occupiedUnits,
                    'totalUnits'             => $totalActiveUnits,
                    'occupancyRate'          => $occupancyRate,
                    'revenueThisMonth'       => $revenueThisMonth,
                    'pendingPaymentsCount'   => $pendingPaymentsCount,
                    'cancelledThisMonth'     => $cancelledThisMonth,
                ],
                'todayCheckInList'  => $todayCheckInList,
                'todayCheckOutList' => $todayCheckOutList,
                'recentBookings'    => $recentBookings,
                'upcomingCheckIns'  => $upcomingCheckIns,
            ]
        ]);
    }

    private function toBookingRow(Booking $booking): array
    {
        return [
            'id'                => $booking->id,
            'bookingNumber'     => $booking->booking_number,
            'guestName'         => $booking->guest?->full_name ?? 'Guest',
            'accommodationName' => $booking->accommodation_name,
            'unitName'          => $booking->unit_name,
            'checkIn'           => $booking->check_in->format('Y-m-d'),
            'checkOut'          => $booking->check_out->format('Y-m-d'),
            'nights'            => $booking->nights,
            'status'            => $booking->status,
            'paymentStatus'     => $booking->payment_status,
            'grandTotal'        => $booking->grand_total,
        ];
    }
}
