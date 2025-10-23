import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * 🔔 SISTEMA DE NOTIFICACIONES VISIBLES PARA EXPO GO
 * Notificaciones que SÍ se ven en el dispositivo
 */
class VisibleNotificationService {
  
  static initialized = false;

  /**
   * 🚀 Inicializar el servicio de notificaciones
   */
  static async initialize() {
    try {
      console.log('🔔 Inicializando notificaciones visibles...');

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

      // Configurar categorías para iOS
      if (Platform.OS === 'ios') {
        await this.configureiOSCategories();
      }

      this.initialized = true;
      console.log('✅ Notificaciones visibles inicializadas');
      return true;

    } catch (error) {
      console.error('❌ Error inicializando notificaciones:', error);
      return false;
    }
  }

  /**
   * 🔐 Solicitar permisos de notificación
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

      // Canal de citas
      await Notifications.setNotificationChannelAsync('citas', {
        name: 'Citas Médicas',
        description: 'Notificaciones de citas médicas',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4CAF50',
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
      });

      // Canal de seguridad
      await Notifications.setNotificationChannelAsync('security', {
        name: 'Seguridad',
        description: 'Notificaciones de seguridad',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 100, 100, 100],
        lightColor: '#F44336',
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
   * 🍎 Configurar categorías de iOS
   */
  static async configureiOSCategories() {
    try {
      if (Platform.OS !== 'ios') return;

      // Categoría principal
      await Notifications.setNotificationCategoryAsync('DEFAULT', [
        {
          identifier: 'VIEW',
          buttonTitle: 'Ver',
          options: { isDestructive: false, isAuthenticationRequired: false },
        },
        {
          identifier: 'REPLY',
          buttonTitle: 'Responder',
          options: { isDestructive: false, isAuthenticationRequired: false },
        },
      ]);

      // Categoría de citas
      await Notifications.setNotificationCategoryAsync('CITAS', [
        {
          identifier: 'CONFIRM',
          buttonTitle: 'Confirmar',
          options: { isDestructive: false, isAuthenticationRequired: false },
        },
        {
          identifier: 'CANCEL',
          buttonTitle: 'Cancelar',
          options: { isDestructive: true, isAuthenticationRequired: false },
        },
        {
          identifier: 'VIEW',
          buttonTitle: 'Ver Cita',
          options: { isDestructive: false, isAuthenticationRequired: false },
        },
      ]);

      console.log('✅ Categorías de iOS configuradas');

    } catch (error) {
      console.error('❌ Error configurando categorías de iOS:', error);
    }
  }

