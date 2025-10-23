<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Services\NotificationService;
use App\Services\EmailService;
use App\Models\User;
use App\Models\Cita;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class NotificationController extends Controller
{
    protected $notificationService;
    protected $emailService;

    public function __construct(NotificationService $notificationService, EmailService $emailService)
    {
        $this->notificationService = $notificationService;
        $this->emailService = $emailService;
    }

    /**
     * 🔔 Enviar notificación push
     */
    public function sendPushNotification(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'type' => 'required|string',
                'title' => 'required|string',
                'body' => 'required|string',
                'data' => 'nullable|array',
                'target_user_id' => 'required|integer|exists:users,id',
                'device_token' => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $result = $this->notificationService->sendPushNotification(
                $request->type,
                $request->title,
                $request->body,
                $request->data ?? [],
                $request->target_user_id,
                $request->device_token
            );

            return response()->json([
                'success' => true,
                'message' => 'Notificación enviada correctamente',
                'data' => $result
            ]);

        } catch (\Exception $e) {
            Log::error('Error enviando notificación push: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 📧 Enviar correo electrónico
     */
    public function sendEmail(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'to' => 'required|email',
                'subject' => 'required|string',
                'template' => 'required|string',
                'data' => 'nullable|array',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $result = $this->emailService->sendEmail(
                $request->to,
                $request->subject,
                $request->template,
                $request->data ?? []
            );

            return response()->json([
                'success' => true,
                'message' => 'Correo enviado correctamente',
                'data' => $result
            ]);

        } catch (\Exception $e) {
            Log::error('Error enviando correo: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 📅 Notificar cita creada
     */
    public function notifyCitaCreated(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'cita_id' => 'required|integer|exists:citas,id',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $cita = Cita::with(['medico.user', 'paciente.user'])->find($request->cita_id);
            
            if (!$cita) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cita no encontrada'
                ], 404);
            }

            // Notificar al médico
            $this->notificationService->notifyCitaCreated($cita);
            $this->emailService->notifyCitaCreated($cita);

            return response()->json([
                'success' => true,
                'message' => 'Notificaciones de cita creada enviadas correctamente'
            ]);

        } catch (\Exception $e) {
            Log::error('Error notificando cita creada: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * ✅ Notificar cita aceptada
     */
    public function notifyCitaAccepted(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'cita_id' => 'required|integer|exists:citas,id',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $cita = Cita::with(['medico.user', 'paciente.user'])->find($request->cita_id);
            
            if (!$cita) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cita no encontrada'
                ], 404);
            }

            // Notificar al paciente
            $this->notificationService->notifyCitaAccepted($cita);
            $this->emailService->notifyCitaAccepted($cita);

            // Programar recordatorio
            $this->notificationService->scheduleCitaReminder($cita);
            $this->emailService->scheduleCitaReminder($cita);

            return response()->json([
                'success' => true,
                'message' => 'Notificaciones de cita aceptada enviadas correctamente'
            ]);

        } catch (\Exception $e) {
            Log::error('Error notificando cita aceptada: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * ❌ Notificar cita rechazada
     */
    public function notifyCitaRejected(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'cita_id' => 'required|integer|exists:citas,id',
                'motivo_rechazo' => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $cita = Cita::with(['medico.user', 'paciente.user'])->find($request->cita_id);
            
            if (!$cita) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cita no encontrada'
                ], 404);
            }

            // Agregar motivo de rechazo
            $cita->motivo_rechazo = $request->motivo_rechazo;

            // Notificar al paciente
            $this->notificationService->notifyCitaRejected($cita);
            $this->emailService->notifyCitaRejected($cita);

            return response()->json([
                'success' => true,
                'message' => 'Notificaciones de cita rechazada enviadas correctamente'
            ]);

        } catch (\Exception $e) {
            Log::error('Error notificando cita rechazada: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 🔄 Notificar cita modificada
     */
    public function notifyCitaModified(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'cita_id' => 'required|integer|exists:citas,id',
                'fecha_hora_anterior' => 'required|date',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $cita = Cita::with(['medico.user', 'paciente.user'])->find($request->cita_id);
            
            if (!$cita) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cita no encontrada'
                ], 404);
            }

            // Notificar al paciente
            $this->notificationService->notifyCitaModified($cita);
            $this->emailService->notifyCitaModified($cita, $request->fecha_hora_anterior);

            return response()->json([
                'success' => true,
                'message' => 'Notificaciones de cita modificada enviadas correctamente'
            ]);

        } catch (\Exception $e) {
            Log::error('Error notificando cita modificada: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 🗑️ Notificar cita cancelada
     */
    public function notifyCitaCancelled(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'cita_id' => 'required|integer|exists:citas,id',
                'motivo_cancelacion' => 'nullable|string',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $cita = Cita::with(['medico.user', 'paciente.user'])->find($request->cita_id);
            
            if (!$cita) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cita no encontrada'
                ], 404);
            }

            // Agregar motivo de cancelación
            $cita->motivo_cancelacion = $request->motivo_cancelacion;

            // Notificar al paciente
            $this->notificationService->notifyCitaCancelled($cita);
            $this->emailService->notifyCitaCancelled($cita);

            return response()->json([
                'success' => true,
                'message' => 'Notificaciones de cita cancelada enviadas correctamente'
            ]);

        } catch (\Exception $e) {
            Log::error('Error notificando cita cancelada: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 🔐 Enviar código de recuperación de contraseña
     */
    public function sendPasswordRecoveryCode(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email|exists:users,email',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = User::where('email', $request->email)->first();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no encontrado'
                ], 404);
            }

            // Generar código de recuperación
            $codigoRecuperacion = $this->generateRecoveryCode();
            
            // Guardar código en la base de datos (con expiración)
            $user->update([
                'password_recovery_code' => $codigoRecuperacion,
                'password_recovery_expires_at' => now()->addMinutes(15)
            ]);

            // Enviar correo
            $this->emailService->sendPasswordRecoveryEmail($user, $codigoRecuperacion);

            return response()->json([
                'success' => true,
                'message' => 'Código de recuperación enviado correctamente',
                'data' => [
                    'expires_at' => $user->password_recovery_expires_at
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error enviando código de recuperación: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 🔐 Verificar código de recuperación
     */
    public function verifyRecoveryCode(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email|exists:users,email',
                'code' => 'required|string|size:6',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = User::where('email', $request->email)->first();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no encontrado'
                ], 404);
            }

            // Verificar código y expiración
            if (!$user->password_recovery_code || 
                $user->password_recovery_code !== $request->code ||
                $user->password_recovery_expires_at < now()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Código inválido o expirado'
                ], 400);
            }

            return response()->json([
                'success' => true,
                'message' => 'Código verificado correctamente',
                'data' => [
                    'user_id' => $user->id,
                    'expires_at' => $user->password_recovery_expires_at
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error verificando código de recuperación: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 🔐 Actualizar contraseña con código
     */
    public function updatePasswordWithCode(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email|exists:users,email',
                'code' => 'required|string|size:6',
                'new_password' => 'required|string|min:8|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = User::where('email', $request->email)->first();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Usuario no encontrado'
                ], 404);
            }

            // Verificar código y expiración
            if (!$user->password_recovery_code || 
                $user->password_recovery_code !== $request->code ||
                $user->password_recovery_expires_at < now()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Código inválido o expirado'
                ], 400);
            }

            // Actualizar contraseña
            $user->update([
                'password' => bcrypt($request->new_password),
                'password_recovery_code' => null,
                'password_recovery_expires_at' => null
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Contraseña actualizada correctamente'
            ]);

        } catch (\Exception $e) {
            Log::error('Error actualizando contraseña: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 📊 Obtener configuración de notificaciones del usuario
     */
    public function getNotificationSettings(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            
            $settings = [
                'notifications' => $user->notification_settings['notifications'] ?? true,
                'email' => $user->notification_settings['email'] ?? true,
                'push_notifications' => $user->notification_settings['push_notifications'] ?? true,
                'email_reminders' => $user->notification_settings['email_reminders'] ?? true,
            ];

            return response()->json([
                'success' => true,
                'data' => $settings
            ]);

        } catch (\Exception $e) {
            Log::error('Error obteniendo configuración de notificaciones: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * ⚙️ Actualizar configuración de notificaciones del usuario
     */
    public function updateNotificationSettings(Request $request): JsonResponse
    {
        try {
            $validator = Validator::make($request->all(), [
                'notifications' => 'nullable|boolean',
                'email' => 'nullable|boolean',
                'push_notifications' => 'nullable|boolean',
                'email_reminders' => 'nullable|boolean',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Datos de validación incorrectos',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = $request->user();
            $currentSettings = $user->notification_settings ?? [];
            
            $newSettings = array_merge($currentSettings, $request->only([
                'notifications', 'email', 'push_notifications', 'email_reminders'
            ]));

            $user->update(['notification_settings' => $newSettings]);

            return response()->json([
                'success' => true,
                'message' => 'Configuración actualizada correctamente',
                'data' => $newSettings
            ]);

        } catch (\Exception $e) {
            Log::error('Error actualizando configuración de notificaciones: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * 🔢 Generar código de recuperación
     */
    private function generateRecoveryCode(): string
    {
        return str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }
}

