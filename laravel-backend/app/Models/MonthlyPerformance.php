<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MonthlyPerformance extends Model
{
    use HasUuids;

    protected $fillable = [
        'employee_id',
        'year',
        'month',
        'margin',
        'na',
    ];

    protected $casts = [
        'year' => 'integer',
        'month' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }
}
