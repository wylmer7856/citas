<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Cita extends Model {
    use HasFactory;

    protected $fillable = ['medico_id', 'paciente_id', 'fecha_hora', 'estado', 'motivo'];

    protected $casts = [
        'fecha_hora' => 'datetime',
    ];

    public function medico() {
        return $this->belongsTo(Medico::class);
    }

    public function paciente() {
        return $this->belongsTo(Paciente::class);
    }

    // Métodos de conveniencia para estados
    public function isPendiente(): bool {
        return $this->estado === 'PENDIENTE';
    }

    public function isConfirmada(): bool {
        return $this->estado === 'CONFIRMADA';
    }

    public function isCancelada(): bool {
        return $this->estado === 'CANCELADA';
    }

    // Método para verificar si la cita es futura
    public function isFutura(): bool {
        return $this->fecha_hora->isFuture();
    }

    // Método para verificar si la cita es del día actual
    public function isHoy(): bool {
        return $this->fecha_hora->isToday();
    }

    // Scope para citas futuras
    public function scopeFuturas($query) {
        return $query->where('fecha_hora', '>', now());
    }

    // Scope para citas por estado
    public function scopePorEstado($query, $estado) {
        return $query->where('estado', $estado);
    }

    // Scope para citas de un médico específico
    public function scopeDelMedico($query, $medicoId) {
        return $query->where('medico_id', $medicoId);
    }

    // Scope para citas de un paciente específico
    public function scopeDelPaciente($query, $pacienteId) {
        return $query->where('paciente_id', $pacienteId);
    }
}
