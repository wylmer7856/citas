<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Horario extends Model {
    use HasFactory;

    protected $fillable = ['medico_id', 'dia_semana', 'hora_inicio', 'hora_fin'];

    protected $casts = [
        'hora_inicio' => 'datetime:H:i',
        'hora_fin' => 'datetime:H:i',
    ];

    public function medico() {
        return $this->belongsTo(Medico::class);
    }

    // Método para verificar si un horario está disponible en una fecha específica
    public function estaDisponibleEn($fechaHora) {
        $fecha = Carbon::parse($fechaHora);
        $diaSemana = strtoupper($fecha->locale('es')->dayName);
        
        // Mapear días en español a inglés
        $diasMap = [
            'MONDAY' => 'LUNES',
            'TUESDAY' => 'MARTES', 
            'WEDNESDAY' => 'MIERCOLES',
            'THURSDAY' => 'JUEVES',
            'FRIDAY' => 'VIERNES',
            'SATURDAY' => 'SABADO',
            'SUNDAY' => 'DOMINGO'
        ];
        
        $diaSemanaEsp = $diasMap[$fecha->format('l')] ?? null;
        
        if ($this->dia_semana !== $diaSemanaEsp) {
            return false;
        }

        $horaCita = $fecha->format('H:i');
        return $horaCita >= $this->hora_inicio && $horaCita <= $this->hora_fin;
    }

    // Scope para horarios de un médico específico
    public function scopeDelMedico($query, $medicoId) {
        return $query->where('medico_id', $medicoId);
    }

    // Scope para un día específico
    public function scopeDelDia($query, $diaSemana) {
        return $query->where('dia_semana', strtoupper($diaSemana));
    }
}
