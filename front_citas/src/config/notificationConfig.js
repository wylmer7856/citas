// Configuración del Sistema de Notificaciones y Correos
export const NOTIFICATION_CONFIG = {
  // Configuración de Expo Push Notifications
  EXPO: {
    PROJECT_ID: 'tu-project-id-aqui', // Reemplazar con tu Project ID de Expo
    PUSH_API_URL: 'https://exp.host/--/api/v2/push/send',
  },

  // Configuración de notificaciones locales
  LOCAL_NOTIFICATIONS: {
    DEFAULT_SOUND: true,
    DEFAULT_VIBRATION: true,
    DEFAULT_BADGE: true,
    PRIORITY: 'high',
  },

  // Configuración de recordatorios
  REMINDERS: {
    CITA_REMINDER_HOURS: 24, // Horas antes de la cita para recordatorio
    MAX_REMINDER_DAYS: 7,    // Máximo días para programar recordatorio
  },

  // Configuración de recuperación de contraseña
  PASSWORD_RECOVERY: {
    CODE_LENGTH: 6,
    EXPIRATION_MINUTES: 15,
    MAX_ATTEMPTS: 3,
  },

  // Configuración de correos
  EMAIL: {
    DEFAULT_FROM_NAME: 'Sistema de Citas EPS',
    DEFAULT_FROM_EMAIL: 'noreply@citaseps.com',
    TEMPLATES: {
      WELCOME: 'welcome',
      CITA_CREATED: 'cita_created',
      CITA_ACCEPTED: 'cita_accepted',
      CITA_REJECTED: 'cita_rejected',
      CITA_MODIFIED: 'cita_modified',
      CITA_CANCELLED: 'cita_cancelled',
      CITA_REMINDER: 'cita_reminder',
      PASSWORD_RECOVERY: 'password_recovery',
      MONTHLY_SUMMARY: 'monthly_summary',
    },
  },

  // Configuración de API
  API: {
    BASE_URL: 'http://192.168.0.4:8000/api', // IP local correcta
    ENDPOINTS: {
      NOTIFICATIONS: {
        SETTINGS: '/notifications/settings',
        SEND_PUSH: '/notifications/send-push',
        SEND_EMAIL: '/notifications/send-email',
        CITA_CREATED: '/notifications/cita-created',
        CITA_ACCEPTED: '/notifications/cita-accepted',
        CITA_REJECTED: '/notifications/cita-rejected',
        CITA_MODIFIED: '/notifications/cita-modified',
        CITA_CANCELLED: '/notifications/cita-cancelled',
      },
      PASSWORD_RECOVERY: {
        SEND_CODE: '/password-recovery/send-code',
        VERIFY_CODE: '/password-recovery/verify-code',
        UPDATE_PASSWORD: '/password-recovery/update-password',
      },
    },
  },

  // Configuración de almacenamiento local
  STORAGE_KEYS: {
    NOTIFICATION_SETTINGS: 'notification_settings',
    DEVICE_TOKEN: 'device_token',
    EMAIL_CONFIG: 'email_config',
    EMAIL_TEMPLATES: 'email_templates',
  },

  // Configuración de debugging
  DEBUG: {
    ENABLED: __DEV__, // Solo en desarrollo
    LOG_NOTIFICATIONS: true,
    LOG_EMAILS: true,
    LOG_API_CALLS: true,
  },
};

// Configuración de tipos de notificaciones
export const NOTIFICATION_TYPES = {
  CITA_CREATED: 'cita_created',
  CITA_ACCEPTED: 'cita_accepted',
  CITA_REJECTED: 'cita_rejected',
  CITA_MODIFIED: 'cita_modified',
  CITA_CANCELLED: 'cita_cancelled',
  CITA_REMINDER: 'cita_reminder',
  PASSWORD_RECOVERY: 'password_recovery',
  WELCOME: 'welcome',
  MONTHLY_SUMMARY: 'monthly_summary',
  TEST: 'test',
};

// Configuración de estados de citas
export const CITA_STATES = {
  PENDIENTE: 'PENDIENTE',
  CONFIRMADA: 'CONFIRMADA',
  RECHAZADA: 'RECHAZADA',
  MODIFICADA: 'MODIFICADA',
  CANCELADA: 'CANCELADA',
};

// Configuración de roles de usuario
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  MEDICO: 'MEDICO',
  PACIENTE: 'PACIENTE',
};

// Configuración de colores para notificaciones
export const NOTIFICATION_COLORS = {
  SUCCESS: '#34C759',
  ERROR: '#FF3B30',
  WARNING: '#FF9500',
  INFO: '#007AFF',
  NEUTRAL: '#8E8E93',
};

