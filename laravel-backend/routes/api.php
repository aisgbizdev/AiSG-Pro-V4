<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\UploadController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/auth/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    
    // Upload
    Route::post('/upload', [UploadController::class, 'upload']);
    
    // Dashboard
    Route::get('/dashboard/stats', [\App\Http\Controllers\DashboardController::class, 'stats']);
    Route::get('/dashboard/zone-distribution', [\App\Http\Controllers\DashboardController::class, 'zoneDistribution']);
    Route::get('/dashboard/performance-trend', [\App\Http\Controllers\DashboardController::class, 'performanceTrend']);
    
    // Branches
    Route::get('/branches', [\App\Http\Controllers\BranchController::class, 'index']);
    Route::post('/branches', [\App\Http\Controllers\BranchController::class, 'store']);
    Route::delete('/branches/{id}', [\App\Http\Controllers\BranchController::class, 'destroy']);
    
    // Employees
    Route::get('/employees', [\App\Http\Controllers\EmployeeController::class, 'index']);
    Route::post('/employees', [\App\Http\Controllers\EmployeeController::class, 'store']);
    Route::patch('/employees/{id}', [\App\Http\Controllers\EmployeeController::class, 'update']);
    Route::delete('/employees/{id}', [\App\Http\Controllers\EmployeeController::class, 'destroy']);
    
    // Positions
    Route::get('/positions', function() {
        return response()->json(\App\Models\Position::orderBy('level')->get());
    });
    
    // PTs & CEO Units
    Route::get('/pts', function() {
        return response()->json(\App\Models\Pt::orderBy('created_at')->get());
    });
    Route::get('/ceo-units', function() {
        $units = \App\Models\CeoUnit::with('pt')->orderBy('created_at')->get();
        return response()->json($units->map(fn($u) => [
            'id' => $u->id,
            'ptId' => $u->pt_id,
            'name' => $u->name,
            'code' => $u->code,
            'createdAt' => $u->created_at,
            'ptName' => $u->pt?->name,
        ]));
    });
});
