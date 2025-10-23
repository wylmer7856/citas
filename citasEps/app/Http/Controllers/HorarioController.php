<?php

namespace App\Http\Controllers;

use App\Models\Horario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class HorarioController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if ($user->role === 'ADMIN') {
            $horarios = Horario::with('medico.user:id,name,email')->get();
        } elseif ($user->role === 'MEDICO') {
            $horarios = Horario::whereHas('medico', fn($q) => $q->where('user_id', $user->id))
                               ->with('medico.user:id,name,email')->get();
        } else { // PACIENTE
            $horarios = Horario::with('medico.user:id,name,email')->get();
        }

        return response()->json($horarios);
    }

    public function store(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'dia_semana'  => 'required|in:LUNES,MARTES,MIERCOLES,JUEVES,VIERNES,SABADO',
            'hora_inicio' => 'required|date_format:H:i',
            'hora_fin'    => 'required|date_format:H:i|after:hora_inicio',
        ]);

        if ($user->role === 'MEDICO') {
            $horario = Horario::create([
                'medico_id' => $user->medico->id,
                ...$validated,
            ]);
            return response()->json($horario, 201);
        }

        if ($user->role === 'ADMIN') {
            $request->validate(['medico_id' => 'required|exists:medicos,id']);
            $horario = Horario::create([
                'medico_id' => $request->medico_id,
                ...$validated,
            ]);
            return response()->json($horario, 201);
        }

        return response()->json(['error' => 'No autorizado'], 403);
    }

    public function destroy($id)
    {
        $horario = Horario::findOrFail($id);
        $user    = Auth::user();

        if ($user->role === 'ADMIN' || ($user->role === 'MEDICO' && $horario->medico->user_id === $user->id)) {
            $horario->delete();
            return response()->json(['message' => 'Horario eliminado']);
        }

        return response()->json(['error' => 'No autorizado'], 403);
    }

    /**
     * Obtener horarios disponibles para un médico específico
     */
    public function horariosDisponibles(Request $request, $medicoId)
    {
        $fecha = $request->get('fecha', now()->format('Y-m-d'));
        $diaSemana = $this->obtenerDiaSemana($fecha);

        // Obtener horarios del médico para ese día
        $horarios = Horario::where('medico_id', $medicoId)
                          ->where('dia_semana', $diaSemana)
                          ->get();

        // Obtener citas ya agendadas para esa fecha
        $citasAgendadas = \App\Models\Cita::where('medico_id', $medicoId)
                                         ->whereDate('fecha_hora', $fecha)
                                         ->where('estado', '!=', 'CANCELADA')
                                         ->get()
                                         ->pluck('fecha_hora')
                                         ->map(function($fechaHora) {
                                             return \Carbon\Carbon::parse($fechaHora)->format('H:i');
                                         });

        // Generar slots de tiempo disponibles
        $slotsDisponibles = [];
        
        foreach ($horarios as $horario) {
            $inicio = \Carbon\Carbon::parse($horario->hora_inicio);
            $fin = \Carbon\Carbon::parse($horario->hora_fin);
            
            // Generar slots de 30 minutos
            while ($inicio->lt($fin)) {
                $slotHora = $inicio->format('H:i');
                
                if (!$citasAgendadas->contains($slotHora)) {
                    $slotsDisponibles[] = [
                        'hora' => $slotHora,
                        'fecha' => $fecha,
                        'medico_id' => $medicoId,
                        'disponible' => true
                    ];
                }
                
                $inicio->addMinutes(30);
            }
        }

        return response()->json([
            'fecha' => $fecha,
            'dia_semana' => $diaSemana,
            'medico_id' => $medicoId,
            'horarios_disponibles' => $slotsDisponibles
        ]);
    }

    /**
     * Convertir fecha a día de la semana
     */
    private function obtenerDiaSemana($fecha)
    {
        $dias = [
            1 => 'LUNES',
            2 => 'MARTES', 
            3 => 'MIERCOLES',
            4 => 'JUEVES',
            5 => 'VIERNES',
            6 => 'SABADO',
            0 => 'DOMINGO'
        ];
        
        $numeroDia = \Carbon\Carbon::parse($fecha)->dayOfWeek;
        return $dias[$numeroDia] ?? 'LUNES';
    }
}