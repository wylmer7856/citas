<?php

namespace App\Http\Controllers;

use App\Models\Cita;
use App\Services\NotificationService;
use App\Services\EmailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CitaController extends Controller
{
    protected $notificationService;
    protected $emailService;

    public function __construct(NotificationService $notificationService, EmailService $emailService)
    {
        $this->notificationService = $notificationService;
        $this->emailService = $emailService;
    }

    public function index()
    {
        $user = Auth::user();

        if ($user->role === 'ADMIN') {
            $citas = Cita::with(['medico.user:id,name,email', 'paciente.user:id,name,email'])->orderBy('id', 'desc')->get();
        } elseif ($user->role === 'MEDICO') {
            $citas = Cita::whereHas('medico', fn($q) => $q->where('user_id', $user->id))
                ->with(['paciente.user:id,name,email'])->orderBy('id', 'desc')->get();
        } else { // PACIENTE
            $citas = Cita::whereHas('paciente', fn($q) => $q->where('user_id', $user->id))
                ->with(['medico.user:id,name,email'])->orderBy('id', 'desc')->get();
        }

        return response()->json($citas);
    }

    public function store(Request $request)
{
    $user = Auth::user();

    if ($user->role !== 'PACIENTE') {
        return response()->json(['error' => 'Solo los pacientes pueden reservar citas'], 403);
    }

    if (!$user->paciente) {
        return response()->json(['error' => 'Perfil de paciente no encontrado'], 422);
    }

    $validated = $request->validate([
        'medico_id'  => 'required|exists:medicos,id',
        'fecha_hora' => 'required|date|after:now',
        'motivo'     => 'nullable|string|max:255',
    ]);

    // 🔧 CORREGIR: Manejar fecha correctamente
    $fechaHora = \Carbon\Carbon::parse($validated['fecha_hora']);
    
    \Log::info("📅 Cita creada - Fecha recibida: {$validated['fecha_hora']}, Parseada: {$fechaHora->format('Y-m-d H:i:s')}");

    // No domingos
    if ($fechaHora->isSunday()) {
        return response()->json(['error' => 'No se pueden agendar citas los domingos'], 422);
    }

    // No sábados (opcional, lo pediste explícitamente)
    if ($fechaHora->isSaturday()) {
        return response()->json(['error' => 'No se pueden agendar citas los sábados'], 422);
    }

    // QUITADO: validaciones de horarios configurados del médico (día/hora_inicio/hora_fin)

    // Evitar duplicado: misma fecha/hora con ese médico
    $citaExistente = Cita::where('medico_id', $validated['medico_id'])
        ->where('fecha_hora', $fechaHora)
        ->whereIn('estado', ['PENDIENTE', 'CONFIRMADA'])
        ->exists();

    if ($citaExistente) {
        return response()->json(['error' => 'Ya existe una cita en esa fecha y hora'], 422);
    }

    // Evitar duplicado: paciente ya tiene cita en esa fecha/hora
    $citaPacienteExistente = Cita::where('paciente_id', $user->paciente->id)
        ->where('fecha_hora', $fechaHora)
        ->whereIn('estado', ['PENDIENTE', 'CONFIRMADA'])
        ->exists();

    if ($citaPacienteExistente) {
        return response()->json(['error' => 'Ya tienes una cita agendada en esa fecha y hora'], 422);
    }

    $cita = Cita::create([
        'medico_id'   => $validated['medico_id'],
        'paciente_id' => $user->paciente->id,
        'fecha_hora'  => $fechaHora, // Usar el objeto Carbon parseado
        'estado'      => 'PENDIENTE',
        'motivo'      => $validated['motivo'] ?? null,
    ]);

    // Cargar relaciones para notificaciones
    $cita->load(['medico.user', 'paciente.user']);

    // Enviar notificación al médico
    try {
        $medico = $cita->medico->user;
        $paciente = $cita->paciente->user;
        
        // 🔧 CORREGIR: Usar el método correcto del NotificationService
        $this->notificationService->notifyCitaCreated($cita);

        // Email de confirmación al paciente usando el EmailService mejorado
        $this->emailService->notifyCitaCreated($cita);

    } catch (\Exception $e) {
        \Log::error('Error enviando notificaciones de cita: ' . $e->getMessage());
    }

    return response()->json([
        'message' => 'Cita agendada exitosamente',
        'cita'    => $cita->load(['medico.user:id,name,email', 'paciente.user:id,name,email']),
    ], 201);
}
    public function update(Request $request, $id)
    {
        $cita = Cita::findOrFail($id);
        $user = Auth::user();

        if ($user->role === 'MEDICO' && $cita->medico->user_id === $user->id) {
            if ($cita->estado !== 'PENDIENTE') {
                return response()->json(['error' => 'Solo se pueden confirmar o cancelar citas pendientes'], 422);
            }
            $validated = $request->validate(['estado' => 'required|in:CONFIRMADA,CANCELADA']);
            $cita->update($validated);
            
            // Enviar notificación al paciente
            try {
                $cita->load(['medico.user', 'paciente.user']);
                $medico = $cita->medico->user;
                $paciente = $cita->paciente->user;
                $fechaHora = \Carbon\Carbon::parse($cita->fecha_hora);
                
                if ($cita->estado === 'CONFIRMADA') {
                    // 🔧 CORREGIR: Usar el método correcto del NotificationService
                    $this->notificationService->notifyCitaAccepted($cita);

                    // Email de confirmación al paciente usando el EmailService mejorado
                    $this->emailService->notifyCitaAccepted($cita);

                } elseif ($cita->estado === 'CANCELADA') {
                    // 🔧 CORREGIR: Usar el método correcto del NotificationService
                    $this->notificationService->notifyCitaCancelled($cita);

                    // Email de cancelación al paciente usando el EmailService mejorado
                    $this->emailService->notifyCitaCancelled($cita);
                }

            } catch (\Exception $e) {
                \Log::error('Error enviando notificación de actualización de cita: ' . $e->getMessage());
            }
            
            return response()->json($cita->fresh());
        }

        if ($user->role === 'PACIENTE' && $cita->paciente->user_id === $user->id) {
            if ($cita->estado !== 'PENDIENTE') {
                return response()->json(['error' => 'Solo se pueden cancelar citas pendientes'], 422);
            }
            $cita->update(['estado' => 'CANCELADA']);
            
            // Enviar notificación al médico
            try {
                $cita->load(['medico.user', 'paciente.user']);
                $medico = $cita->medico->user;
                $paciente = $cita->paciente->user;
                $fechaHora = \Carbon\Carbon::parse($cita->fecha_hora);
                
                // Notificación push al médico
                $this->notificationService->sendPushToUser(
                    $medico,
                    'Cita Cancelada',
                    "El paciente {$paciente->name} ha cancelado su cita del " . $fechaHora->format('d/m/Y H:i'),
                    [
                        'tipo' => 'cita_cancelada',
                        'cita_id' => $cita->id,
                        'fecha_hora' => $cita->fecha_hora,
                        'paciente' => $paciente->name
                    ]
                );

                // Email al médico
                $this->emailService->sendAppointmentStatusUpdate(
                    $medico->email,
                    'CANCELADA',
                    [
                        'medico_nombre' => $medico->name,
                        'paciente_nombre' => $paciente->name,
                        'fecha' => $fechaHora->format('d/m/Y'),
                        'hora' => $fechaHora->format('H:i'),
                        'motivo' => $cita->motivo ?? 'No especificado'
                    ]
                );

            } catch (\Exception $e) {
                \Log::error('Error enviando notificación de cancelación: ' . $e->getMessage());
            }
            
            return response()->json($cita->fresh());
        }

        if ($user->role === 'ADMIN') {
            $validated = $request->validate([
                'estado' => 'required|in:PENDIENTE,CONFIRMADA,CANCELADA',
            ]);
            $cita->update($validated);
            return response()->json($cita->fresh());
        }

        return response()->json(['error' => 'No autorizado'], 403);
    }

    /**
     * 🗑️ Cancelar cita (solo pacientes)
     */
    public function cancelarCita($id)
    {
        $cita = Cita::findOrFail($id);
        $user = Auth::user();

        // Solo pacientes pueden cancelar sus propias citas
        if ($user->role !== 'PACIENTE' || $cita->paciente->user_id !== $user->id) {
            return response()->json(['error' => 'No autorizado para cancelar esta cita'], 403);
        }

        // Solo se pueden cancelar citas pendientes o confirmadas
        if (!in_array($cita->estado, ['PENDIENTE', 'CONFIRMADA'])) {
            return response()->json(['error' => 'Solo se pueden cancelar citas pendientes o confirmadas'], 422);
        }

        // Actualizar estado a CANCELADA
        $cita->update(['estado' => 'CANCELADA']);

        // Enviar notificación al médico
        try {
            $cita->load(['medico.user', 'paciente.user']);
            $medico = $cita->medico->user;
            $paciente = $cita->paciente->user;
            $fechaHora = \Carbon\Carbon::parse($cita->fecha_hora);
            
            // 🔧 CORREGIR: Usar el método correcto del NotificationService
            $this->notificationService->notifyCitaCancelledByPatient($cita);

            // Email de cancelación al médico usando el EmailService mejorado
            $this->emailService->notifyCitaCancelledByPatient($cita);

        } catch (\Exception $e) {
            \Log::error('Error enviando notificación de cancelación por paciente: ' . $e->getMessage());
        }

        return response()->json([
            'message' => 'Cita cancelada exitosamente',
            'cita' => $cita->fresh()
        ]);
    }

    public function destroy($id)
    {
        $cita = Cita::findOrFail($id);
        $user = Auth::user();

        if ($user->role === 'ADMIN' || ($user->role === 'PACIENTE' && $cita->paciente->user_id === $user->id)) {
            $cita->delete();
            return response()->json(['message' => 'Cita eliminada']);
        }

        return response()->json(['error' => 'No autorizado'], 403);
    }

    // Método auxiliar para obtener el día de la semana en español
    private function obtenerDiaSemana($fecha)
    {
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
}