<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Audit extends Model
{
    use HasUuids;

    protected $fillable = [
        'employee_id',
        'reality_score',
        'performance_zone',
        'behavioral_zone',
        'final_zone',
        'pilar1', 'pilar2', 'pilar3', 'pilar4', 'pilar5', 'pilar6',
        'pilar7', 'pilar8', 'pilar9', 'pilar10', 'pilar11', 'pilar12',
        'pilar13', 'pilar14', 'pilar15', 'pilar16', 'pilar17', 'pilar18',
    ];

    protected $casts = [
        'reality_score' => 'decimal:2',
        'pilar1' => 'integer',
        'pilar2' => 'integer',
        'pilar3' => 'integer',
        'pilar4' => 'integer',
        'pilar5' => 'integer',
        'pilar6' => 'integer',
        'pilar7' => 'integer',
        'pilar8' => 'integer',
        'pilar9' => 'integer',
        'pilar10' => 'integer',
        'pilar11' => 'integer',
        'pilar12' => 'integer',
        'pilar13' => 'integer',
        'pilar14' => 'integer',
        'pilar15' => 'integer',
        'pilar16' => 'integer',
        'pilar17' => 'integer',
        'pilar18' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public function chatMessages()
    {
        return $this->hasMany(ChatMessage::class);
    }
}
