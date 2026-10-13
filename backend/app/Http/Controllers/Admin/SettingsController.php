<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class SettingsController extends Controller
{
    /**
     * Get all settings categories and staff directory.
     * GET /api/admin/settings
     */
    public function index(): JsonResponse
    {
        $property = Setting::get('property_settings', [
            'propertyName' => 'NYH Hospitality',
            'contactEmail' => 'reservations@nyh.id',
            'contactPhone' => '+62 361 123 4567',
            'address'      => 'Jl. Raya Ubud No. 88',
            'city'         => 'Ubud, Bali',
            'country'      => 'Indonesia',
            'timezone'     => 'Asia/Makassar',
            'checkInTime'  => '14:00',
            'checkOutTime' => '12:00',
            'logoUrl'      => '',
            'websiteUrl'   => 'https://nyh.id',
        ]);

        $booking = Setting::get('booking_settings', [
            'minNights'              => 1,
            'maxNights'              => 30,
            'cancellationWindowDays' => 3,
            'depositPercent'         => 100,
            'taxRatePercent'         => 11,
            'overbookingBuffer'      => 0,
            'allowSameDayBooking'    => false,
            'requireIdVerification'  => true,
        ]);

        $notifications = Setting::get('notification_settings', [
            'newBooking'       => true,
            'cancellation'     => true,
            'paymentReceived'  => true,
            'checkInReminder'  => true,
            'lowAvailability'  => false,
            'dailySummary'     => true,
        ]);

        $staff = User::orderBy('name')->get()->map(fn($u) => [
            'id'          => (string) $u->id,
            'name'        => $u->name,
            'email'       => $u->email,
            'role'        => $u->role,
            'isActive'    => $u->is_active,
            'lastLoginAt' => $u->last_login_at?->toISOString(),
            'createdAt'   => $u->created_at->format('Y-m-d'),
        ]);

        return response()->json([
            'data' => [
                'property'      => $property,
                'booking'       => $booking,
                'notifications' => $notifications,
                'staff'         => $staff,
            ]
        ]);
    }

    public function updateProperty(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'propertyName' => ['required', 'string'],
            'contactEmail' => ['required', 'email'],
            'contactPhone' => ['required', 'string'],
            'address'      => ['required', 'string'],
            'city'         => ['required', 'string'],
            'country'      => ['required', 'string'],
            'timezone'     => ['required', 'string'],
            'checkInTime'  => ['required', 'string'],
            'checkOutTime' => ['required', 'string'],
            'logoUrl'      => ['nullable', 'string'],
            'websiteUrl'   => ['nullable', 'string'],
        ]);

        Setting::set('property_settings', $validated, 'property');

        return response()->json([
            'message' => 'Property settings updated successfully.',
            'data'    => $validated,
        ]);
    }

    public function updateBooking(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'minNights'              => ['required', 'integer', 'min:1'],
            'maxNights'              => ['required', 'integer', 'min:1'],
            'cancellationWindowDays' => ['required', 'integer', 'min:0'],
            'depositPercent'         => ['required', 'integer', 'min:0', 'max:100'],
            'taxRatePercent'         => ['required', 'integer', 'min:0', 'max:100'],
            'overbookingBuffer'      => ['required', 'integer', 'min:0'],
            'allowSameDayBooking'    => ['required', 'boolean'],
            'requireIdVerification'  => ['required', 'boolean'],
        ]);

        Setting::set('booking_settings', $validated, 'booking');

        return response()->json([
            'message' => 'Booking rule settings updated successfully.',
            'data'    => $validated,
        ]);
    }

    public function updateNotifications(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'newBooking'      => ['required', 'boolean'],
            'cancellation'    => ['required', 'boolean'],
            'paymentReceived' => ['required', 'boolean'],
            'checkInReminder' => ['required', 'boolean'],
            'lowAvailability' => ['required', 'boolean'],
            'dailySummary'    => ['required', 'boolean'],
        ]);

        Setting::set('notification_settings', $validated, 'notifications');

        return response()->json([
            'message' => 'Notification preferences updated successfully.',
            'data'    => $validated,
        ]);
    }

    public function indexStaff(): JsonResponse
    {
        $staff = User::orderBy('name')->get()->map(fn($u) => [
            'id'          => (string) $u->id,
            'name'        => $u->name,
            'email'       => $u->email,
            'role'        => $u->role,
            'isActive'    => $u->is_active,
            'lastLoginAt' => $u->last_login_at?->toISOString(),
            'createdAt'   => $u->created_at->format('Y-m-d'),
        ]);

        return response()->json(['data' => $staff]);
    }

    public function storeStaff(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'email', 'unique:users,email'],
            'role'     => ['required', 'string', 'in:admin,staff'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        $user = User::create([
            'name'      => $validated['name'],
            'email'     => strtolower(trim($validated['email'])),
            'role'      => $validated['role'],
            'password'  => Hash::make($validated['password'] ?? 'temporaryPassword123!'),
            'is_active' => true,
        ]);

        return response()->json([
            'data' => [
                'id'          => (string) $user->id,
                'name'        => $user->name,
                'email'       => $user->email,
                'role'        => $user->role,
                'isActive'    => $user->is_active,
                'lastLoginAt' => null,
                'createdAt'   => $user->created_at->format('Y-m-d'),
            ],
            'message' => 'Staff account created successfully.'
        ], 201);
    }

    public function updateStaffRole(Request $request, string $id): JsonResponse
    {
        $request->validate(['role' => ['required', 'string', 'in:admin,staff']]);
        $user = User::find($id);
        if (!$user) return response()->json(['message' => 'Staff not found.'], 404);

        $user->update(['role' => $request->role]);
        return response()->json([
            'message' => 'Staff role updated.',
            'data'    => [
                'id'          => (string) $user->id,
                'name'        => $user->name,
                'email'       => $user->email,
                'role'        => $user->role,
                'isActive'    => $user->is_active,
                'lastLoginAt' => $user->last_login_at?->toISOString(),
                'createdAt'   => $user->created_at->format('Y-m-d'),
            ],
        ]);
    }

    public function updateStaffActive(Request $request, string $id): JsonResponse
    {
        $request->validate(['isActive' => ['required', 'boolean']]);
        $user = User::find($id);
        if (!$user) return response()->json(['message' => 'Staff not found.'], 404);

        $user->update(['is_active' => $request->isActive]);
        return response()->json([
            'message' => 'Staff status updated.',
            'data'    => [
                'id'          => (string) $user->id,
                'name'        => $user->name,
                'email'       => $user->email,
                'role'        => $user->role,
                'isActive'    => $user->is_active,
                'lastLoginAt' => $user->last_login_at?->toISOString(),
                'createdAt'   => $user->created_at->format('Y-m-d'),
            ],
        ]);
    }
}
