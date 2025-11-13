<?php

namespace App\Http\Controllers;

use App\Models\Branch;
use Illuminate\Http\Request;

class BranchController extends Controller
{
    public function index()
    {
        $branches = Branch::with('ceoUnit')->orderBy('created_at', 'asc')->get();
        
        return response()->json($branches->map(function($branch) {
            return [
                'id' => $branch->id,
                'ceoUnitId' => $branch->ceo_unit_id,
                'name' => $branch->name,
                'code' => $branch->code,
                'city' => $branch->city,
                'createdAt' => $branch->created_at,
                'ceoUnitName' => $branch->ceoUnit?->name,
            ];
        }));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'ceoUnitId' => 'required|uuid',
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50',
            'city' => 'nullable|string|max:255',
        ]);

        $branch = Branch::create([
            'ceo_unit_id' => $validated['ceoUnitId'],
            'name' => $validated['name'],
            'code' => $validated['code'],
            'city' => $validated['city'] ?? null,
        ]);

        return response()->json($branch, 201);
    }

    public function destroy($id)
    {
        $branch = Branch::findOrFail($id);
        $branch->delete();
        
        return response()->json(['message' => 'Branch deleted successfully']);
    }
}
