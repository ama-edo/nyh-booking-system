<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Accommodation;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CalendarController extends Controller
{
    /**
     * Get calendar grid data for specified year and month.
     * GET /api/admin/calendar?year=2026&month=9
     */
    public function index(Request $request): JsonResponse
    {
        $year  = (int) $request->query('year', now()->year);
        $month = (int) $request->query('month', now()->month);

        $date = Carbon::createFromDate($year, $month, 1, 'Asia/Makassar');
        $totalDays = $date->daysInMonth;
        $mStart = $date->copy()->startOfMonth()->format('Y-m-d');
        $mEnd   = $date->copy()->endOfMonth()->format('Y-m-d');

        $today = Carbon::now('Asia/Makassar');
        $todayInThisMonth = ($today->year === $year && $today->month === $month) ? $today->day : 0;

        // Fetch all active units grouped under accommodations
        $accommodations = Accommodation::with('units')
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        $units = [];
        foreach ($accommodations as $acc) {
            foreach ($acc->units as $u) {
                $units[] = [
                    'unitId'            => $u->id,
                    'unitName'          => $u->name,
                    'accommodationId'   => $acc->id,
                    'accommodationName' => $acc->name,
                    'type'              => $acc->type,
                ];
            }
        }

        // Fetch bookings overlapping this month
        $bookings = Booking::with('guest')
            ->whereNotIn('status', ['cancelled'])
            ->where('check_out', '>', $mStart)
            ->where('check_in', '<=', $mEnd)
            ->get();

        $blocks = [];
        foreach ($bookings as $b) {
            $checkInStr  = $b->check_in->format('Y-m-d');
            $checkOutStr = $b->check_out->format('Y-m-d');

            $effectiveStart = $checkInStr < $mStart ? $mStart : $checkInStr;
            $effectiveEnd   = $checkOutStr > $mEnd  ? $mEnd   : $checkOutStr;

            $dayStart = (int) substr($effectiveStart, 8, 2);
            $effectiveEndDay = (int) substr($effectiveEnd, 8, 2);

            $spanDays = $checkOutStr > $mEnd
                ? $totalDays - $dayStart + 1
                : $effectiveEndDay - $dayStart;

            if ($spanDays <= 0) continue;

            $block = [
                'bookingId'     => $b->id,
                'bookingNumber' => $b->booking_number,
                'guestName'     => $b->guest?->full_name ?? 'Guest',
                'unitId'        => $b->unit_id,
                'checkIn'       => $checkInStr,
                'checkOut'      => $checkOutStr,
                'nights'        => $b->nights,
                'status'        => $b->status,
                'paymentStatus' => $b->payment_status,
                'grandTotal'    => $b->grand_total,
                'dayStart'      => $dayStart,
                'spanDays'      => $spanDays,
            ];

            if (!isset($blocks[$b->unit_id])) {
                $blocks[$b->unit_id] = [];
            }
            $blocks[$b->unit_id][] = $block;
        }

        return response()->json([
            'data' => [
                'year'        => $year,
                'month'       => $month,
                'daysInMonth' => $totalDays,
                'todayDay'    => $todayInThisMonth,
                'units'       => $units,
                'blocks'      => $blocks,
            ]
        ]);
    }
}
