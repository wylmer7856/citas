<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Medico extends Model {
    use HasFactory;

    protected $fillable = ['user_id', 'especialidad'];

    public function user() {
        return $this->belongsTo(User::class);
    }

    public function horarios() {
        return $this->hasMany(Horario::class);
    }

    public function citas() {
        return $this->hasMany(Cita::class);
    }
    
}
