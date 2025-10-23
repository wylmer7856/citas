<?php

namespace App\Http\Controllers;

use App\Models\Medico;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MedicoController extends Controller
{
    public function index()
    {
        // Solo ADMIN (catálogo completo)
        if (Auth::user()->role !== 'ADMIN') {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        return response()->json(
            Medico::with('user:id,name,email')->orderBy('id','asc')->get()
        );
    }

    // NUEVO: visible para PACIENTE (selector de médicos)
    public function disponibles()
    {
        return response()->json(
            Medico::with('user:id,name,email')->select('id','user_id','especialidad')->orderBy('id','asc')->get()
        );
    }

    // Obtener horarios disponibles de un médico específico
    public function horariosDisponibles(Request $request, $id)
    {
        $medico = Medico::with(['horarios', 'user:id,name,email'])->findOrFail($id);
        
        $fecha = $request->get('fecha');
        if ($fecha) {
            // 🔧 CORREGIR: Parsear fecha sin problemas de zona horaria
            try {
                $fechaCarbon = \Carbon\Carbon::createFromFormat('Y-m-d', $fecha);
                $diaSemana = $this->obtenerDiaSemana($fechaCarbon);
                
                \Log::info("📅 Fecha recibida: {$fecha}, Día de semana: {$diaSemana}");
                
                $horariosDelDia = $medico->horarios()->where('dia_semana', $diaSemana)->get();
                
                // Obtener citas ya agendadas para esa fecha
                $citasAgendadas = \App\Models\Cita::where('medico_id', $id)
                    ->whereDate('fecha_hora', $fechaCarbon->format('Y-m-d'))
                    ->whereIn('estado', ['PENDIENTE', 'CONFIRMADA'])
                    ->pluck('fecha_hora')
                    ->map(function($fechaHora) {
                        return \Carbon\Carbon::parse($fechaHora)->format('H:i');
                    });
                
                // Generar horarios disponibles cada 30 minutos
                $horariosDisponibles = [];
                foreach ($horariosDelDia as $horario) {
                    $inicio = \Carbon\Carbon::parse($horario->hora_inicio);
                    $fin = \Carbon\Carbon::parse($horario->hora_fin);
                    
                    while ($inicio->lt($fin)) {
                        $horaStr = $inicio->format('H:i');
                        if (!$citasAgendadas->contains($horaStr)) {
                            $horariosDisponibles[] = [
                                'hora' => $horaStr,
                                'disponible' => true
                            ];
                        }
                        $inicio->addMinutes(30);
                    }
                }
                
                \Log::info("📅 Horarios disponibles encontrados: " . count($horariosDisponibles));
                
                return response()->json([
                    'medico' => $medico,
                    'fecha' => $fecha,
                    'fecha_formateada' => $fechaCarbon->format('d/m/Y'),
                    'dia_semana' => $diaSemana,
                    'horarios_disponibles' => $horariosDisponibles
                ]);
                
            } catch (\Exception $e) {
                \Log::error("Error procesando fecha: " . $e->getMessage());
                return response()->json([
                    'error' => 'Formato de fecha inválido',
                    'fecha_recibida' => $fecha
                ], 400);
            }
        }
        
        return response()->json([
            'medico' => $medico,
            'horarios' => $medico->horarios
        ]);
    }

    // Método auxiliar para obtener el día de la semana en español
    private function obtenerDiaSemana($fecha) {
        $diasMap = [
            'Monday' => 'LUNES',
            'Tuesday' => 'MARTES',
            'Wednesday' => 'MIERCOLES', 
            'Thursday' => 'JUEVES',
            'Friday' => 'VIERNES',
            'Saturday' => 'SABADO',
            'Sunday' => 'DOMINGO'
        ];
        
        return $diasMap[$fecha->format('l')] ?? null;
    }

    public function store(Request $request)
    {
        if (Auth::user()->role !== 'ADMIN') {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        $validated = $request->validate([
            'user_id'      => 'required|exists:users,id',
            'especialidad' => 'required|string|max:100',
        ]);

        $user = User::find($validated['user_id']);
        if ($user->role !== 'MEDICO') {
            return response()->json(['error' => 'El usuario no tiene rol MEDICO'], 422);
        }

        if (Medico::where('user_id', $validated['user_id'])->exists()) {
            return response()->json(['error' => 'El médico ya existe'], 409);
        }

        $medico = Medico::create($validated);
        return response()->json($medico, 201);
    }

    public function show($id)
    {
        $medico = Medico::with('user:id,name,email')->findOrFail($id);

        $user = Auth::user();
        if (!in_array($user->role, ['ADMIN','MEDICO']) && $user->id !== $medico->user_id) {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        return response()->json($medico);
    }

    public function update(Request $request, $id)
    {
        $medico = Medico::findOrFail($id);
        $user   = Auth::user();

        if (!in_array($user->role, ['ADMIN','MEDICO']) && $user->id !== $medico->user_id) {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        $validated = $request->validate([
            'especialidad' => 'sometimes|string|max:100',
        ]);

        $medico->update($validated);
        return response()->json($medico);
    }

    public function destroy($id)
    {
        if (Auth::user()->role !== 'ADMIN') {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        Medico::findOrFail($id)->delete();
        return response()->json(['message' => 'Médico eliminado']);
    }
}