// Configuración de sonidos de notificaciones
export const NOTIFICATION_SOUNDS = {
  DEFAULT: 'default',
  SUCCESS: 'success.wav',
  ERROR: 'error.wav',
  WARNING: 'warning.wav',
  INFO: 'info.wav',
};

// Configuración de vibración
export const VIBRATION_PATTERNS = {
  DEFAULT: [0, 250],
  SUCCESS: [0, 100, 50, 100],
  ERROR: [0, 500],
  WARNING: [0, 200, 100, 200],
  INFO: [0, 150],
};

// Configuración de tiempo de expiración
export const EXPIRATION_TIMES = {
  PASSWORD_RECOVERY_CODE: 15 * 60 * 1000, // 15 minutos en milisegundos
  DEVICE_TOKEN_REFRESH: 24 * 60 * 60 * 1000, // 24 horas en milisegundos
  NOTIFICATION_CACHE: 5 * 60 * 1000, // 5 minutos en milisegundos
};

// Configuración de límites
export const LIMITS = {
  MAX_NOTIFICATIONS_PER_USER: 100,
  MAX_EMAILS_PER_HOUR: 50,
  MAX_PASSWORD_RECOVERY_ATTEMPTS: 3,
  MAX_DEVICE_TOKENS_PER_USER: 5,
};

// Configuración de validación
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 8,
  CODE_LENGTH: 6,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
};

// Configuración de mensajes por defecto
export const DEFAULT_MESSAGES = {
  NOTIFICATIONS: {
    CITA_CREATED: 'Nueva cita solicitada',
    CITA_ACCEPTED: 'Tu cita ha sido confirmada',
    CITA_REJECTED: 'Tu cita ha sido rechazada',
    CITA_MODIFIED: 'Tu cita ha sido modificada',
    CITA_CANCELLED: 'Tu cita ha sido cancelada',
    CITA_REMINDER: 'Recordatorio de cita',
    PASSWORD_RECOVERY: 'Código de recuperación',
    WELCOME: 'Bienvenido al sistema',
  },
  ERRORS: {
    PERMISSIONS_DENIED: 'Permisos de notificación denegados',
    EMAIL_INVALID: 'Correo electrónico inválido',
    CODE_INVALID: 'Código inválido o expirado',
    PASSWORD_WEAK: 'La contraseña debe tener al menos 8 caracteres',
    NETWORK_ERROR: 'Error de conexión',
    SERVER_ERROR: 'Error interno del servidor',
  },
  SUCCESS: {
    NOTIFICATION_SENT: 'Notificación enviada correctamente',
    EMAIL_SENT: 'Correo enviado correctamente',
    SETTINGS_UPDATED: 'Configuración actualizada',
    PASSWORD_UPDATED: 'Contraseña actualizada correctamente',
    CODE_SENT: 'Código enviado correctamente',
  },
};

// Configuración de plantillas de correo por defecto
export const EMAIL_TEMPLATES = {
  WELCOME: {
    SUBJECT: '¡Bienvenido/a al Sistema de Citas EPS!',
    VARIABLES: ['usuario_nombre', 'tipo_usuario', 'fecha_registro', 'sistema_nombre'],
  },
  CITA_CREATED: {
    SUBJECT: 'Confirmación de Cita Solicitada',
    VARIABLES: ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo', 'estado'],
  },
  CITA_ACCEPTED: {
    SUBJECT: '✅ Cita Confirmada',
    VARIABLES: ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo', 'estado'],
  },
  CITA_REJECTED: {
    SUBJECT: '❌ Cita Rechazada',
    VARIABLES: ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo_rechazo', 'estado'],
  },
  CITA_MODIFIED: {
    SUBJECT: '🔄 Cita Modificada',
    VARIABLES: ['paciente_nombre', 'medico_nombre', 'fecha_hora_anterior', 'fecha_hora_nueva', 'motivo', 'estado'],
  },
  CITA_CANCELLED: {
    SUBJECT: '🗑️ Cita Cancelada',
    VARIABLES: ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo_cancelacion', 'estado'],
  },
  CITA_REMINDER: {
    SUBJECT: '⏰ Recordatorio de Cita',
    VARIABLES: ['paciente_nombre', 'medico_nombre', 'fecha_hora', 'motivo', 'dias_restantes'],
  },
  PASSWORD_RECOVERY: {
    SUBJECT: '🔐 Código de Recuperación de Contraseña',
    VARIABLES: ['usuario_nombre', 'codigo_recuperacion', 'fecha_expiracion', 'sistema_nombre'],
  },
  MONTHLY_SUMMARY: {
    SUBJECT: '📊 Resumen Mensual',
    VARIABLES: ['usuario_nombre', 'mes', 'estadisticas'],
  },
};

export default NOTIFICATION_CONFIG;
