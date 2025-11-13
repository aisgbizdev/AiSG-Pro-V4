<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Position;
use App\Models\MonthlyPerformance;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use PhpOffice\PhpSpreadsheet\IOFactory;

class UploadController extends Controller
{
    public function upload(Request $request)
    {
        $request->validate([
            'branchId' => 'required|uuid',
            'period' => 'required|regex:/^\d{4}-\d{2}$/',
            'file' => 'required|file|mimes:xlsx,xls,csv|max:10240',
        ]);

        $user = $request->user();

        // Check authorization
        if (!in_array($user->role, ['super_admin', 'brm'])) {
            return response()->json(['message' => 'Only Super Admin or BrM can upload Excel'], 403);
        }

        if ($user->role === 'brm' && $user->branch_id !== $request->branchId) {
            return response()->json(['message' => 'BrM can only upload for their own branch'], 403);
        }

        // Parse Excel file
        $file = $request->file('file');
        $spreadsheet = IOFactory::load($file->getPathname());
        $sheet = $spreadsheet->getActiveSheet();
        $rows = $sheet->toArray(null, true, true, true);

        // Remove header row
        array_shift($rows);

        if (empty($rows)) {
            return response()->json(['message' => 'Excel file is empty'], 400);
        }

        // Validation
        $validationErrors = [];
        $validPositions = ['BC', 'SBC', 'BsM', 'SBM', 'EM', 'SEM', 'VBM', 'SVBM', 'BrM', 'CBO', 'CEO'];

        foreach ($rows as $index => $row) {
            $rowNum = $index + 2;

            if (empty($row['A'])) {
                $validationErrors[] = ['row' => $rowNum, 'field' => 'employee_code', 'error' => 'Required'];
            }
            if (empty($row['B'])) {
                $validationErrors[] = ['row' => $rowNum, 'field' => 'nama', 'error' => 'Required'];
            }
            if (empty($row['C']) || !in_array($row['C'], $validPositions)) {
                $validationErrors[] = ['row' => $rowNum, 'field' => 'posisi', 'error' => 'Invalid position'];
            }
            if (empty($row['F'])) {
                $validationErrors[] = ['row' => $rowNum, 'field' => 'tgl_lahir', 'error' => 'Required'];
            }
            if (!is_numeric($row['G']) || $row['G'] < 0) {
                $validationErrors[] = ['row' => $rowNum, 'field' => 'margin', 'error' => 'Must be numeric >= 0'];
            }
            if (!is_numeric($row['H']) || $row['H'] < 0) {
                $validationErrors[] = ['row' => $rowNum, 'field' => 'na', 'error' => 'Must be integer >= 0'];
            }
        }

        // Check hierarchy references
        $employeeMap = collect($rows)->keyBy('A');

        foreach ($rows as $index => $row) {
            $rowNum = $index + 2;
            if (!empty($row['D']) && !$employeeMap->has($row['D'])) {
                $validationErrors[] = [
                    'row' => $rowNum,
                    'field' => 'atasan_code',
                    'error' => "Manager {$row['D']} not found in Excel",
                ];
            }
        }

        // Check circular references
        foreach ($rows as $index => $row) {
            $rowNum = $index + 2;
            if ($this->hasCircularReference($row['A'], $employeeMap)) {
                $validationErrors[] = [
                    'row' => $rowNum,
                    'error' => 'Circular reference detected in hierarchy',
                ];
            }
        }

        if (!empty($validationErrors)) {
            return response()->json([
                'status' => 'validation_failed',
                'totalRows' => count($rows),
                'validRows' => count($rows) - count($validationErrors),
                'errors' => $validationErrors,
            ], 400);
        }

        // Process upload
        $successCount = 0;
        $errorCount = 0;
        $errors = [];

        DB::beginTransaction();

        try {
            foreach ($rows as $index => $row) {
                try {
                    $position = Position::where('code', $row['C'])->first();

                    if (!$position) {
                        $errors[] = ['row' => $index + 2, 'error' => "Position {$row['C']} not found"];
                        $errorCount++;
                        continue;
                    }

                    $supervisorId = null;
                    if (!empty($row['D'])) {
                        $supervisor = Employee::where('employee_code', $row['D'])->first();
                        $supervisorId = $supervisor?->id;
                    }

                    $tanggalLahir = \PhpOffice\PhpSpreadsheet\Shared\Date::excelToDateTimeObject($row['F']);

                    // Upsert employee
                    $employee = Employee::updateOrCreate(
                        ['employee_code' => $row['A']],
                        [
                            'branch_id' => $request->branchId,
                            'position_id' => $position->id,
                            'supervisor_id' => $supervisorId,
                            'nama' => $row['B'],
                            'email' => $row['E'] ?? null,
                            'tanggal_lahir' => $tanggalLahir,
                            'is_active' => 1,
                        ]
                    );

                    // Create user if not exists
                    $existingUser = User::where('employee_id', $employee->id)->first();

                    if (!$existingUser) {
                        $passwordDate = $tanggalLahir->format('Ymd');
                        $hashedPassword = Hash::make($passwordDate);

                        User::create([
                            'username' => $row['A'],
                            'password' => $hashedPassword,
                            'role' => 'employee',
                            'employee_id' => $employee->id,
                            'branch_id' => $request->branchId,
                            'must_change_password' => 1,
                        ]);
                    }

                    // Upsert monthly performance
                    [$year, $month] = explode('-', $request->period);

                    MonthlyPerformance::updateOrCreate(
                        [
                            'employee_id' => $employee->id,
                            'year' => (int)$year,
                            'month' => (int)$month,
                        ],
                        [
                            'margin' => (string)$row['G'],
                            'na' => (string)$row['H'],
                        ]
                    );

                    $successCount++;
                } catch (\Exception $e) {
                    $errors[] = ['row' => $index + 2, 'error' => $e->getMessage()];
                    $errorCount++;
                }
            }

            DB::commit();

            return response()->json([
                'status' => $errorCount === 0 ? 'success' : 'partial',
                'totalRows' => count($rows),
                'successRows' => $successCount,
                'errorRows' => $errorCount,
                'errors' => $errors,
                'message' => "$successCount employees imported successfully",
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Upload failed: ' . $e->getMessage()], 500);
        }
    }

    private function hasCircularReference($empCode, $employeeMap, $visited = [])
    {
        if (in_array($empCode, $visited)) {
            return true;
        }

        $visited[] = $empCode;
        $emp = $employeeMap->get($empCode);

        if (!$emp || empty($emp['D'])) {
            return false;
        }

        return $this->hasCircularReference($emp['D'], $employeeMap, $visited);
    }
}
