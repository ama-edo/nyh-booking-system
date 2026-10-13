<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * AdminAuthController
 *
 * Handles authentication for admin and staff users via Sanctum API tokens.
 * Replaces the mock AdminAuthContext used in Phase 3.
 *
 * Endpoints:
 *   POST  /api/admin/login   → Issue token
 *   POST  /api/admin/logout  → Revoke token
 *   GET   /api/admin/me      → Return current user
 */
class AdminAuthController extends Controller
{
    /**
     * Authenticate an admin/staff user and return an API token.
     *
     * POST /api/admin/login
     * Body: { email, password }
     */
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $request->email)->first();

        $passwordValid = false;
        if ($user) {
            $isHashed = str_starts_with($user->password, '$2y$') ||
                        str_starts_with($user->password, '$2a$') ||
                        str_starts_with($user->password, '$argon2');

            if ($isHashed) {
                $passwordValid = Hash::check($request->password, $user->password);
            } elseif (hash_equals($user->password, $request->password)) {
                $passwordValid = true;
                // Automatically re-hash into Bcrypt
                $user->update(['password' => Hash::make($request->password)]);
            }
        }

        if (! $user || ! $passwordValid) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'Your account has been disabled. Please contact an administrator.',
            ], 403);
        }

        // Update last login timestamp
        $user->update(['last_login_at' => now()]);

        // Revoke all previous tokens (single session per user)
        $user->tokens()->delete();

        // Issue new token scoped to role
        $token = $user->createToken(
            name: 'admin-session',
            abilities: [$user->role], // e.g. ['admin'] or ['staff']
        );

        return response()->json([
            'data' => [
                'token' => $token->plainTextToken,
                'user'  => [
                    'id'        => $user->id,
                    'name'      => $user->name,
                    'email'     => $user->email,
                    'role'      => $user->role,
                    'avatarUrl' => $user->avatar_url,
                ],
            ],
            'message' => 'Login successful.',
        ]);
    }

    /**
     * Revoke the current API token (logout).
     *
     * POST /api/admin/logout
     * Requires: Authorization: Bearer {token}
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }

    /**
     * Return the currently authenticated admin user.
     *
     * GET /api/admin/me
     * Requires: Authorization: Bearer {token}
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'data' => [
                'id'        => $user->id,
                'name'      => $user->name,
                'email'     => $user->email,
                'role'      => $user->role,
                'avatarUrl' => $user->avatar_url,
            ],
        ]);
    }
}
