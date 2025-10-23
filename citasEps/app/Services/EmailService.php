<?php

namespace App\Services;

use App\Models\User;
use App\Models\Cita;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Config;
use Illuminate\Mail\Mailable;

class EmailService
{
    /**
     * 📧 Enviar correo electrónico
     */
    public function sendEmail(
        string $to,
        string $subject,
        string $template,
        array $data = []
    ): array {
        try {
            // Verificar configuración de correo
            if (!Config::get('mail.enabled', true)) {
                Log::info("Servicio de correo desactivado");
                return ['sent' => false, 'reason' => 'service_disabled'];
            }

            // Obtener plantilla
            $emailTemplate = $this->getEmailTemplate($template);
            
            if (!$emailTemplate) {
                throw new \Exception("Plantilla de correo '{$template}' no encontrada");
            }

            // Procesar plantilla con datos
            $htmlContent = $this->processTemplate($emailTemplate['html'], $data);
            $subject = $this->processTemplate($emailTemplate['subject'], $data);

            // Enviar correo usando Laravel Mail
            Mail::html($htmlContent, function ($message) use ($to, $subject) {
                $message->to($to)
                       ->subject($subject)
                       ->from(
                           Config::get('mail.from.address', 'noreply@citaseps.com'),
                           Config::get('mail.from.name', 'Sistema de Citas EPS')
                       );
            });

            Log::info("Correo enviado exitosamente", [
                'to' => $to,
                'subject' => $subject,
                'template' => $template
            ]);

            return [
                'sent' => true,
                'to' => $to,
                'subject' => $subject,
                'template' => $template
            ];

        } catch (\Exception $e) {
            Log::error("Error enviando correo: " . $e->getMessage(), [
                'to' => $to,
                'template' => $template,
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

            // Enviar correo al paciente
            $this->sendEmail(
                $paciente->user->email,
                'Confirmación de Cita Solicitada',
                'cita_created',
                [
                    'paciente_nombre' => $paciente->user->name,
                    'medico_nombre' => $medico->user->name,
                    'fecha_hora' => $cita->fecha_hora->format('d/m/Y H:i'),
                    'motivo' => $cita->motivo ?? 'No especificado',
                    'estado' => 'PENDIENTE'
                ]
            );

        } catch (\Exception $e) {
            Log::error("Error enviando correo de cita creada: " . $e->getMessage());
        }
    }

    /**
     * ✅ Notificar cita aceptada/confirmada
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

            // Enviar correo con diseño profesional
            $subject = '✅ Cita Confirmada - Sistema de Citas EPS';
            $htmlContent = $this->getCitaConfirmedEmailHTML($cita, $medico, $paciente);

            Mail::html($htmlContent, function ($mail) use ($paciente, $subject) {
                $mail->to($paciente->user->email)
                     ->subject($subject)
                     ->from('sistemacitaswilmer@gmail.com', 'Sistema de Citas EPS');
            });

            Log::info("Correo de cita confirmada enviado", [
                'cita_id' => $cita->id,
                'paciente_email' => $paciente->user->email,
                'medico' => $medico->user->name
            ]);

        } catch (\Exception $e) {
            Log::error("Error enviando correo de cita confirmada: " . $e->getMessage());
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

            // Enviar correo al paciente
            $this->sendEmail(
                $paciente->user->email,
                '❌ Cita Rechazada',
                'cita_rejected',
                [
                    'paciente_nombre' => $paciente->user->name,
                    'medico_nombre' => $medico->user->name,
                    'fecha_hora' => $cita->fecha_hora->format('d/m/Y H:i'),
                    'motivo_rechazo' => $cita->motivo_rechazo ?? 'No especificado',
                    'estado' => 'RECHAZADA'
                ]
            );

        } catch (\Exception $e) {
            Log::error("Error enviando correo de cita rechazada: " . $e->getMessage());
        }
    }

    /**
     * 🔄 Notificar cita modificada
     */
    public function notifyCitaModified(Cita $cita, string $fechaHoraAnterior): void
    {
        try {
            $medico = $cita->medico;
            $paciente = $cita->paciente;

            if (!$medico || !$paciente) {
                Log::warning("Cita {$cita->id} sin médico o paciente asociado");
                return;
            }

            // Enviar correo al paciente
            $this->sendEmail(
                $paciente->user->email,
                '🔄 Cita Modificada',
                'cita_modified',
                [
                    'paciente_nombre' => $paciente->user->name,
                    'medico_nombre' => $medico->user->name,
                    'fecha_hora_anterior' => $fechaHoraAnterior,
                    'fecha_hora_nueva' => $cita->fecha_hora->format('d/m/Y H:i'),
                    'motivo' => $cita->motivo ?? 'No especificado',
                    'estado' => 'MODIFICADA'
                ]
            );

        } catch (\Exception $e) {
            Log::error("Error enviando correo de cita modificada: " . $e->getMessage());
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

            // Enviar correo con diseño profesional
            $subject = '❌ Cita Cancelada - Sistema de Citas EPS';
            $htmlContent = $this->getCitaCancelledEmailHTML($cita, $medico, $paciente);

            Mail::html($htmlContent, function ($mail) use ($paciente, $subject) {
                $mail->to($paciente->user->email)
                     ->subject($subject)
                     ->from('sistemacitaswilmer@gmail.com', 'Sistema de Citas EPS');
            });

            Log::info("Correo de cita cancelada enviado", [
                'cita_id' => $cita->id,
                'paciente_email' => $paciente->user->email,
                'medico' => $medico->user->name
            ]);

        } catch (\Exception $e) {
            Log::error("Error enviando correo de cita cancelada: " . $e->getMessage());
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

            // Calcular días hasta la cita
            $diasRestantes = now()->diffInDays($cita->fecha_hora, false);

            // Solo enviar si faltan 1 día o menos
            if ($diasRestantes <= 1 && $diasRestantes >= 0) {
                $this->sendEmail(
                    $paciente->user->email,
                    '⏰ Recordatorio de Cita',
                    'cita_reminder',
                    [
                        'paciente_nombre' => $paciente->user->name,
                        'medico_nombre' => $medico->user->name,
                        'fecha_hora' => $cita->fecha_hora->format('d/m/Y H:i'),
                        'motivo' => $cita->motivo ?? 'No especificado',
                        'dias_restantes' => $diasRestantes
                    ]
                );
            }

        } catch (\Exception $e) {
            Log::error("Error enviando correo de recordatorio: " . $e->getMessage());
        }
    }

    /**
     * 🔐 Enviar código de recuperación de contraseña
     */
    public function sendPasswordRecoveryEmail(User $user, string $codigoRecuperacion): void
    {
        try {
            // Enviar correo con diseño profesional
            $subject = '🔐 Código de Recuperación - Sistema de Citas EPS';
            $htmlContent = $this->getPasswordRecoveryEmailHTML($user, $codigoRecuperacion);

            Mail::html($htmlContent, function ($mail) use ($user, $subject) {
                $mail->to($user->email)
                     ->subject($subject)
                     ->from('sistemacitaswilmer@gmail.com', 'Sistema de Citas EPS');
            });

            Log::info("Correo de recuperación de contraseña enviado", [
                'user_id' => $user->id,
                'user_email' => $user->email,
                'code' => $codigoRecuperacion
            ]);

        } catch (\Exception $e) {
            Log::error("Error enviando correo de recuperación: " . $e->getMessage());
        }
    }

    /**
     * 📧 Enviar correo de bienvenida
     */
    public function sendWelcomeEmail(User $user, string $tipoUsuario): void
    {
        try {
            // Enviar correo directamente con Mail::html
            $subject = '🎉 ¡Bienvenido/a al Sistema de Citas EPS!';
            $htmlContent = $this->getWelcomeEmailHTML($user, $tipoUsuario);

            Mail::html($htmlContent, function ($mail) use ($user, $subject) {
                $mail->to($user->email)
                     ->subject($subject)
                     ->from('sistemacitaswilmer@gmail.com', 'Sistema de Citas EPS');
            });

            Log::info("Correo de bienvenida enviado", [
                'user_id' => $user->id,
                'user_email' => $user->email,
                'tipo_usuario' => $tipoUsuario
            ]);

        } catch (\Exception $e) {
            Log::error("Error enviando correo de bienvenida: " . $e->getMessage());
        }
    }

    /**
     * 📊 Enviar resumen mensual
     */
    public function sendMonthlySummary(User $user, array $resumenData): void
    {
        try {
            $mes = now()->format('F Y');
            
            $this->sendEmail(
                $user->email,
                "📊 Resumen Mensual - {$mes}",
                'monthly_summary',
                array_merge($resumenData, [
                    'usuario_nombre' => $user->name,
                    'mes' => $mes,
                    'sistema_nombre' => 'Sistema de Citas EPS'
                ])
            );

        } catch (\Exception $e) {
            Log::error("Error enviando resumen mensual: " . $e->getMessage());
        }
    }

    /**
     * 📄 Obtener plantilla de correo
     */
    private function getEmailTemplate(string $templateName): ?array
    {
        $templates = [
            'welcome' => [
                'subject' => '🎉 ¡Bienvenido a SaludPlus EPS!',
                'html' => $this->getWelcomeTemplate()
            ],
            'cita_created' => [
                'subject' => '📅 Confirmación de Cita Solicitada',
                'html' => $this->getCitaCreatedTemplate()
            ],
            'cita_accepted' => [
                'subject' => '✅ Cita Confirmada - SaludPlus EPS',
                'html' => $this->getCitaAcceptedTemplate()
            ],
            'cita_rejected' => [
                'subject' => '❌ Cita Rechazada - SaludPlus EPS',
                'html' => $this->getCitaRejectedTemplate()
            ],
            'cita_modified' => [
                'subject' => '🔄 Cita Modificada - SaludPlus EPS',
                'html' => $this->getCitaModifiedTemplate()
            ],
            'cita_cancelled' => [
                'subject' => '🗑️ Cita Cancelada - SaludPlus EPS',
                'html' => $this->getCitaCancelledTemplate()
            ],
            'cita_reminder' => [
                'subject' => '⏰ Recordatorio de Cita - SaludPlus EPS',
                'html' => $this->getCitaReminderTemplate()
            ],
            'password_recovery' => [
                'subject' => '🔐 Código de Recuperación - SaludPlus EPS',
                'html' => $this->getPasswordRecoveryTemplate()
            ],
            'monthly_summary' => [
                'subject' => '📊 Resumen Mensual - SaludPlus EPS',
                'html' => $this->getMonthlySummaryTemplate()
            ]
        ];

        return $templates[$templateName] ?? null;
    }

    /**
     * 🔄 Procesar plantilla con datos
     */
    private function processTemplate(string $template, array $data): string
    {
        foreach ($data as $key => $value) {
            $template = str_replace("{{$key}}", $value, $template);
        }
        
        return $template;
    }

    /**
     * 📄 Plantilla de bienvenida profesional
     */
    private function getWelcomeTemplate(): string
    {
        return view('emails.welcome-professional')->render();
    }

    /**
     * 📄 Plantilla de bienvenida (fallback)
     */
    private function getWelcomeTemplateFallback(): string
    {
        return '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Bienvenido/a</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #007AFF; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
                .info-box { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #007AFF; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>¡Bienvenido/a {{usuario_nombre}}!</h1>
            </div>
            <div class="content">
                <p>Te damos la bienvenida al Sistema de Citas EPS.</p>
                <div class="info-box">
                    <strong>Tipo de usuario:</strong> {{tipo_usuario}}<br>
                    <strong>Fecha de registro:</strong> {{fecha_registro}}
                </div>
                <p>Ya puedes comenzar a usar el sistema para gestionar tus citas médicas.</p>
            </div>
            <div class="footer">
                <p>Este es un correo automático del {{sistema_nombre}}</p>
            </div>
        </body>
        </html>';
    }

    /**
     * 📅 Plantilla de cita creada
     */
    private function getCitaCreatedTemplate(): string
    {
        return '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Cita Solicitada</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #007AFF; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
                .info-box { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #007AFF; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>📅 Cita Solicitada</h1>
            </div>
            <div class="content">
                <p>Hola {{paciente_nombre}},</p>
                <p>Has solicitado una cita médica con los siguientes detalles:</p>
                <div class="info-box">
                    <strong>Médico:</strong> {{medico_nombre}}<br>
                    <strong>Fecha y hora:</strong> {{fecha_hora}}<br>
                    <strong>Motivo:</strong> {{motivo}}<br>
                    <strong>Estado:</strong> {{estado}}
                </div>
                <p>Te notificaremos cuando el médico confirme o rechace tu cita.</p>
            </div>
            <div class="footer">
                <p>Sistema de Citas EPS</p>
            </div>
        </body>
        </html>';
    }

    /**
     * ✅ Plantilla de cita aceptada profesional
     */
    private function getCitaAcceptedTemplate(): string
    {
        return view('emails.appointment-confirmed-professional')->render();
    }

    /**
     * ❌ Plantilla de cita rechazada
     */
    private function getCitaRejectedTemplate(): string
    {
        return '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Cita Rechazada</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #FF3B30; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
                .info-box { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #FF3B30; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>❌ Cita Rechazada</h1>
            </div>
            <div class="content">
                <p>Hola {{paciente_nombre}},</p>
                <p>Lamentamos informarte que tu cita médica ha sido rechazada:</p>
                <div class="info-box">
                    <strong>Médico:</strong> {{medico_nombre}}<br>
                    <strong>Fecha solicitada:</strong> {{fecha_hora}}<br>
                    <strong>Motivo de rechazo:</strong> {{motivo_rechazo}}<br>
                    <strong>Estado:</strong> {{estado}}
                </div>
                <p>Puedes solicitar una nueva cita con otro horario disponible.</p>
            </div>
            <div class="footer">
                <p>Sistema de Citas EPS</p>
            </div>
        </body>
        </html>';
    }

    /**
     * 🔄 Plantilla de cita modificada
     */
    private function getCitaModifiedTemplate(): string
    {
        return '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Cita Modificada</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #FF9500; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
                .info-box { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #FF9500; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🔄 Cita Modificada</h1>
            </div>
            <div class="content">
                <p>Hola {{paciente_nombre}},</p>
                <p>Tu cita médica ha sido modificada:</p>
                <div class="info-box">
                    <strong>Médico:</strong> {{medico_nombre}}<br>
                    <strong>Fecha anterior:</strong> {{fecha_hora_anterior}}<br>
                    <strong>Nueva fecha:</strong> {{fecha_hora_nueva}}<br>
                    <strong>Motivo:</strong> {{motivo}}<br>
                    <strong>Estado:</strong> {{estado}}
                </div>
                <p>Por favor, toma nota del nuevo horario.</p>
            </div>
            <div class="footer">
                <p>Sistema de Citas EPS</p>
            </div>
        </body>
        </html>';
    }

    /**
     * 🗑️ Plantilla de cita cancelada
     */
    private function getCitaCancelledTemplate(): string
    {
        return '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Cita Cancelada</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #8E8E93; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
                .info-box { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #8E8E93; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🗑️ Cita Cancelada</h1>
            </div>
            <div class="content">
                <p>Hola {{paciente_nombre}},</p>
                <p>Tu cita médica ha sido cancelada:</p>
                <div class="info-box">
                    <strong>Médico:</strong> {{medico_nombre}}<br>
                    <strong>Fecha:</strong> {{fecha_hora}}<br>
                    <strong>Motivo de cancelación:</strong> {{motivo_cancelacion}}<br>
                    <strong>Estado:</strong> {{estado}}
                </div>
                <p>Puedes solicitar una nueva cita cuando lo desees.</p>
            </div>
            <div class="footer">
                <p>Sistema de Citas EPS</p>
            </div>
        </body>
        </html>';
    }

    /**
     * ⏰ Plantilla de recordatorio
     */
    private function getCitaReminderTemplate(): string
    {
        return '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Recordatorio de Cita</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #FF9500; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
                .info-box { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #FF9500; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>⏰ Recordatorio de Cita</h1>
            </div>
            <div class="content">
                <p>Hola {{paciente_nombre}},</p>
                <p>Te recordamos que tienes una cita médica:</p>
                <div class="info-box">
                    <strong>Médico:</strong> {{medico_nombre}}<br>
                    <strong>Fecha y hora:</strong> {{fecha_hora}}<br>
                    <strong>Motivo:</strong> {{motivo}}<br>
                    <strong>Días restantes:</strong> {{dias_restantes}}
                </div>
                <p>Por favor, llega puntual a tu cita.</p>
            </div>
            <div class="footer">
                <p>Sistema de Citas EPS</p>
            </div>
        </body>
        </html>';
    }

    /**
     * 🔐 Plantilla de recuperación de contraseña
     */
    private function getPasswordRecoveryTemplate(): string
    {
        return '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Recuperación de Contraseña</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #007AFF; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
                .code-box { background-color: #f0f0f0; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px; }
                .code { color: #007AFF; font-size: 32px; font-weight: bold; margin: 0; }
                .warning { background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; margin: 10px 0; border-radius: 5px; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🔐 Recuperación de Contraseña</h1>
            </div>
            <div class="content">
                <p>Hola {{usuario_nombre}},</p>
                <p>Has solicitado recuperar tu contraseña. Usa el siguiente código:</p>
                <div class="code-box">
                    <h1 class="code">{{codigo_recuperacion}}</h1>
                </div>
                <p><strong>Este código expira en:</strong> {{fecha_expiracion}}</p>
                <div class="warning">
                    <strong>⚠️ Importante:</strong> No compartas este código con nadie.
                </div>
            </div>
            <div class="footer">
                <p>{{sistema_nombre}}</p>
            </div>
        </body>
        </html>';
    }

    /**
     * 📊 Plantilla de resumen mensual
     */
    private function getMonthlySummaryTemplate(): string
    {
        return '
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Resumen Mensual</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background-color: #007AFF; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background-color: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
                .stats-box { background-color: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #007AFF; }
                .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>📊 Resumen Mensual</h1>
            </div>
            <div class="content">
                <p>Hola {{usuario_nombre}},</p>
                <p>Aquí tienes tu resumen del mes de {{mes}}:</p>
                <div class="stats-box">
                    <!-- Aquí se insertarían las estadísticas dinámicas -->
                    <p>Resumen de actividades del mes...</p>
                </div>
            </div>
            <div class="footer">
                <p>{{sistema_nombre}}</p>
            </div>
        </body>
        </html>';
    }

    /**
     * 🎉 Diseño HTML PROFESIONAL para correo de bienvenida
     */
    private function getWelcomeEmailHTML(User $user, string $tipoUsuario): string
    {
        $roleText = match($tipoUsuario) {
            'MEDICO' => 'Médico',
            'PACIENTE' => 'Paciente',
            'ADMIN' => 'Administrador',
            default => 'Usuario'
        };

        return '
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Bienvenido a SaludPlus EPS</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif; 
                    line-height: 1.6; 
                    color: #1a1a1a; 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 20px;
                }
                .email-container { 
                    max-width: 600px; 
                    margin: 0 auto; 
                    background: #ffffff; 
                    border-radius: 16px; 
                    overflow: hidden; 
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }
                .header { 
                    background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); 
                    color: white; 
                    padding: 40px 30px; 
                    text-align: center; 
                    position: relative;
                }
                .header::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="4"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
                }
                .logo { 
                    font-size: 28px; 
                    font-weight: 800; 
                    margin-bottom: 8px; 
                    position: relative;
                    z-index: 1;
                }
                .logo-icon {
                    display: inline-block;
                    width: 40px;
                    height: 40px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 50%;
                    margin-right: 12px;
                    vertical-align: middle;
                    text-align: center;
                    line-height: 40px;
                }
                .header h1 { 
                    font-size: 32px; 
                    font-weight: 700; 
                    margin: 16px 0 8px 0;
                    position: relative;
                    z-index: 1;
                }
                .header p { 
                    font-size: 18px; 
                    opacity: 0.9; 
                    font-weight: 400;
                    position: relative;
                    z-index: 1;
                }
                .content { 
                    padding: 40px 30px; 
                }
                .welcome-text { 
                    font-size: 20px; 
                    color: #2c3e50; 
                    margin-bottom: 30px; 
                    line-height: 1.7;
                    text-align: center;
                }
                .info-card { 
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); 
                    border-radius: 12px; 
                    padding: 30px; 
                    margin: 30px 0; 
                    border: 1px solid #e9ecef;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }
                .info-item { 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center;
                    padding: 12px 0; 
                    border-bottom: 1px solid #e9ecef;
                }
                .info-item:last-child { border-bottom: none; }
                .info-label { 
                    font-weight: 600; 
                    color: #495057; 
                    font-size: 16px;
                }
                .info-value { 
                    color: #1a1a1a; 
                    font-weight: 500;
                    font-size: 16px;
                }
                .features { 
                    margin: 40px 0; 
                }
                .features h3 { 
                    color: #1e3c72; 
                    margin-bottom: 24px; 
                    font-size: 22px;
                    font-weight: 700;
                    text-align: center;
                }
                .feature { 
                    display: flex; 
                    align-items: center; 
                    margin: 20px 0; 
                    padding: 16px;
                    background: #f8f9fa;
                    border-radius: 8px;
                    transition: all 0.3s ease;
                }
                .feature:hover {
                    background: #e9ecef;
                    transform: translateX(5px);
                }
                .feature-icon { 
                    width: 32px; 
                    height: 32px; 
                    margin-right: 16px; 
                    color: #1e3c72;
                    font-size: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .feature-text {
                    font-size: 16px;
                    font-weight: 500;
                    color: #495057;
                }
                .cta-section {
                    text-align: center; 
                    margin: 40px 0;
                    padding: 30px;
                    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                    border-radius: 12px;
                }
                .cta-button { 
                    background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); 
                    color: white; 
                    padding: 18px 36px; 
                    border-radius: 50px; 
                    text-decoration: none; 
                    display: inline-block; 
                    font-weight: 600; 
                    font-size: 16px;
                    box-shadow: 0 8px 20px rgba(30, 60, 114, 0.3);
                    transition: all 0.3s ease;
                }
                .cta-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 12px 24px rgba(30, 60, 114, 0.4);
                }
                .footer { 
                    background: #2c3e50; 
                    color: #ecf0f1; 
                    padding: 30px; 
                    text-align: center; 
                }
                .footer h4 {
                    font-size: 18px;
                    font-weight: 700;
                    margin-bottom: 8px;
                    color: #ffffff;
                }
                .footer p {
                    font-size: 14px;
                    margin: 4px 0;
                    opacity: 0.8;
                }
                .social-links {
                    margin: 20px 0;
                }
                .social-link {
                    display: inline-block;
                    margin: 0 8px;
                    color: #ecf0f1;
                    text-decoration: none;
                    font-size: 14px;
                }
                @media (max-width: 600px) {
                    .email-container { margin: 10px; border-radius: 12px; }
                    .header, .content, .footer { padding: 20px; }
                    .header h1 { font-size: 24px; }
                    .welcome-text { font-size: 18px; }
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <div class="logo">
                        <span class="logo-icon">🏥</span>
                        SaludPlus EPS
                    </div>
                    <h1>¡Bienvenido!</h1>
                    <p>Tu cuenta ha sido creada exitosamente</p>
                </div>
                
                <div class="content">
                    <div class="welcome-text">
                        Hola <strong>' . htmlspecialchars($user->name) . '</strong>,<br>
                        ¡Es un placer darte la bienvenida a nuestro sistema de salud!
                    </div>
                    
                    <div class="info-card">
                        <div class="info-item">
                            <span class="info-label">👤 Nombre completo</span>
                            <span class="info-value">' . htmlspecialchars($user->name) . '</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">📧 Correo electrónico</span>
                            <span class="info-value">' . htmlspecialchars($user->email) . '</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">🎭 Tipo de usuario</span>
                            <span class="info-value">' . $roleText . '</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">📅 Fecha de registro</span>
                            <span class="info-value">' . $user->created_at->format('d/m/Y H:i') . '</span>
                        </div>
                    </div>

                    <div class="features">
                        <h3>✨ Funcionalidades disponibles</h3>
                        <div class="feature">
                            <span class="feature-icon">📅</span>
                            <span class="feature-text">Gestión completa de citas médicas</span>
                        </div>
                        <div class="feature">
                            <span class="feature-icon">🔔</span>
                            <span class="feature-text">Notificaciones inteligentes en tiempo real</span>
                        </div>
                        <div class="feature">
                            <span class="feature-icon">📱</span>
                            <span class="feature-text">Acceso multiplataforma desde cualquier dispositivo</span>
                        </div>
                        <div class="feature">
                            <span class="feature-icon">🔒</span>
                            <span class="feature-text">Información médica segura y confidencial</span>
                        </div>
                        <div class="feature">
                            <span class="feature-icon">📊</span>
                            <span class="feature-text">Historial médico completo y detallado</span>
                        </div>
                    </div>

                    <div class="cta-section">
                        <h3 style="color: #1e3c72; margin-bottom: 16px;">🚀 ¡Comienza ahora!</h3>
                        <p style="color: #6c757d; margin-bottom: 20px;">
                            Accede a tu cuenta y descubre todas las funcionalidades disponibles
                        </p>
                        <a href="#" class="cta-button">Acceder al Sistema</a>
                    </div>

                    <div style="text-align: center; margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px;">
                        <p style="color: #6c757d; font-size: 14px; margin: 0;">
                            💡 <strong>Consejo:</strong> Mantén tus datos actualizados para una mejor experiencia
                        </p>
                    </div>
                </div>
                
                <div class="footer">
                    <h4>SaludPlus EPS</h4>
                    <p>Tu salud es nuestra prioridad</p>
                    <p>🏥 Sistema de Gestión Médica Profesional</p>
                    
                    <div class="social-links">
                        <a href="#" class="social-link">📞 Soporte</a>
                        <a href="#" class="social-link">📧 Contacto</a>
                        <a href="#" class="social-link">ℹ️ Ayuda</a>
                    </div>
                    
                    <p style="font-size: 12px; margin-top: 20px; opacity: 0.7;">
                        Este es un correo automático. Por favor no responder a este mensaje.
                    </p>
                </div>
            </div>
        </body>
        </html>';
    }

    /**
     * ✅ Diseño HTML PROFESIONAL para correo de cita confirmada
     */
    private function getCitaConfirmedEmailHTML(Cita $cita, $medico, $paciente): string
    {
        return '
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Cita Confirmada - SaludPlus EPS</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif; 
                    line-height: 1.6; 
                    color: #1a1a1a; 
                    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
                    padding: 20px;
                }
                .email-container { 
                    max-width: 600px; 
                    margin: 0 auto; 
                    background: #ffffff; 
                    border-radius: 16px; 
                    overflow: hidden; 
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }
                .header { 
                    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); 
                    color: white; 
                    padding: 40px 30px; 
                    text-align: center; 
                    position: relative;
                }
                .header::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm-20 0c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10-10-4.477-10-10z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
                }
                .success-icon {
                    width: 80px;
                    height: 80px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 50%;
                    margin: 0 auto 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 40px;
                    position: relative;
                    z-index: 1;
                }
                .header h1 { 
                    font-size: 32px; 
                    font-weight: 700; 
                    margin: 0 0 8px 0;
                    position: relative;
                    z-index: 1;
                }
                .header p { 
                    font-size: 18px; 
                    opacity: 0.9; 
                    font-weight: 400;
                    position: relative;
                    z-index: 1;
                }
                .content { 
                    padding: 40px 30px; 
                }
                .success-text { 
                    font-size: 20px; 
                    color: #2c3e50; 
                    margin-bottom: 30px; 
                    line-height: 1.7;
                    text-align: center;
                }
                .appointment-card { 
                    background: linear-gradient(135deg, #f8fff8 0%, #e8f5e8 100%); 
                    border-radius: 16px; 
                    padding: 30px; 
                    margin: 30px 0; 
                    border: 2px solid #38ef7d;
                    box-shadow: 0 8px 24px rgba(17, 153, 142, 0.1);
                    position: relative;
                }
                .appointment-card::before {
                    content: "✅";
                    position: absolute;
                    top: -15px;
                    left: 30px;
                    background: #38ef7d;
                    color: white;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                }
                .appointment-card h3 {
                    color: #11998e;
                    margin: 0 0 20px 0;
                    font-size: 22px;
                    font-weight: 700;
                }
                .appointment-item { 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center;
                    padding: 16px 0; 
                    border-bottom: 1px solid #e8f5e8;
                }
                .appointment-item:last-child { border-bottom: none; }
                .appointment-label { 
                    font-weight: 600; 
                    color: #11998e; 
                    font-size: 16px;
                }
                .appointment-value { 
                    color: #1a1a1a; 
                    font-weight: 500;
                    font-size: 16px;
                }
                .status-badge {
                    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
                    color: white;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-weight: 600;
                    font-size: 14px;
                }
                .reminder { 
                    background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%); 
                    border-radius: 12px; 
                    padding: 24px; 
                    margin: 30px 0; 
                    border: 1px solid #fdcb6e;
                    box-shadow: 0 4px 12px rgba(253, 203, 110, 0.2);
                }
                .reminder h4 {
                    color: #e17055;
                    margin: 0 0 12px 0;
                    font-size: 18px;
                    font-weight: 700;
                }
                .reminder p {
                    margin: 0;
                    color: #6c5ce7;
                    font-size: 16px;
                    line-height: 1.6;
                }
                .cta-section {
                    text-align: center; 
                    margin: 40px 0;
                    padding: 30px;
                    background: linear-gradient(135deg, #f8fff8 0%, #e8f5e8 100%);
                    border-radius: 12px;
                }
                .cta-button { 
                    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); 
                    color: white; 
                    padding: 18px 36px; 
                    border-radius: 50px; 
                    text-decoration: none; 
                    display: inline-block; 
                    font-weight: 600; 
                    font-size: 16px;
                    box-shadow: 0 8px 20px rgba(17, 153, 142, 0.3);
                    transition: all 0.3s ease;
                }
                .footer { 
                    background: #2c3e50; 
                    color: #ecf0f1; 
                    padding: 30px; 
                    text-align: center; 
                }
                .footer h4 {
                    font-size: 18px;
                    font-weight: 700;
                    margin-bottom: 8px;
                    color: #ffffff;
                }
                .footer p {
                    font-size: 14px;
                    margin: 4px 0;
                    opacity: 0.8;
                }
                @media (max-width: 600px) {
                    .email-container { margin: 10px; border-radius: 12px; }
                    .header, .content, .footer { padding: 20px; }
                    .header h1 { font-size: 24px; }
                    .success-text { font-size: 18px; }
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <div class="success-icon">✅</div>
                    <h1>Cita Confirmada</h1>
                    <p>Tu cita médica ha sido confirmada exitosamente</p>
                </div>
                
                <div class="content">
                    <div class="success-text">
                        Hola <strong>' . htmlspecialchars($paciente->user->name) . '</strong>,<br>
                        ¡Excelente noticia! Tu cita médica ha sido confirmada.
                    </div>
                    
                    <div class="appointment-card">
                        <h3>📋 Detalles de tu cita</h3>
                        <div class="appointment-item">
                            <span class="appointment-label">👨‍⚕️ Médico</span>
                            <span class="appointment-value">Dr. ' . htmlspecialchars($medico->user->name) . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📅 Fecha</span>
                            <span class="appointment-value">' . $cita->fecha_hora->format('d/m/Y') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">🕐 Hora</span>
                            <span class="appointment-value">' . $cita->fecha_hora->format('H:i') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📝 Motivo</span>
                            <span class="appointment-value">' . htmlspecialchars($cita->motivo ?? 'Consulta general') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📊 Estado</span>
                            <span class="status-badge">CONFIRMADA</span>
                        </div>
                    </div>

                    <div class="reminder">
                        <h4>⏰ Recordatorio importante</h4>
                        <p>Te enviaremos un recordatorio 24 horas antes de tu cita. Por favor, llega puntual a tu consulta médica.</p>
                    </div>

                    <div class="cta-section">
                        <h3 style="color: #11998e; margin-bottom: 16px;">📱 Gestiona tu cita</h3>
                        <p style="color: #6c757d; margin-bottom: 20px;">
                            Puedes cancelar o modificar tu cita desde la aplicación móvil
                        </p>
                        <a href="#" class="cta-button">Ver Mis Citas</a>
                    </div>

                    <div style="text-align: center; margin-top: 30px; padding: 20px; background: #f8fff8; border-radius: 8px;">
                        <p style="color: #11998e; font-size: 14px; margin: 0;">
                            💡 <strong>Consejo:</strong> Llega 10 minutos antes para completar el registro
                        </p>
                    </div>
                </div>
                
                <div class="footer">
                    <h4>SaludPlus EPS</h4>
                    <p>Tu salud es nuestra prioridad</p>
                    <p>🏥 Sistema de Gestión Médica Profesional</p>
                    <p style="font-size: 12px; margin-top: 20px; opacity: 0.7;">
                        Este es un correo automático. Por favor no responder a este mensaje.
                    </p>
                </div>
            </div>
        </body>
        </html>';
    }

    /**
     * ❌ Diseño HTML PROFESIONAL para correo de cita cancelada
     */
    private function getCitaCancelledEmailHTML(Cita $cita, $medico, $paciente): string
    {
        return '
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Cita Cancelada - SaludPlus EPS</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif; 
                    line-height: 1.6; 
                    color: #1a1a1a; 
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
                    padding: 20px;
                }
                .email-container { 
                    max-width: 600px; 
                    margin: 0 auto; 
                    background: #ffffff; 
                    border-radius: 16px; 
                    overflow: hidden; 
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }
                .header { 
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%); 
                    color: white; 
                    padding: 40px 30px; 
                    text-align: center; 
                    position: relative;
                }
                .header::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm-20 0c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10-10-4.477-10-10z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
                }
                .cancel-icon {
                    width: 80px;
                    height: 80px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 50%;
                    margin: 0 auto 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 40px;
                    position: relative;
                    z-index: 1;
                }
                .header h1 { 
                    font-size: 32px; 
                    font-weight: 700; 
                    margin: 0 0 8px 0;
                    position: relative;
                    z-index: 1;
                }
                .header p { 
                    font-size: 18px; 
                    opacity: 0.9; 
                    font-weight: 400;
                    position: relative;
                    z-index: 1;
                }
                .content { 
                    padding: 40px 30px; 
                }
                .cancel-text { 
                    font-size: 20px; 
                    color: #2c3e50; 
                    margin-bottom: 30px; 
                    line-height: 1.7;
                    text-align: center;
                }
                .appointment-card { 
                    background: linear-gradient(135deg, #fff5f5 0%, #ffe6e6 100%); 
                    border-radius: 16px; 
                    padding: 30px; 
                    margin: 30px 0; 
                    border: 2px solid #ff6b6b;
                    box-shadow: 0 8px 24px rgba(255, 107, 107, 0.1);
                    position: relative;
                }
                .appointment-card::before {
                    content: "❌";
                    position: absolute;
                    top: -15px;
                    left: 30px;
                    background: #ff6b6b;
                    color: white;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                }
                .appointment-card h3 {
                    color: #ff6b6b;
                    margin: 0 0 20px 0;
                    font-size: 22px;
                    font-weight: 700;
                }
                .appointment-item { 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center;
                    padding: 16px 0; 
                    border-bottom: 1px solid #ffe6e6;
                }
                .appointment-item:last-child { border-bottom: none; }
                .appointment-label { 
                    font-weight: 600; 
                    color: #ff6b6b; 
                    font-size: 16px;
                }
                .appointment-value { 
                    color: #1a1a1a; 
                    font-weight: 500;
                    font-size: 16px;
                }
                .status-badge {
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
                    color: white;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-weight: 600;
                    font-size: 14px;
                }
                .action-card { 
                    background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%); 
                    border-radius: 12px; 
                    padding: 24px; 
                    margin: 30px 0; 
                    border: 1px solid #ffb74d;
                    box-shadow: 0 4px 12px rgba(255, 183, 77, 0.2);
                }
                .action-card h4 {
                    color: #f57c00;
                    margin: 0 0 12px 0;
                    font-size: 18px;
                    font-weight: 700;
                }
                .action-card p {
                    margin: 0;
                    color: #e65100;
                    font-size: 16px;
                    line-height: 1.6;
                }
                .cta-section {
                    text-align: center; 
                    margin: 40px 0;
                    padding: 30px;
                    background: linear-gradient(135deg, #fff5f5 0%, #ffe6e6 100%);
                    border-radius: 12px;
                }
                .cta-button { 
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%); 
                    color: white; 
                    padding: 18px 36px; 
                    border-radius: 50px; 
                    text-decoration: none; 
                    display: inline-block; 
                    font-weight: 600; 
                    font-size: 16px;
                    box-shadow: 0 8px 20px rgba(255, 107, 107, 0.3);
                    transition: all 0.3s ease;
                }
                .footer { 
                    background: #2c3e50; 
                    color: #ecf0f1; 
                    padding: 30px; 
                    text-align: center; 
                }
                .footer h4 {
                    font-size: 18px;
                    font-weight: 700;
                    margin-bottom: 8px;
                    color: #ffffff;
                }
                .footer p {
                    font-size: 14px;
                    margin: 4px 0;
                    opacity: 0.8;
                }
                @media (max-width: 600px) {
                    .email-container { margin: 10px; border-radius: 12px; }
                    .header, .content, .footer { padding: 20px; }
                    .header h1 { font-size: 24px; }
                    .cancel-text { font-size: 18px; }
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <div class="cancel-icon">❌</div>
                    <h1>Cita Cancelada</h1>
                    <p>Tu cita médica ha sido cancelada</p>
                </div>
                
                <div class="content">
                    <div class="cancel-text">
                        Hola <strong>' . htmlspecialchars($paciente->user->name) . '</strong>,<br>
                        Lamentamos informarte que tu cita médica ha sido cancelada.
                    </div>
                    
                    <div class="appointment-card">
                        <h3>📋 Detalles de la cita cancelada</h3>
                        <div class="appointment-item">
                            <span class="appointment-label">👨‍⚕️ Médico</span>
                            <span class="appointment-value">Dr. ' . htmlspecialchars($medico->user->name) . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📅 Fecha</span>
                            <span class="appointment-value">' . $cita->fecha_hora->format('d/m/Y') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">🕐 Hora</span>
                            <span class="appointment-value">' . $cita->fecha_hora->format('H:i') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📝 Motivo</span>
                            <span class="appointment-value">' . htmlspecialchars($cita->motivo ?? 'Consulta general') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📊 Estado</span>
                            <span class="status-badge">CANCELADA</span>
                        </div>
                    </div>

                    <div class="action-card">
                        <h4>🔄 ¿Qué puedes hacer ahora?</h4>
                        <p>Puedes solicitar una nueva cita con el mismo médico o elegir otro profesional disponible. Estamos aquí para ayudarte a encontrar el mejor horario.</p>
                    </div>

                    <div class="cta-section">
                        <h3 style="color: #ff6b6b; margin-bottom: 16px;">📅 Agenda una nueva cita</h3>
                        <p style="color: #6c757d; margin-bottom: 20px;">
                            Encuentra el mejor horario disponible para tu próxima consulta
                        </p>
                        <a href="#" class="cta-button">Nueva Cita</a>
                    </div>

                    <div style="text-align: center; margin-top: 30px; padding: 20px; background: #fff5f5; border-radius: 8px;">
                        <p style="color: #ff6b6b; font-size: 14px; margin: 0;">
                            💡 <strong>Consejo:</strong> Los horarios de la mañana suelen tener mayor disponibilidad
                        </p>
                    </div>
                </div>
                
                <div class="footer">
                    <h4>SaludPlus EPS</h4>
                    <p>Tu salud es nuestra prioridad</p>
                    <p>🏥 Sistema de Gestión Médica Profesional</p>
                    <p style="font-size: 12px; margin-top: 20px; opacity: 0.7;">
                        Este es un correo automático. Por favor no responder a este mensaje.
                    </p>
                </div>
            </div>
        </body>
        </html>';
    }

    /**
     * 🗑️ Notificar cita cancelada por paciente (correo al médico)
     */
    public function notifyCitaCancelledByPatient(Cita $cita): void
    {
        try {
            $cita->load(['medico.user', 'paciente.user']);
            $medico = $cita->medico->user;
            $paciente = $cita->paciente->user;

            // Enviar correo directamente con Mail::html
            $subject = '🗑️ Cita Cancelada por el Paciente - SaludPlus EPS';
            $htmlContent = $this->getCitaCancelledByPatientEmailHTML($cita, $medico, $paciente);

            Mail::html($htmlContent, function ($mail) use ($medico, $subject) {
                $mail->to($medico->email)
                     ->subject($subject)
                     ->from('sistemacitaswilmer@gmail.com', 'Sistema de Citas EPS');
            });

            Log::info("Correo de cancelación por paciente enviado al médico", [
                'cita_id' => $cita->id,
                'medico_email' => $medico->email,
                'paciente_name' => $paciente->name
            ]);

        } catch (\Exception $e) {
            Log::error("Error enviando correo de cancelación por paciente: " . $e->getMessage());
        }
    }

    /**
     * 🗑️ Diseño HTML PROFESIONAL para correo de cita cancelada por paciente (al médico)
     */
    private function getCitaCancelledByPatientEmailHTML(Cita $cita, $medico, $paciente): string
    {
        return '
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Cita Cancelada por Paciente - SaludPlus EPS</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif; 
                    line-height: 1.6; 
                    color: #1a1a1a; 
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
                    padding: 20px;
                }
                .email-container { 
                    max-width: 600px; 
                    margin: 0 auto; 
                    background: #ffffff; 
                    border-radius: 16px; 
                    overflow: hidden; 
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }
                .header { 
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%); 
                    color: white; 
                    padding: 40px 30px; 
                    text-align: center; 
                    position: relative;
                }
                .header::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm-20 0c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10-10-4.477-10-10z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
                }
                .cancel-icon {
                    width: 80px;
                    height: 80px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 50%;
                    margin: 0 auto 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 40px;
                    position: relative;
                    z-index: 1;
                }
                .header h1 { 
                    font-size: 32px; 
                    font-weight: 700; 
                    margin: 0 0 8px 0;
                    position: relative;
                    z-index: 1;
                }
                .header p { 
                    font-size: 18px; 
                    opacity: 0.9; 
                    font-weight: 400;
                    position: relative;
                    z-index: 1;
                }
                .content { 
                    padding: 40px 30px; 
                }
                .cancel-text { 
                    font-size: 20px; 
                    color: #2c3e50; 
                    margin-bottom: 30px; 
                    line-height: 1.7;
                    text-align: center;
                }
                .appointment-card { 
                    background: linear-gradient(135deg, #fff5f5 0%, #ffe6e6 100%); 
                    border-radius: 16px; 
                    padding: 30px; 
                    margin: 30px 0; 
                    border: 2px solid #ff6b6b;
                    box-shadow: 0 8px 24px rgba(255, 107, 107, 0.1);
                    position: relative;
                }
                .appointment-card::before {
                    content: "🗑️";
                    position: absolute;
                    top: -15px;
                    left: 30px;
                    background: #ff6b6b;
                    color: white;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                }
                .appointment-card h3 {
                    color: #ff6b6b;
                    margin: 0 0 20px 0;
                    font-size: 22px;
                    font-weight: 700;
                }
                .appointment-item { 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center;
                    padding: 16px 0; 
                    border-bottom: 1px solid #ffe6e6;
                }
                .appointment-item:last-child { border-bottom: none; }
                .appointment-label { 
                    font-weight: 600; 
                    color: #ff6b6b; 
                    font-size: 16px;
                }
                .appointment-value { 
                    color: #1a1a1a; 
                    font-weight: 500;
                    font-size: 16px;
                }
                .status-badge {
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
                    color: white;
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-weight: 600;
                    font-size: 14px;
                }
                .info-card { 
                    background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); 
                    border-radius: 12px; 
                    padding: 24px; 
                    margin: 30px 0; 
                    border-left: 4px solid #2196f3;
                    box-shadow: 0 4px 12px rgba(33, 150, 243, 0.1);
                }
                .info-card h4 {
                    color: #1976d2;
                    margin: 0 0 12px 0;
                    font-size: 18px;
                    font-weight: 700;
                }
                .info-card p {
                    margin: 0;
                    color: #1976d2;
                    font-size: 16px;
                    line-height: 1.6;
                }
                .cta-section {
                    text-align: center; 
                    margin: 40px 0;
                    padding: 30px;
                    background: linear-gradient(135deg, #fff5f5 0%, #ffe6e6 100%);
                    border-radius: 12px;
                }
                .cta-button { 
                    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%); 
                    color: white; 
                    padding: 18px 36px; 
                    border-radius: 50px; 
                    text-decoration: none; 
                    display: inline-block; 
                    font-weight: 600; 
                    font-size: 16px;
                    box-shadow: 0 8px 20px rgba(255, 107, 107, 0.3);
                    transition: all 0.3s ease;
                }
                .footer { 
                    background: #2c3e50; 
                    color: #ecf0f1; 
                    padding: 30px; 
                    text-align: center; 
                }
                .footer h4 {
                    font-size: 18px;
                    font-weight: 700;
                    margin-bottom: 8px;
                    color: #ffffff;
                }
                .footer p {
                    font-size: 14px;
                    margin: 4px 0;
                    opacity: 0.8;
                }
                @media (max-width: 600px) {
                    .email-container { margin: 10px; border-radius: 12px; }
                    .header, .content, .footer { padding: 20px; }
                    .header h1 { font-size: 24px; }
                    .cancel-text { font-size: 18px; }
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <div class="cancel-icon">🗑️</div>
                    <h1>Cita Cancelada</h1>
                    <p>El paciente ha cancelado su cita médica</p>
                </div>
                
                <div class="content">
                    <div class="cancel-text">
                        Dr. <strong>' . htmlspecialchars($medico->name) . '</strong>,<br>
                        El paciente ha cancelado su cita médica.
                    </div>
                    
                    <div class="appointment-card">
                        <h3>📋 Detalles de la cita cancelada</h3>
                        <div class="appointment-item">
                            <span class="appointment-label">👤 Paciente</span>
                            <span class="appointment-value">' . htmlspecialchars($paciente->name) . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📅 Fecha</span>
                            <span class="appointment-value">' . $cita->fecha_hora->format('d/m/Y') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">🕐 Hora</span>
                            <span class="appointment-value">' . $cita->fecha_hora->format('H:i') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📝 Motivo</span>
                            <span class="appointment-value">' . htmlspecialchars($cita->motivo ?? 'Consulta general') . '</span>
                        </div>
                        <div class="appointment-item">
                            <span class="appointment-label">📊 Estado</span>
                            <span class="status-badge">CANCELADA POR PACIENTE</span>
                        </div>
                    </div>

                    <div class="info-card">
                        <h4>ℹ️ Información importante</h4>
                        <p>El horario queda disponible para otros pacientes. Puedes revisar tu agenda para verificar la disponibilidad.</p>
                    </div>

                    <div class="cta-section">
                        <h3 style="color: #ff6b6b; margin-bottom: 16px;">📅 Revisar Agenda</h3>
                        <p style="color: #6c757d; margin-bottom: 20px;">
                            Verifica tu agenda médica para gestionar otros pacientes
                        </p>
                        <a href="#" class="cta-button">Ver Mi Agenda</a>
                    </div>

                    <div style="text-align: center; margin-top: 30px; padding: 20px; background: #fff5f5; border-radius: 8px;">
                        <p style="color: #ff6b6b; font-size: 14px; margin: 0;">
                            💡 <strong>Consejo:</strong> Los horarios cancelados quedan disponibles automáticamente
                        </p>
                    </div>
                </div>
                
                <div class="footer">
                    <h4>SaludPlus EPS</h4>
                    <p>Tu salud es nuestra prioridad</p>
                    <p>🏥 Sistema de Gestión Médica Profesional</p>
                    <p style="font-size: 12px; margin-top: 20px; opacity: 0.7;">
                        Este es un correo automático. Por favor no responder a este mensaje.
                    </p>
                </div>
            </div>
        </body>
        </html>';
    }

    /**
     * 🔐 Diseño HTML PROFESIONAL para correo de recuperación de contraseña
     */
    private function getPasswordRecoveryEmailHTML(User $user, string $codigoRecuperacion): string
    {
        return '
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Recuperación de Contraseña - SaludPlus EPS</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif; 
                    line-height: 1.6; 
                    color: #1a1a1a; 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 20px;
                }
                .email-container { 
                    max-width: 600px; 
                    margin: 0 auto; 
                    background: #ffffff; 
                    border-radius: 16px; 
                    overflow: hidden; 
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }
                .header { 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    color: white; 
                    padding: 40px 30px; 
                    text-align: center; 
                    position: relative;
                }
                .header::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm-20 0c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10-10-4.477-10-10z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
                }
                .lock-icon {
                    width: 80px;
                    height: 80px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 50%;
                    margin: 0 auto 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 40px;
                    position: relative;
                    z-index: 1;
                }
                .header h1 { 
                    font-size: 32px; 
                    font-weight: 700; 
                    margin: 0 0 8px 0;
                    position: relative;
                    z-index: 1;
                }
                .header p { 
                    font-size: 18px; 
                    opacity: 0.9; 
                    font-weight: 400;
                    position: relative;
                    z-index: 1;
                }
                .content { 
                    padding: 40px 30px; 
                }
                .recovery-text { 
                    font-size: 20px; 
                    color: #2c3e50; 
                    margin-bottom: 30px; 
                    line-height: 1.7;
                    text-align: center;
                }
                .code-container { 
                    background: linear-gradient(135deg, #f8f9ff 0%, #e8eaff 100%); 
                    border-radius: 16px; 
                    padding: 40px; 
                    margin: 30px 0; 
                    text-align: center; 
                    border: 3px dashed #667eea;
                    box-shadow: 0 8px 24px rgba(102, 126, 234, 0.1);
                    position: relative;
                }
                .code-container::before {
                    content: "🔐";
                    position: absolute;
                    top: -20px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: #667eea;
                    color: white;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 20px;
                }
                .code-container h3 {
                    color: #667eea;
                    margin: 0 0 20px 0;
                    font-size: 22px;
                    font-weight: 700;
                }
                .code { 
                    font-size: 48px; 
                    font-weight: 800; 
                    color: #667eea; 
                    letter-spacing: 12px; 
                    margin: 0 0 16px 0;
                    font-family: "Courier New", monospace;
                    text-shadow: 0 2px 4px rgba(102, 126, 234, 0.2);
                }
                .code-subtitle {
                    color: #6c757d;
                    font-size: 16px;
                    margin: 0;
                }
                .warning { 
                    background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%); 
                    border-radius: 12px; 
                    padding: 24px; 
                    margin: 30px 0; 
                    border: 1px solid #fdcb6e;
                    box-shadow: 0 4px 12px rgba(253, 203, 110, 0.2);
                }
                .warning h4 {
                    color: #856404;
                    margin: 0 0 16px 0;
                    font-size: 18px;
                    font-weight: 700;
                }
                .warning ul {
                    margin: 0;
                    padding-left: 20px;
                    color: #856404;
                }
                .warning li {
                    margin: 8px 0;
                    font-size: 16px;
                    line-height: 1.5;
                }
                .info-card { 
                    background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); 
                    border-radius: 12px; 
                    padding: 24px; 
                    margin: 30px 0; 
                    border-left: 4px solid #2196f3;
                    box-shadow: 0 4px 12px rgba(33, 150, 243, 0.1);
                }
                .info-card h4 {
                    color: #1976d2;
                    margin: 0 0 16px 0;
                    font-size: 18px;
                    font-weight: 700;
                }
                .info-card ol {
                    margin: 0;
                    padding-left: 20px;
                    color: #1976d2;
                }
                .info-card li {
                    margin: 8px 0;
                    font-size: 16px;
                    line-height: 1.5;
                }
                .cta-section {
                    text-align: center; 
                    margin: 40px 0;
                    padding: 30px;
                    background: linear-gradient(135deg, #f8f9ff 0%, #e8eaff 100%);
                    border-radius: 12px;
                }
                .cta-button { 
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                    color: white; 
                    padding: 18px 36px; 
                    border-radius: 50px; 
                    text-decoration: none; 
                    display: inline-block; 
                    font-weight: 600; 
                    font-size: 16px;
                    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
                    transition: all 0.3s ease;
                }
                .footer { 
                    background: #2c3e50; 
                    color: #ecf0f1; 
                    padding: 30px; 
                    text-align: center; 
                }
                .footer h4 {
                    font-size: 18px;
                    font-weight: 700;
                    margin-bottom: 8px;
                    color: #ffffff;
                }
                .footer p {
                    font-size: 14px;
                    margin: 4px 0;
                    opacity: 0.8;
                }
                @media (max-width: 600px) {
                    .email-container { margin: 10px; border-radius: 12px; }
                    .header, .content, .footer { padding: 20px; }
                    .header h1 { font-size: 24px; }
                    .recovery-text { font-size: 18px; }
                    .code { font-size: 36px; letter-spacing: 8px; }
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <div class="lock-icon">🔐</div>
                    <h1>Recuperación de Contraseña</h1>
                    <p>Código de verificación de seguridad</p>
                </div>
                
                <div class="content">
                    <div class="recovery-text">
                        Hola <strong>' . htmlspecialchars($user->name) . '</strong>,<br>
                        Has solicitado recuperar tu contraseña en SaludPlus EPS.
                    </div>
                    
                    <div class="code-container">
                        <h3>Tu código de recuperación es:</h3>
                        <div class="code">' . $codigoRecuperacion . '</div>
                        <p class="code-subtitle">Ingresa este código en la aplicación móvil</p>
                    </div>

                    <div class="warning">
                        <h4>⚠️ Información importante de seguridad</h4>
                        <ul>
                            <li>Este código expira en <strong>15 minutos</strong></li>
                            <li>No compartas este código con nadie</li>
                            <li>Si no solicitaste este código, ignora este correo</li>
                            <li>Nuestro equipo nunca te pedirá este código por teléfono</li>
                        </ul>
                    </div>

                    <div class="info-card">
                        <h4>📱 Pasos para recuperar tu contraseña</h4>
                        <ol>
                            <li>Ingresa el código en la aplicación móvil</li>
                            <li>Crea una nueva contraseña segura</li>
                            <li>Confirma tu nueva contraseña</li>
                            <li>Inicia sesión con tus nuevas credenciales</li>
                        </ol>
                    </div>

                    <div class="cta-section">
                        <h3 style="color: #667eea; margin-bottom: 16px;">🚀 ¿Listo para continuar?</h3>
                        <p style="color: #6c757d; margin-bottom: 20px;">
                            Usa el código para completar la recuperación de tu contraseña
                        </p>
                        <a href="#" class="cta-button">Recuperar Contraseña</a>
                    </div>

                    <div style="text-align: center; margin-top: 30px; padding: 20px; background: #f8f9ff; border-radius: 8px;">
                        <p style="color: #667eea; font-size: 14px; margin: 0;">
                            💡 <strong>Consejo:</strong> Usa una contraseña fuerte con letras, números y símbolos
                        </p>
                    </div>
                </div>
                
                <div class="footer">
                    <h4>SaludPlus EPS</h4>
                    <p>Tu salud es nuestra prioridad</p>
                    <p>🏥 Sistema de Gestión Médica Profesional</p>
                    <p style="font-size: 12px; margin-top: 20px; opacity: 0.7;">
                        Fecha de solicitud: ' . date('d/m/Y H:i') . ' | Este es un correo automático. Por favor no responder.
                    </p>
                </div>
            </div>
        </body>
        </html>';
    }
}

