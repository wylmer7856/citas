<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable {
    use HasApiTokens, HasFactory;

    protected $fillable = [
        'name', 'email', 'password', 'role', 'device_token', 'notification_settings',
        'password_recovery_code', 'password_recovery_expires_at'
    ];

    protected $hidden = [
        'password', 'remember_token', 'password_recovery_code'
    ];

    protected $casts = [
        'notification_settings' => 'array',
        'password_recovery_expires_at' => 'datetime',
    ];

    public function medico() {
        return $this->hasOne(Medico::class);
    }

    public function paciente() {
        return $this->hasOne(Paciente::class);
    }

    // Métodos de conveniencia para verificar roles
    public function isAdmin(): bool {
        return $this->role === 'ADMIN';
    }

    public function isMedico(): bool {
        return $this->role === 'MEDICO';
    }

    public function isPaciente(): bool {
        return $this->role === 'PACIENTE';
    }

    // Método para obtener el perfil específico según el rol
    public function getProfile() {
        return match($this->role) {
            'MEDICO' => $this->medico,
            'PACIENTE' => $this->paciente,
            default => null
        };
    }
}
