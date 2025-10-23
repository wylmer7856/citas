<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Configuración del Sistema de Notificaciones y Correos
    |--------------------------------------------------------------------------
    */

    // Configuración de notificaciones push
    'notifications' => [
        'enabled' => env('NOTIFICATIONS_ENABLED', true),
        'expo' => [
            'push_api_url' => env('EXPO_PUSH_API_URL', 'https://exp.host/--/api/v2/push/send'),
            'project_id' => env('EXPO_PROJECT_ID'),
            'timeout' => env('EXPO_TIMEOUT', 30),
        ],
        'defaults' => [
            'sound' => env('NOTIFICATION_SOUND', 'default'),
            'vibration' => env('NOTIFICATION_VIBRATION', true),
            'badge' => env('NOTIFICATION_BADGE', true),
            'priority' => env('NOTIFICATION_PRIORITY', 'high'),
        ],
    ],

    // Configuración de correos electrónicos
    'email' => [
        'enabled' => env('MAIL_ENABLED', true),
        'defaults' => [
            'from_name' => env('MAIL_FROM_NAME', 'Sistema de Citas EPS'),
            'from_address' => env('MAIL_FROM_ADDRESS', 'noreply@citaseps.com'),
        ],
        'templates' => [
            'welcome' => [
                'subject' => '¡Bienvenido/a al Sistema de Citas EPS!',
                'variables' => ['usuario_nombre', 'tipo_usuario', 'fecha_registro', 'sistema_nombre'],
            ],
            'cita_created' => [
                'subject' => 'Confirmación de Cita Solicitada',
                'variables' => ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo', 'estado'],
            ],
            'cita_accepted' => [
                'subject' => '✅ Cita Confirmada',
                'variables' => ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo', 'estado'],
            ],
            'cita_rejected' => [
                'subject' => '❌ Cita Rechazada',
                'variables' => ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo_rechazo', 'estado'],
            ],
            'cita_modified' => [
                'subject' => '🔄 Cita Modificada',
                'variables' => ['paciente_nombre', 'medico_nombre', 'fecha_hora_anterior', 'fecha_hora_nueva', 'motivo', 'estado'],
            ],
            'cita_cancelled' => [
                'subject' => '🗑️ Cita Cancelada',
                'variables' => ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo_cancelacion', 'estado'],
            ],
            'cita_reminder' => [
                'subject' => '⏰ Recordatorio de Cita',
                'variables' => ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo', 'dias_restantes'],
            ],
            'password_recovery' => [
                'subject' => '🔐 Código de Recuperación de Contraseña',
                'variables' => ['usuario_nombre', 'codigo_recuperacion', 'fecha_expiracion', 'sistema_nombre'],
            ],
            'monthly_summary' => [
                'subject' => '📊 Resumen Mensual',
                'variables' => ['usuario_nombre', 'mes', 'estadisticas'],
            ],
        ],
    ],

    // Configuración de recuperación de contraseña
    'password_recovery' => [
        'enabled' => env('PASSWORD_RECOVERY_ENABLED', true),
        'code_length' => env('PASSWORD_RECOVERY_CODE_LENGTH', 6),
        'expiration_minutes' => env('PASSWORD_RECOVERY_EXPIRATION_MINUTES', 15),
        'max_attempts' => env('PASSWORD_RECOVERY_MAX_ATTEMPTS', 3),
        'rate_limit' => env('PASSWORD_RECOVERY_RATE_LIMIT', 5), // intentos por hora
    ],

    // Configuración de recordatorios
    'reminders' => [
        'enabled' => env('REMINDERS_ENABLED', true),
        'cita_reminder_hours' => env('CITA_REMINDER_HOURS', 24),
        'max_reminder_days' => env('MAX_REMINDER_DAYS', 7),
        'batch_size' => env('REMINDER_BATCH_SIZE', 100),
    ],

    // Configuración de límites
    'limits' => [
        'max_notifications_per_user' => env('MAX_NOTIFICATIONS_PER_USER', 100),
        'max_emails_per_hour' => env('MAX_EMAILS_PER_HOUR', 50),
        'max_device_tokens_per_user' => env('MAX_DEVICE_TOKENS_PER_USER', 5),
        'notification_cache_ttl' => env('NOTIFICATION_CACHE_TTL', 300), // 5 minutos
    ],

    // Configuración de colores para notificaciones
    'colors' => [
        'success' => '#34C759',
        'error' => '#FF3B30',
        'warning' => '#FF9500',
        'info' => '#007AFF',
        'neutral' => '#8E8E93',
    ],

    // Configuración de tipos de notificaciones
    'notification_types' => [
        'cita_created' => 'cita_created',
        'cita_accepted' => 'cita_accepted',
        'cita_rejected' => 'cita_rejected',
        'cita_modified' => 'cita_modified',
        'cita_cancelled' => 'cita_cancelled',
        'cita_reminder' => 'cita_reminder',
        'password_recovery' => 'password_recovery',
        'welcome' => 'welcome',
        'monthly_summary' => 'monthly_summary',
        'test' => 'test',
    ],

    // Configuración de estados de citas
    'cita_states' => [
        'pendiente' => 'PENDIENTE',
        'confirmada' => 'CONFIRMADA',
        'rechazada' => 'RECHAZADA',
        'modificada' => 'MODIFICADA',
        'cancelada' => 'CANCELADA',
    ],

    // Configuración de roles de usuario
    'user_roles' => [
        'admin' => 'ADMIN',
        'medico' => 'MEDICO',
        'paciente' => 'PACIENTE',
    ],

    // Configuración de mensajes por defecto
    'messages' => [
        'notifications' => [
            'cita_created' => 'Nueva cita solicitada',
            'cita_accepted' => 'Tu cita ha sido confirmada',
            'cita_rejected' => 'Tu cita ha sido rechazada',
            'cita_modified' => 'Tu cita ha sido modificada',
            'cita_cancelled' => 'Tu cita ha sido cancelada',
            'cita_reminder' => 'Recordatorio de cita',
            'password_recovery' => 'Código de recuperación',
            'welcome' => 'Bienvenido al sistema',
        ],
        'errors' => [
            'permissions_denied' => 'Permisos de notificación denegados',
            'email_invalid' => 'Correo electrónico inválido',
            'code_invalid' => 'Código inválido o expirado',
            'password_weak' => 'La contraseña debe tener al menos 8 caracteres',
            'network_error' => 'Error de conexión',
            'server_error' => 'Error interno del servidor',
        ],
        'success' => [
            'notification_sent' => 'Notificación enviada correctamente',
            'email_sent' => 'Correo enviado correctamente',
            'settings_updated' => 'Configuración actualizada',
            'password_updated' => 'Contraseña actualizada correctamente',
            'code_sent' => 'Código enviado correctamente',
        ],
    ],

    // Configuración de validación
    'validation' => [
        'email_regex' => '/^[^\s@]+@[^\s@]+\.[^\s@]+$/',
        'password_min_length' => 8,
        'code_length' => 6,
        'name_min_length' => 2,
        'name_max_length' => 50,
    ],

    // Configuración de logging
    'logging' => [
        'enabled' => env('NOTIFICATION_LOGGING_ENABLED', true),
        'log_notifications' => env('LOG_NOTIFICATIONS', true),
        'log_emails' => env('LOG_EMAILS', true),
        'log_api_calls' => env('LOG_API_CALLS', true),
        'log_level' => env('NOTIFICATION_LOG_LEVEL', 'info'),
    ],

    // Configuración de queue (para procesamiento asíncrono)
    'queue' => [
        'enabled' => env('NOTIFICATION_QUEUE_ENABLED', false),
        'queue_name' => env('NOTIFICATION_QUEUE_NAME', 'notifications'),
        'retry_attempts' => env('NOTIFICATION_RETRY_ATTEMPTS', 3),
        'retry_delay' => env('NOTIFICATION_RETRY_DELAY', 60), // segundos
    ],

    // Configuración de cache
    'cache' => [
        'enabled' => env('NOTIFICATION_CACHE_ENABLED', true),
        'ttl' => env('NOTIFICATION_CACHE_TTL', 300), // 5 minutos
        'prefix' => env('NOTIFICATION_CACHE_PREFIX', 'notification_'),
    ],

    // Configuración de rate limiting
    'rate_limiting' => [
        'enabled' => env('NOTIFICATION_RATE_LIMITING_ENABLED', true),
        'max_attempts' => env('NOTIFICATION_RATE_LIMIT_MAX_ATTEMPTS', 60),
        'decay_minutes' => env('NOTIFICATION_RATE_LIMIT_DECAY_MINUTES', 1),
    ],

    // Configuración de debugging
    'debug' => [
        'enabled' => env('NOTIFICATION_DEBUG_ENABLED', env('APP_DEBUG', false)),
        'log_payloads' => env('NOTIFICATION_LOG_PAYLOADS', false),
        'log_responses' => env('NOTIFICATION_LOG_RESPONSES', false),
    ],
];




