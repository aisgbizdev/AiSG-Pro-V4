<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function index()
    {
        $employees = Employee::with(['branch', 'position', 'supervisor'])
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($employees->map(function($emp) {
            return [
                'id' => $emp->id,
                'branchId' => $emp->branch_id,
                'positionId' => $emp->position_id,
                'supervisorId' => $emp->supervisor_id,
                'employeeCode' => $emp->employee_code,
                'nama' => $emp->nama,
                'email' => $emp->email,
                'phone' => $emp->phone,
                'tanggalLahir' => $emp->tanggal_lahir,
                'joinDate' => $emp->join_date,
                'isActive' => $emp->is_active,
                'createdAt' => $emp->created_at,
                'branchName' => $emp->branch?->name,
                'positionName' => $emp->position?->name,
                'supervisorName' => $emp->supervisor?->nama,
            ];
        }));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'branchId' => 'required|uuid',
            'positionId' => 'required|uuid',
            'supervisorId' => 'nullable|uuid',
            'employeeCode' => 'nullable|string|max:50',
            'nama' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'tanggalLahir' => 'nullable|date',
            'joinDate' => 'nullable|date',
            'isActive' => 'nullable|integer',
        ]);

        $employee = Employee::create([
            'branch_id' => $validated['branchId'],
            'position_id' => $validated['positionId'],
            'supervisor_id' => $validated['supervisorId'] ?? null,
            'employee_code' => $validated['employeeCode'] ?? null,
            'nama' => $validated['nama'],
            'email' => $validated['email'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'tanggal_lahir' => $validated['tanggalLahir'] ?? null,
            'join_date' => $validated['joinDate'] ?? now(),
            'is_active' => $validated['isActive'] ?? 1,
        ]);

        return response()->json($employee, 201);
    }

    public function update(Request $request, $id)
    {
        $employee = Employee::findOrFail($id);

        $validated = $request->validate([
            'branchId' => 'sometimes|uuid',
            'positionId' => 'sometimes|uuid',
            'supervisorId' => 'nullable|uuid',
            'nama' => 'sometimes|string|max:255',
            'email' => 'nullable|email|max:255',
            'phone' => 'nullable|string|max:20',
            'isActive' => 'sometimes|integer',
        ]);

        $updateData = [];
        if (isset($validated['branchId'])) $updateData['branch_id'] = $validated['branchId'];
        if (isset($validated['positionId'])) $updateData['position_id'] = $validated['positionId'];
        if (isset($validated['supervisorId'])) $updateData['supervisor_id'] = $validated['supervisorId'];
        if (isset($validated['nama'])) $updateData['nama'] = $validated['nama'];
        if (isset($validated['email'])) $updateData['email'] = $validated['email'];
        if (isset($validated['phone'])) $updateData['phone'] = $validated['phone'];
        if (isset($validated['isActive'])) $updateData['is_active'] = $validated['isActive'];

        $employee->update($updateData);

        return response()->json($employee);
    }

    public function destroy($id)
    {
        $employee = Employee::findOrFail($id);
        $employee->delete();
        
        return response()->json(['message' => 'Employee deleted successfully']);
    }
}
