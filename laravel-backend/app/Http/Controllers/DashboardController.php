<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Audit;
use App\Models\Branch;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats()
    {
        $totalEmployees = Employee::count();
        $totalAudits = Audit::count();
        $totalBranches = Branch::count();
        $successZoneCount = Audit::where('final_zone', 'LIKE', '%success%')->count();

        $recentAudits = Audit::with(['employee.position'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get()
            ->map(function($audit) {
                return [
                    'id' => $audit->id,
                    'employeeName' => $audit->employee?->nama,
                    'position' => $audit->employee?->position?->name,
                    'realityScore' => $audit->reality_score,
                    'finalZone' => $audit->final_zone,
                ];
            });

        return response()->json([
            'totalEmployees' => $totalEmployees,
            'totalAudits' => $totalAudits,
            'totalBranches' => $totalBranches,
            'successZoneCount' => $successZoneCount,
            'recentAudits' => $recentAudits,
        ]);
    }

    public function zoneDistribution()
    {
        $total = Audit::count();
        $successCount = Audit::where('final_zone', 'LIKE', '%success%')->count();
        $warningCount = Audit::where('final_zone', 'LIKE', '%warning%')->count();
        $dangerCount = Audit::where('final_zone', 'LIKE', '%danger%')->count();

        return response()->json([
            'total' => $total,
            'success' => $successCount,
            'warning' => $warningCount,
            'danger' => $dangerCount,
            'successPercentage' => $total > 0 ? round(($successCount / $total) * 100, 1) : 0,
            'warningPercentage' => $total > 0 ? round(($warningCount / $total) * 100, 1) : 0,
            'dangerPercentage' => $total > 0 ? round(($dangerCount / $total) * 100, 1) : 0,
        ]);
    }

    public function performanceTrend()
    {
        $audits = Audit::orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function($audit) {
                return [
                    'date' => $audit->created_at->format('Y-m-d'),
                    'score' => $audit->reality_score,
                ];
            })
            ->reverse()
            ->values();

        return response()->json($audits);
    }
}
