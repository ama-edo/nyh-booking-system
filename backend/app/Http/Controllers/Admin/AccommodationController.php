<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Accommodation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AccommodationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Accommodation::with('units');

        if ($request->has('search') && $request->search) {
            $s = '%' . $request->search . '%';
            $query->where(fn($q) => $q->where('name', 'ilike', $s)->orWhere('location', 'ilike', $s));
        }

        if ($request->has('type') && $request->type) {
            $query->where('type', $request->type);
        }

        if ($request->has('status') && $request->status) {
            $query->where('status', $request->status);
        }

        $items = $query->orderBy('created_at', 'desc')->get()->map(function ($acc) {
            $units = $acc->units;
            $activeUnits = $units->where('status', 'active');
            $minPrice = $units->isNotEmpty() ? (int) $units->min('price_per_night') : $acc->starting_price;

            return [
                'id'            => $acc->id,
                'name'          => $acc->name,
                'description'   => $acc->description,
                'type'          => $acc->type,
                'location'      => $acc->location,
                'address'       => $acc->address,
                'status'        => $acc->status,
                'images'        => $acc->images ?? [],
                'amenities'     => $acc->amenities ?? [],
                'startingPrice' => $minPrice,
                'totalUnits'    => $units->count(),
                'activeUnits'   => $activeUnits->count(),
                'totalCapacity' => $units->sum('capacity'),
                'units'         => $units->map(fn($u) => [
                    'id'            => $u->id,
                    'name'          => $u->name,
                    'capacity'      => $u->capacity,
                    'pricePerNight' => $u->price_per_night,
                    'status'        => $u->status,
                ]),
            ];
        });

        return response()->json(['data' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'          => ['required', 'string', 'max:255'],
            'type'          => ['required', 'string', 'in:private_room,villa,dormitory'],
            'location'      => ['required', 'string', 'max:255'],
            'address'       => ['nullable', 'string'],
            'description'   => ['nullable', 'string'],
            'status'        => ['nullable', 'string', 'in:active,inactive,maintenance'],
            'images'        => ['nullable', 'array'],
            'amenities'     => ['nullable', 'array'],
            'startingPrice' => ['nullable', 'integer', 'min:0'],
        ]);

        $acc = Accommodation::create([
            'id'             => 'acc-' . Str::slug($validated['name']) . '-' . rand(100, 999),
            'name'           => $validated['name'],
            'type'           => $validated['type'],
            'location'       => $validated['location'],
            'address'        => $validated['address'] ?? null,
            'description'    => $validated['description'] ?? null,
            'status'         => $validated['status'] ?? 'active',
            'images'         => $validated['images'] ?? [],
            'amenities'      => $validated['amenities'] ?? [],
            'starting_price' => $validated['startingPrice'] ?? 0,
        ]);

        return response()->json(['data' => $acc, 'message' => 'Accommodation created successfully.'], 201);
    }

    public function show(string $id): JsonResponse
    {
        $acc = Accommodation::with('units')->find($id);
        if (!$acc) {
            return response()->json(['message' => 'Accommodation not found.'], 404);
        }
        return response()->json(['data' => $acc]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $acc = Accommodation::find($id);
        if (!$acc) {
            return response()->json(['message' => 'Accommodation not found.'], 404);
        }

        $validated = $request->validate([
            'name'          => ['sometimes', 'string', 'max:255'],
            'type'          => ['sometimes', 'string', 'in:private_room,villa,dormitory'],
            'location'      => ['sometimes', 'string', 'max:255'],
            'address'       => ['nullable', 'string'],
            'description'   => ['nullable', 'string'],
            'status'        => ['sometimes', 'string', 'in:active,inactive,maintenance'],
            'images'        => ['nullable', 'array'],
            'amenities'     => ['nullable', 'array'],
            'startingPrice' => ['nullable', 'integer', 'min:0'],
        ]);

        if (isset($validated['startingPrice'])) {
            $validated['starting_price'] = $validated['startingPrice'];
            unset($validated['startingPrice']);
        }

        $acc->update($validated);
        $acc->load('units');

        $units = $acc->units;
        $activeUnits = $units->where('status', 'active');
        $minPrice = $units->isNotEmpty() ? (int) $units->min('price_per_night') : $acc->starting_price;

        $formatted = [
            'id'            => $acc->id,
            'name'          => $acc->name,
            'description'   => $acc->description,
            'type'          => $acc->type,
            'location'      => $acc->location,
            'address'       => $acc->address,
            'status'        => $acc->status,
            'images'        => $acc->images ?? [],
            'amenities'     => $acc->amenities ?? [],
            'startingPrice' => $minPrice,
            'totalUnits'    => $units->count(),
            'activeUnits'   => $activeUnits->count(),
            'totalCapacity' => $units->sum('capacity'),
            'units'         => $units->map(fn($u) => [
                'id'            => $u->id,
                'name'          => $u->name,
                'capacity'      => $u->capacity,
                'pricePerNight' => $u->price_per_night,
                'status'        => $u->status,
            ]),
        ];

        return response()->json(['data' => $formatted, 'message' => 'Accommodation updated successfully.']);
    }

    public function destroy(string $id): JsonResponse
    {
        $acc = Accommodation::find($id);
        if (!$acc) {
            return response()->json(['message' => 'Accommodation not found.'], 404);
        }

        $acc->delete();
        return response()->json(['message' => 'Accommodation deleted successfully.']);
    }
}
