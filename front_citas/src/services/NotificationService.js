import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * 🔔 SERVICIO DE NOTIFICACIONES PARA SALUDPLUS EPS
 * Servicio simple para usar directamente en la aplicación
 */
class NotificationService {
  
  static initialized = false;

  /**
   * 🚀 Inicializar el servicio
   */
  static async initialize() {
    try {
      if (this.initialized) return true;

      console.log('🔔 Inicializando servicio de notificaciones...');

      // Configurar el manejador de notificaciones
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

      // Solicitar permisos
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        console.log('❌ Permisos de notificación denegados');
        return false;
      }

      // Configurar canales para Android
      if (Platform.OS === 'android') {
        await this.configureAndroidChannels();
      }

      this.initialized = true;
      console.log('✅ Servicio de notificaciones inicializado');
      return true;

    } catch (error) {
      console.error('❌ Error inicializando servicio:', error);
      return false;
    }
  }

  /**
   * 🔐 Solicitar permisos
   */
  static async requestPermissions() {
    try {
      if (!Device.isDevice) {
        console.log('⚠️ Las notificaciones solo funcionan en dispositivos físicos');
        return false;
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('❌ Permisos de notificación denegados');
        return false;
      }

      console.log('✅ Permisos de notificación concedidos');
      return true;

    } catch (error) {
      console.error('❌ Error solicitando permisos:', error);
      return false;
    }
  }

  /**
   * 📱 Configurar canales de Android
   */
  static async configureAndroidChannels() {
    try {
      if (Platform.OS !== 'android') return;

      // Canal principal
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Notificaciones SaludPlus',
        description: 'Notificaciones principales de SaludPlus EPS',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2196F3',
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
      });

      console.log('✅ Canales de Android configurados');

    } catch (error) {
      console.error('❌ Error configurando canales de Android:', error);
    }
  }

  /**
   * 🔔 Enviar notificación
   */
  static async sendNotification(title, body, data = {}) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      console.log('🔔 Enviando notificación:', title);

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: body,
          data: {
            ...data,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'default',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación enviada con ID: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error enviando notificación:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE CITAS ===
  // ========================================

  /**
   * 📅 Notificación de cita creada
   */
  static async notifyCitaCreated(pacienteNombre, medicoNombre, fechaHora, motivo) {
    try {
      return await this.sendNotification(
        '📅 Nueva Cita Solicitada',
        `${pacienteNombre} ha solicitado una cita con Dr. ${medicoNombre} para ${this.formatDate(fechaHora)} - ${motivo}`,
        {
          type: 'cita_created',
          pacienteNombre,
          medicoNombre,
          fechaHora,
          motivo,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de cita creada:', error);
      throw error;
    }
  }

  /**
   * ✅ Notificación de cita confirmada
   */
  static async notifyCitaConfirmed(pacienteNombre, medicoNombre, fechaHora, motivo) {
    try {
      return await this.sendNotification(
        '✅ Cita Confirmada',
        `Tu cita con Dr. ${medicoNombre} ha sido confirmada para el ${this.formatDate(fechaHora)} - ${motivo}`,
        {
          type: 'cita_confirmed',
          pacienteNombre,
          medicoNombre,
          fechaHora,
          motivo,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de cita confirmada:', error);
      throw error;
    }
  }

  /**
   * ❌ Notificación de cita rechazada
   */
  static async notifyCitaRejected(pacienteNombre, medicoNombre, fechaHora, motivoRechazo) {
    try {
      return await this.sendNotification(
        '❌ Cita Rechazada',
        `Tu cita del ${this.formatDate(fechaHora)} ha sido rechazada. Motivo: ${motivoRechazo}`,
        {
          type: 'cita_rejected',
          pacienteNombre,
          medicoNombre,
          fechaHora,
          motivoRechazo,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de cita rechazada:', error);
      throw error;
    }
  }

  /**
   * 🗑️ Notificación de cita cancelada
   */
  static async notifyCitaCancelled(pacienteNombre, medicoNombre, fechaHora, motivoCancelacion) {
    try {
      return await this.sendNotification(
        '🗑️ Cita Cancelada',
        `Tu cita del ${this.formatDate(fechaHora)} ha sido cancelada. Motivo: ${motivoCancelacion}`,
        {
          type: 'cita_cancelled',
          pacienteNombre,
          medicoNombre,
          fechaHora,
          motivoCancelacion,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de cita cancelada:', error);
      throw error;
    }
  }

  /**
   * ⏰ Notificación de recordatorio de cita
   */
  static async notifyCitaReminder(pacienteNombre, medicoNombre, fechaHora, motivo, horasAntes = 2) {
    try {
      return await this.sendNotification(
        '⏰ Recordatorio de Cita',
        `Tienes una cita en ${horasAntes} horas con Dr. ${medicoNombre} para ${motivo}`,
        {
            type: 'cita_reminder',
          pacienteNombre,
          medicoNombre,
          fechaHora,
          motivo,
          horasAntes,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando recordatorio de cita:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE SEGURIDAD ===
  // ========================================

  /**
   * 🔐 Notificación de código de recuperación
   */
  static async notifyPasswordRecovery(usuarioNombre, codigoRecuperacion) {
    try {
      return await this.sendNotification(
        '🔐 Código de Recuperación',
        `Hola ${usuarioNombre}, tu código de recuperación es: ${codigoRecuperacion}. Expira en 15 minutos.`,
        {
          type: 'password_recovery',
          usuarioNombre,
          codigoRecuperacion,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de recuperación:', error);
      throw error;
    }
  }

  /**
   * 🔒 Notificación de cambio de contraseña
   */
  static async notifyPasswordChanged(usuarioNombre, dispositivo) {
    try {
      return await this.sendNotification(
        '🔒 Contraseña Cambiada',
        `Hola ${usuarioNombre}, tu contraseña ha sido cambiada desde ${dispositivo}`,
        {
          type: 'password_changed',
          usuarioNombre,
          dispositivo,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de cambio de contraseña:', error);
      throw error;
    }
  }

  /**
   * 🚨 Notificación de inicio de sesión
   */
  static async notifyLogin(usuarioNombre, dispositivo, ubicacion) {
    try {
      return await this.sendNotification(
        '🔐 Inicio de Sesión Detectado',
        `Hola ${usuarioNombre}, se detectó un inicio de sesión desde ${dispositivo}${ubicacion ? ` en ${ubicacion}` : ''}`,
        {
          type: 'login',
          usuarioNombre,
          dispositivo,
          ubicacion,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de login:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE USUARIOS ===
  // ========================================

  /**
   * 👤 Notificación de registro de usuario
   */
  static async notifyUserRegistration(usuarioNombre, tipoUsuario) {
    try {
      return await this.sendNotification(
        '🎉 ¡Bienvenido a SaludPlus EPS!',
        `Hola ${usuarioNombre}, tu cuenta de ${tipoUsuario} está lista. ¡Comienza a usar la aplicación!`,
        {
          type: 'user_registration',
          usuarioNombre,
          tipoUsuario,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de registro:', error);
      throw error;
    }
  }

  /**
   * ✏️ Notificación de actualización de perfil
   */
  static async notifyProfileUpdate(usuarioNombre, cambios) {
    try {
      return await this.sendNotification(
        '✏️ Perfil Actualizado',
        `Hola ${usuarioNombre}, tu perfil ha sido actualizado. Cambios: ${cambios.join(', ')}`,
        {
          type: 'profile_update',
          usuarioNombre,
          cambios,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de actualización:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE ADMINISTRACIÓN ===
  // ========================================

  /**
   * 👑 Notificación de administrador
   */
  static async notifyAdmin(titulo, mensaje, adminNombre) {
    try {
      return await this.sendNotification(
        `👑 ${titulo}`,
        `${mensaje} - Enviado por ${adminNombre}`,
        {
          type: 'admin',
          titulo,
          mensaje,
          adminNombre,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de admin:', error);
      throw error;
    }
  }

  /**
   * 🔧 Notificación de mantenimiento
   */
  static async notifyMaintenance(titulo, descripcion, fechaInicio, fechaFin) {
    try {
      return await this.sendNotification(
        '🔧 Mantenimiento del Sistema',
        `${titulo}: ${descripcion}. Programado del ${this.formatDate(fechaInicio)} al ${this.formatDate(fechaFin)}`,
        {
          type: 'maintenance',
          titulo,
          descripcion,
          fechaInicio,
          fechaFin,
        }
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de mantenimiento:', error);
      throw error;
    }
  }

  // ========================================
  // === FUNCIONES AUXILIARES ===
  // ========================================

  /**
   * 📅 Formatear fecha para mostrar
   */
  static formatDate(dateString) {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return dateString;
    }
  }

  /**
   * 🗑️ Cancelar todas las notificaciones
   */
  static async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('✅ Todas las notificaciones canceladas');
      return true;

    } catch (error) {
      console.error('❌ Error cancelando todas las notificaciones:', error);
      return false;
    }
  }

  /**
   * 📋 Obtener notificaciones programadas
   */
  static async getScheduledNotifications() {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      console.log(`📋 Notificaciones programadas: ${notifications.length}`);
      return notifications;

    } catch (error) {
      console.error('❌ Error obteniendo notificaciones programadas:', error);
      return [];
    }
  }
}

export default NotificationService;