  /**
   * 🔔 Enviar notificación visible
   */
  static async sendVisibleNotification({
    title,
    body,
    data = {},
    channelId = 'default',
    categoryIdentifier = 'DEFAULT',
    sound = 'default',
    priority = Notifications.AndroidNotificationPriority.HIGH,
  }) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      console.log('🔔 Enviando notificación visible...');
      console.log('Título:', title);
      console.log('Cuerpo:', body);
      console.log('Canal:', channelId);

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: body,
          data: {
            ...data,
            timestamp: Date.now(),
          },
          sound: sound,
          priority: priority,
          channelId: channelId,
          categoryIdentifier: categoryIdentifier,
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación visible enviada con ID: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error enviando notificación visible:', error);
      throw error;
    }
  }

  /**
   * 🧪 Notificación de prueba simple
   */
  static async sendTestNotification() {
    try {
      return await this.sendVisibleNotification({
        title: '🧪 Notificación de Prueba',
        body: 'Esta es una notificación de prueba de SaludPlus EPS. ¡Deberías verla ahora!',
        data: {
          type: 'test',
          timestamp: Date.now(),
        },
        channelId: 'default',
        categoryIdentifier: 'DEFAULT',
      });
    } catch (error) {
      console.error('❌ Error enviando notificación de prueba:', error);
      throw error;
    }
  }

  /**
   * 📅 Notificación de cita
   */
  static async sendCitaNotification({
    pacienteNombre,
    medicoNombre,
    fechaHora,
    motivo,
    tipo = 'created',
  }) {
    try {
      let title, body;

      switch (tipo) {
        case 'created':
          title = '📅 Nueva Cita Solicitada';
          body = `${pacienteNombre} ha solicitado una cita con Dr. ${medicoNombre} para ${this.formatDate(fechaHora)} - ${motivo}`;
          break;
        case 'confirmed':
          title = '✅ Cita Confirmada';
          body = `Tu cita con Dr. ${medicoNombre} ha sido confirmada para el ${this.formatDate(fechaHora)}`;
          break;
        case 'cancelled':
          title = '❌ Cita Cancelada';
          body = `Tu cita del ${this.formatDate(fechaHora)} ha sido cancelada`;
          break;
        case 'reminder':
          title = '⏰ Recordatorio de Cita';
          body = `Tienes una cita en 2 horas con Dr. ${medicoNombre} para ${motivo}`;
          break;
        default:
          title = '📅 Notificación de Cita';
          body = `Información sobre tu cita con Dr. ${medicoNombre}`;
      }

      return await this.sendVisibleNotification({
        title: title,
        body: body,
        data: {
          type: 'cita',
          subtipo: tipo,
          pacienteNombre,
          medicoNombre,
          fechaHora,
          motivo,
        },
        channelId: 'citas',
        categoryIdentifier: 'CITAS',
      });

    } catch (error) {
      console.error('❌ Error enviando notificación de cita:', error);
      throw error;
    }
  }

  /**
   * 🔐 Notificación de seguridad
   */
  static async sendSecurityNotification({
    tipo,
    usuarioNombre,
    dispositivo,
    ubicacion,
    codigoRecuperacion,
  }) {
    try {
      let title, body;

      switch (tipo) {
        case 'login':
          title = '🔐 Inicio de Sesión Detectado';
          body = `Hola ${usuarioNombre}, se detectó un inicio de sesión desde ${dispositivo}${ubicacion ? ` en ${ubicacion}` : ''}`;
          break;
        case 'password_recovery':
          title = '🔑 Código de Recuperación';
          body = `Tu código de recuperación es: ${codigoRecuperacion}. Expira en 15 minutos.`;
          break;
        case 'password_changed':
          title = '🔒 Contraseña Cambiada';
          body = `Hola ${usuarioNombre}, tu contraseña ha sido cambiada desde ${dispositivo}`;
          break;
        default:
          title = '🔐 Notificación de Seguridad';
          body = `Información de seguridad para ${usuarioNombre}`;
      }

      return await this.sendVisibleNotification({
        title: title,
        body: body,
        data: {
          type: 'security',
          subtipo: tipo,
          usuarioNombre,
          dispositivo,
          ubicacion,
          codigoRecuperacion,
        },
        channelId: 'security',
        categoryIdentifier: 'DEFAULT',
      });

    } catch (error) {
      console.error('❌ Error enviando notificación de seguridad:', error);
      throw error;
    }
  }

  /**
   * 👑 Notificación de administrador
   */
  static async sendAdminNotification({
    titulo,
    mensaje,
    adminNombre,
    tipo = 'info',
  }) {
    try {
      const tipoEmojis = {
        info: 'ℹ️',
        warning: '⚠️',
        success: '✅',
        error: '❌',
      };

      const emoji = tipoEmojis[tipo] || 'ℹ️';

      return await this.sendVisibleNotification({
        title: `${emoji} ${titulo}`,
        body: `${mensaje} - Enviado por ${adminNombre}`,
        data: {
          type: 'admin',
          subtipo: tipo,
          adminNombre,
        },
        channelId: 'default',
        categoryIdentifier: 'DEFAULT',
      });

    } catch (error) {
      console.error('❌ Error enviando notificación de administrador:', error);
      throw error;
    }
  }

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
   * 🗑️ Cancelar notificación específica
   */
  static async cancelNotification(notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log(`✅ Notificación cancelada: ${notificationId}`);
      return true;

    } catch (error) {
      console.error('❌ Error cancelando notificación:', error);
      return false;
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

  /**
   * 🔔 Obtener notificaciones recibidas
   */
  static async getReceivedNotifications() {
    try {
      const notifications = await Notifications.getPresentedNotificationsAsync();
      console.log(`🔔 Notificaciones recibidas: ${notifications.length}`);
      return notifications;

    } catch (error) {
      console.error('❌ Error obteniendo notificaciones recibidas:', error);
      return [];
    }
  }

  /**
   * 🔔 Obtener notificaciones recibidas
   */
  static async getReceivedNotifications() {
    try {
      const notifications = await Notifications.getPresentedNotificationsAsync();
      console.log(`🔔 Notificaciones recibidas: ${notifications.length}`);
      return notifications;

    } catch (error) {
      console.error('❌ Error obteniendo notificaciones recibidas:', error);
      return [];
    }
  }
}

export default VisibleNotificationService;



