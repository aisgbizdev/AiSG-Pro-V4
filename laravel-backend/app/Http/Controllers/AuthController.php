<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = User::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'username' => ['The provided credentials are incorrect.'],
            ]);
        }

        // Create token for API authentication
        $token = $user->createToken('auth-token')->plainTextToken;

        // Load relationships
        $user->load('employee', 'branch');

        return response()->json([
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'role' => $user->role,
                'employeeId' => $user->employee_id,
                'branchId' => $user->branch_id,
                'mustChangePassword' => $user->must_change_password,
            ],
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out successfully']);
    }

    public function me(Request $request)
    {
        $user = $request->user();
        $user->load('employee', 'branch');

        return response()->json([
            'id' => $user->id,
            'username' => $user->username,
            'role' => $user->role,
            'employeeId' => $user->employee_id,
            'branchId' => $user->branch_id,
            'mustChangePassword' => $user->must_change_password,
        ]);
    }
}
