<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Employee extends Model
{
    use HasUuids;

    protected $fillable = [
        'branch_id',
        'position_id',
        'supervisor_id',
        'employee_code',
        'nama',
        'email',
        'phone',
        'tanggal_lahir',
        'join_date',
        'is_active',
    ];

    protected $casts = [
        'tanggal_lahir' => 'datetime',
        'join_date' => 'datetime',
        'is_active' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    public function position()
    {
        return $this->belongsTo(Position::class);
    }

    public function supervisor()
    {
        return $this->belongsTo(Employee::class, 'supervisor_id');
    }

    public function subordinates()
    {
        return $this->hasMany(Employee::class, 'supervisor_id');
    }

    public function user()
    {
        return $this->hasOne(User::class);
    }

    public function monthlyPerformances()
    {
        return $this->hasMany(MonthlyPerformance::class);
    }

    public function audits()
    {
        return $this->hasMany(Audit::class);
    }
}
