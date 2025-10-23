<?php

namespace App\Services;

use App\Models\User;
use App\Models\Cita;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Config;

class NotificationService
{
    /**
     * 🎉 Notificar bienvenida al usuario (estilo WhatsApp)
     */
    public function notifyWelcome(User $user): void
    {
        try {
            $roleText = match($user->role) {
                'MEDICO' => 'Médico',
                'PACIENTE' => 'Paciente',
                'ADMIN' => 'Administrador',
                default => 'Usuario'
            };

            $title = '🎉 ¡Bienvenido a SaludPlus EPS!';
            $body = "👋 ¡Hola {$user->name}!\n\n" .
                   "✅ Tu cuenta de {$roleText} ha sido creada exitosamente\n" .
                   "🏥 Ahora puedes acceder a todos nuestros servicios\n\n" .
                   "📱 Funcionalidades disponibles:\n" .
                   "• Gestión de citas médicas\n" .
                   "• Notificaciones inteligentes\n" .
                   "• Historial médico completo\n\n" .
                   "👆 Toca para comenzar";

            $this->sendPushNotification(
                'welcome',
                $title,
                $body,
                [
                    'user_id' => $user->id,
                    'user_role' => $user->role,
                    'welcome_date' => now()->toISOString()
                ],
                $user->id
            );

        } catch (\Exception $e) {
            Log::error("Error notificando bienvenida: " . $e->getMessage());
        }
    }

