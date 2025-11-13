<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CeoUnit extends Model
{
    use HasUuids;

    protected $fillable = [
        'pt_id',
        'name',
        'code',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function pt()
    {
        return $this->belongsTo(Pt::class);
    }

    public function branches()
    {
        return $this->hasMany(Branch::class);
    }
}