    /**
     * 🔔 Enviar notificación push con estilo WhatsApp
     */
    public function sendPushNotification(
        string $type,
        string $title,
        string $body,
        array $data = [],
        int $targetUserId,
        ?string $deviceToken = null
    ): array {
        try {
            $user = User::find($targetUserId);
            
            if (!$user) {
                throw new \Exception('Usuario no encontrado');
            }

            // Verificar si el usuario tiene notificaciones activadas
            $settings = $user->notification_settings ?? [];
            if (!($settings['push_notifications'] ?? true)) {
                Log::info("Notificaciones push desactivadas para usuario {$targetUserId}");
                return ['sent' => false, 'reason' => 'notifications_disabled'];
            }

            // Obtener token del dispositivo si no se proporciona
            if (!$deviceToken) {
                $deviceToken = $user->device_token;
            }

            if (!$deviceToken) {
                Log::warning("No hay token de dispositivo para usuario {$targetUserId}");
                return ['sent' => false, 'reason' => 'no_device_token'];
            }

            // Preparar payload para Expo con estilo WhatsApp
            $payload = [
                'to' => $deviceToken,
                'title' => $title,
                'body' => $body,
                'data' => array_merge($data, [
                    'type' => $type,
                    'user_id' => $targetUserId,
                    'timestamp' => now()->toISOString()
                ]),
                'sound' => 'default',
                'badge' => 1,
                'priority' => 'high',
                // Configuración estilo WhatsApp
                'channelId' => 'citas_medicas',
                'channelName' => 'Citas Médicas',
                'channelDescription' => 'Notificaciones del sistema de citas médicas',
                'importance' => 'high',
                'visibility' => 'public',
                'lights' => true,
                'vibrate' => true,
                'color' => '#25D366', // Color verde WhatsApp
                'icon' => 'ic_notification',
                'largeIcon' => 'ic_launcher',
                'actions' => [
                    [
                        'action' => 'view',
                        'title' => 'Ver Cita',
                        'icon' => 'ic_view'
                    ],
                    [
                        'action' => 'dismiss',
                        'title' => 'Descartar',
                        'icon' => 'ic_dismiss'
                    ]
                ]
            ];

            // Enviar a Expo Push API
            $response = Http::timeout(30)->post('https://exp.host/--/api/v2/push/send', $payload);

            if ($response->successful()) {
                $responseData = $response->json();
                Log::info("Notificación push enviada exitosamente", [
                    'user_id' => $targetUserId,
                    'type' => $type,
                    'response' => $responseData
                ]);

                return [
                    'sent' => true,
                    'response' => $responseData,
                    'user_id' => $targetUserId
                ];
            } else {
                Log::error("Error enviando notificación push", [
                    'user_id' => $targetUserId,
                    'status' => $response->status(),
                    'response' => $response->body()
                ]);

                return [
                    'sent' => false,
                    'reason' => 'api_error',
                    'status' => $response->status(),
                    'response' => $response->body()
                ];
            }

        } catch (\Exception $e) {
            Log::error("Excepción enviando notificación push: " . $e->getMessage(), [
                'user_id' => $targetUserId,
                'type' => $type,
                'error' => $e->getMessage()
            ]);

            return [
                'sent' => false,
                'reason' => 'exception',
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * 📅 Notificar cita creada
     */
    public function notifyCitaCreated(Cita $cita): void
    {
        try {
            $medico = $cita->medico;
            $paciente = $cita->paciente;

            if (!$medico || !$paciente) {
                Log::warning("Cita {$cita->id} sin médico o paciente asociado");
                return;
            }

            $title = '📅 Nueva Cita Solicitada';
            $body = "💬 {$paciente->user->name} ha solicitado una cita para el " . 
                   $cita->fecha_hora->format('d/m/Y H:i') . "\n\n" .
                   "📋 Motivo: " . ($cita->motivo ?? 'Consulta general') . "\n" .
                   "⏰ Estado: PENDIENTE\n" .
                   "👆 Toca para confirmar o cancelar";

            $this->sendPushNotification(
                'cita_created',
                $title,
                $body,
                [
                    'cita_id' => $cita->id,
                    'medico_id' => $medico->id,
                    'paciente_id' => $paciente->id,
                    'fecha_hora' => $cita->fecha_hora->toISOString(),
                    'motivo' => $cita->motivo
                ],
                $medico->user_id
            );

        } catch (\Exception $e) {
            Log::error("Error notificando cita creada: " . $e->getMessage());
        }
    }

    /**
     * ✅ Notificar cita aceptada
     */
    public function notifyCitaAccepted(Cita $cita): void
    {
        try {
            $medico = $cita->medico;
            $paciente = $cita->paciente;

            if (!$medico || !$paciente) {
                Log::warning("Cita {$cita->id} sin médico o paciente asociado");
                return;
            }

            $title = '✅ Cita Confirmada';
            $body = "🎉 ¡Excelente noticia!\n\n" .
                   "Tu cita con Dr. {$medico->user->name} ha sido confirmada\n" .
                   "📅 Fecha: " . $cita->fecha_hora->format('d/m/Y H:i') . "\n" .
                   "📋 Motivo: " . ($cita->motivo ?? 'Consulta general') . "\n\n" .
                   "⏰ Te enviaremos un recordatorio 24h antes\n" .
                   "👆 Toca para ver detalles";

            $this->sendPushNotification(
                'cita_accepted',
                $title,
                $body,
                [
                    'cita_id' => $cita->id,
                    'medico_id' => $medico->id,
                    'paciente_id' => $paciente->id,
                    'fecha_hora' => $cita->fecha_hora->toISOString(),
                    'motivo' => $cita->motivo
                ],
                $paciente->user_id
            );

        } catch (\Exception $e) {
            Log::error("Error notificando cita aceptada: " . $e->getMessage());
        }
    }

    /**
     * ❌ Notificar cita rechazada
     */
    public function notifyCitaRejected(Cita $cita): void
    {
        try {
            $medico = $cita->medico;
            $paciente = $cita->paciente;

            if (!$medico || !$paciente) {
                Log::warning("Cita {$cita->id} sin médico o paciente asociado");
                return;
            }

            $title = '❌ Cita Rechazada';
            $body = "Tu cita con {$medico->user->name} ha sido rechazada";

            $this->sendPushNotification(
                'cita_rejected',
                $title,
                $body,
                [
                    'cita_id' => $cita->id,
                    'medico_id' => $medico->id,
                    'paciente_id' => $paciente->id,
                    'fecha_hora' => $cita->fecha_hora->toISOString(),
                    'motivo_rechazo' => $cita->motivo_rechazo ?? 'No especificado'
                ],
                $paciente->user_id
            );

        } catch (\Exception $e) {
            Log::error("Error notificando cita rechazada: " . $e->getMessage());
        }
    }

    /**
     * 🔄 Notificar cita modificada
     */
    public function notifyCitaModified(Cita $cita): void
    {
        try {
            $medico = $cita->medico;
            $paciente = $cita->paciente;

            if (!$medico || !$paciente) {
                Log::warning("Cita {$cita->id} sin médico o paciente asociado");
                return;
            }

            $title = '🔄 Cita Modificada';
            $body = "Tu cita con {$medico->user->name} ha sido modificada para el " . 
                   $cita->fecha_hora->format('d/m/Y H:i');

            $this->sendPushNotification(
                'cita_modified',
                $title,
                $body,
                [
                    'cita_id' => $cita->id,
                    'medico_id' => $medico->id,
                    'paciente_id' => $paciente->id,
                    'fecha_hora' => $cita->fecha_hora->toISOString(),
                    'motivo' => $cita->motivo
                ],
                $paciente->user_id
            );

        } catch (\Exception $e) {
            Log::error("Error notificando cita modificada: " . $e->getMessage());
        }
    }

    /**
     * 🗑️ Notificar cita cancelada
     */
    public function notifyCitaCancelled(Cita $cita): void
    {
        try {
            $medico = $cita->medico;
            $paciente = $cita->paciente;

            if (!$medico || !$paciente) {
                Log::warning("Cita {$cita->id} sin médico o paciente asociado");
                return;
            }

            $title = '🗑️ Cita Cancelada';
            $body = "Tu cita con {$medico->user->name} ha sido cancelada";

            $this->sendPushNotification(
                'cita_cancelled',
                $title,
                $body,
                [
                    'cita_id' => $cita->id,
                    'medico_id' => $medico->id,
                    'paciente_id' => $paciente->id,
                    'fecha_hora' => $cita->fecha_hora->toISOString(),
                    'motivo_cancelacion' => $cita->motivo_cancelacion ?? 'No especificado'
                ],
                $paciente->user_id
            );

        } catch (\Exception $e) {
            Log::error("Error notificando cita cancelada: " . $e->getMessage());
        }
    }

    /**
     * ⏰ Programar recordatorio de cita
     */
    public function scheduleCitaReminder(Cita $cita): void
    {
        try {
            $medico = $cita->medico;
            $paciente = $cita->paciente;

            if (!$medico || !$paciente) {
                Log::warning("Cita {$cita->id} sin médico o paciente asociado");
                return;
            }

            // Calcular fecha del recordatorio (24 horas antes)
            $fechaRecordatorio = $cita->fecha_hora->subDay();

            // Solo programar si la fecha es futura
            if ($fechaRecordatorio > now()) {
                $title = '⏰ Recordatorio de Cita';
                $body = "Tienes una cita mañana con {$medico->user->name} a las " . 
                       $cita->fecha_hora->format('H:i');

                $this->sendPushNotification(
                    'cita_reminder',
                    $title,
                    $body,
                    [
                        'cita_id' => $cita->id,
                        'medico_id' => $medico->id,
                        'paciente_id' => $paciente->id,
                        'fecha_hora' => $cita->fecha_hora->toISOString(),
                        'motivo' => $cita->motivo,
                        'scheduled_for' => $fechaRecordatorio->toISOString()
                    ],
                    $paciente->user_id
                );

                Log::info("Recordatorio programado para cita {$cita->id}", [
                    'fecha_recordatorio' => $fechaRecordatorio->toISOString(),
                    'fecha_cita' => $cita->fecha_hora->toISOString()
                ]);
            }

        } catch (\Exception $e) {
            Log::error("Error programando recordatorio: " . $e->getMessage());
        }
    }

    /**
     * 🔔 Enviar notificación masiva
     */
    public function sendBulkNotification(
        string $type,
        string $title,
        string $body,
        array $data = [],
        array $userIds = []
    ): array {
        $results = [];
        $successCount = 0;
        $failureCount = 0;

        foreach ($userIds as $userId) {
            $result = $this->sendPushNotification($type, $title, $body, $data, $userId);
            $results[] = $result;

            if ($result['sent']) {
                $successCount++;
            } else {
                $failureCount++;
            }
        }

        Log::info("Notificación masiva completada", [
            'total' => count($userIds),
            'success' => $successCount,
            'failures' => $failureCount
        ]);

        return [
            'total' => count($userIds),
            'success' => $successCount,
            'failures' => $failureCount,
            'results' => $results
        ];
    }

    /**
     * 🗑️ Notificar cita cancelada por paciente
     */
    public function notifyCitaCancelledByPatient(Cita $cita): void
    {
        try {
            $medico = $cita->medico;
            $paciente = $cita->paciente;

            if (!$medico || !$paciente) {
                Log::warning("Cita {$cita->id} sin médico o paciente asociado");
                return;
            }

            $title = '🗑️ Cita Cancelada por el Paciente';
            $body = "⚠️ El paciente {$paciente->user->name} ha cancelado su cita\n\n" .
                   "📅 Fecha cancelada: " . $cita->fecha_hora->format('d/m/Y H:i') . "\n" .
                   "📋 Motivo original: " . ($cita->motivo ?? 'Consulta general') . "\n\n" .
                   "✅ El horario queda disponible para otros pacientes\n" .
                   "👆 Toca para revisar tu agenda";

            $this->sendPushNotification(
                'cita_cancelled_by_patient',
                $title,
                $body,
                [
                    'cita_id' => $cita->id,
                    'medico_id' => $medico->id,
                    'paciente_id' => $paciente->id,
                    'fecha_hora' => $cita->fecha_hora->toISOString(),
                    'motivo' => $cita->motivo,
                    'cancelled_by' => 'patient'
                ],
                $medico->user_id
            );

        } catch (\Exception $e) {
            Log::error("Error notificando cita cancelada por paciente: " . $e->getMessage());
        }
    }

    /**
     * 📊 Obtener estadísticas de notificaciones
     */
    public function getNotificationStats(int $userId, int $days = 30): array
    {
        try {
            // Aquí podrías implementar un sistema de logs de notificaciones
            // Por ahora retornamos datos de ejemplo
            return [
                'total_sent' => 0,
                'total_delivered' => 0,
                'total_failed' => 0,
                'by_type' => [
                    'cita_created' => 0,
                    'cita_accepted' => 0,
                    'cita_rejected' => 0,
                    'cita_modified' => 0,
                    'cita_cancelled' => 0,
                    'cita_reminder' => 0,
                ],
                'period_days' => $days
            ];
        } catch (\Exception $e) {
            Log::error("Error obteniendo estadísticas de notificaciones: " . $e->getMessage());
            return [];
        }
    }
}

