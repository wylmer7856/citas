import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * 📱 SISTEMA DE NOTIFICACIONES ESTILO WHATSAPP PARA EXPO GO
 * Notificaciones que funcionan correctamente en Expo Go
 */
class WhatsAppStyleNotificationService {
  
  static initialized = false;

  /**
   * 🚀 Inicializar el servicio de notificaciones
   */
  static async initialize() {
    try {
      console.log('📱 Inicializando notificaciones estilo WhatsApp...');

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
      console.log('✅ Notificaciones estilo WhatsApp inicializadas');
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
   * 📱 Configurar canales de Android estilo WhatsApp
   */
  static async configureAndroidChannels() {
    try {
      if (Platform.OS !== 'android') return;

      // Canal principal estilo WhatsApp
      await Notifications.setNotificationChannelAsync('whatsapp_style', {
        name: 'Mensajes SaludPlus',
        description: 'Notificaciones estilo WhatsApp para SaludPlus EPS',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#25D366', // Color verde de WhatsApp
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
      });

      // Canal de citas
      await Notifications.setNotificationChannelAsync('citas_channel', {
        name: 'Citas Médicas',
        description: 'Notificaciones de citas médicas',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2196F3',
        enableLights: true,
        enableVibrate: true,
        showBadge: true,
      });

      // Canal de seguridad
      await Notifications.setNotificationChannelAsync('security_channel', {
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
   * 🍎 Configurar categorías de iOS estilo WhatsApp
   */
  static async configureiOSCategories() {
    try {
      if (Platform.OS !== 'ios') return;

      // Categoría principal estilo WhatsApp
      await Notifications.setNotificationCategoryAsync('WHATSAPP_STYLE', [
        {
          identifier: 'REPLY',
          buttonTitle: 'Responder',
          options: { isDestructive: false, isAuthenticationRequired: false },
        },
        {
          identifier: 'VIEW',
          buttonTitle: 'Ver',
          options: { isDestructive: false, isAuthenticationRequired: false },
        },
      ]);

      // Categoría de citas
      await Notifications.setNotificationCategoryAsync('CITAS_CATEGORY', [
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
   * 💬 Enviar notificación estilo WhatsApp
   */
  static async sendWhatsAppStyleNotification({
    title,
    message,
    senderName,
    senderAvatar,
    timestamp,
    channelId = 'whatsapp_style',
    categoryIdentifier = 'WHATSAPP_STYLE',
    data = {},
  }) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          subtitle: senderName,
          body: message,
          data: {
            ...data,
            senderName,
            senderAvatar,
            timestamp: timestamp || Date.now(),
            type: 'whatsapp_style',
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: channelId,
          categoryIdentifier: categoryIdentifier,
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`💬 Notificación estilo WhatsApp enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error enviando notificación estilo WhatsApp:', error);
      throw error;
    }
  }

  /**
   * 📅 Notificación de cita estilo WhatsApp
   */
  static async sendCitaNotification({
    pacienteNombre,
    medicoNombre,
    fechaHora,
    motivo,
    tipo = 'created', // created, confirmed, cancelled, reminder
  }) {
    try {
      const tipoMessages = {
        created: {
          title: '📅 Nueva Cita Solicitada',
          message: `Hola Dr. ${medicoNombre}, ${pacienteNombre} ha solicitado una cita para ${this.formatDate(fechaHora)} - ${motivo}`,
          senderName: 'Sistema de Citas',
          channelId: 'citas_channel',
          categoryIdentifier: 'CITAS_CATEGORY',
        },
        confirmed: {
          title: '✅ Cita Confirmada',
          message: `Tu cita con Dr. ${medicoNombre} ha sido confirmada para el ${this.formatDate(fechaHora)}`,
          senderName: 'Dr. ' + medicoNombre,
          channelId: 'citas_channel',
          categoryIdentifier: 'CITAS_CATEGORY',
        },
        cancelled: {
          title: '❌ Cita Cancelada',
          message: `Tu cita del ${this.formatDate(fechaHora)} ha sido cancelada`,
          senderName: 'Sistema de Citas',
          channelId: 'citas_channel',
          categoryIdentifier: 'CITAS_CATEGORY',
        },
        reminder: {
          title: '⏰ Recordatorio de Cita',
          message: `Tienes una cita en 2 horas con Dr. ${medicoNombre} para ${motivo}`,
          senderName: 'Recordatorio Automático',
          channelId: 'citas_channel',
          categoryIdentifier: 'CITAS_CATEGORY',
        },
      };

      const config = tipoMessages[tipo];
      if (!config) {
        throw new Error(`Tipo de notificación de cita no válido: ${tipo}`);
      }

      return await this.sendWhatsAppStyleNotification({
        title: config.title,
        message: config.message,
        senderName: config.senderName,
        senderAvatar: '👨‍⚕️',
        channelId: config.channelId,
        categoryIdentifier: config.categoryIdentifier,
        data: {
          tipo: 'cita',
          subtipo: tipo,
          pacienteNombre,
          medicoNombre,
          fechaHora,
          motivo,
        },
      });

    } catch (error) {
      console.error('❌ Error enviando notificación de cita:', error);
      throw error;
    }
  }

  /**
   * 🔐 Notificación de seguridad estilo WhatsApp
   */
  static async sendSecurityNotification({
    tipo,
    usuarioNombre,
    dispositivo,
    ubicacion,
    codigoRecuperacion,
  }) {
    try {
      let title, message, senderName;

      switch (tipo) {
        case 'login':
          title = '🔐 Inicio de Sesión Detectado';
          message = `Hola ${usuarioNombre}, se detectó un inicio de sesión desde ${dispositivo}${ubicacion ? ` en ${ubicacion}` : ''}`;
          senderName = 'Seguridad SaludPlus';
          break;
        case 'password_recovery':
          title = '🔑 Código de Recuperación';
          message = `Tu código de recuperación es: ${codigoRecuperacion}. Expira en 15 minutos.`;
          senderName = 'Recuperación de Contraseña';
          break;
        case 'password_changed':
          title = '🔒 Contraseña Cambiada';
          message = `Hola ${usuarioNombre}, tu contraseña ha sido cambiada desde ${dispositivo}`;
          senderName = 'Seguridad SaludPlus';
          break;
        default:
          throw new Error(`Tipo de notificación de seguridad no válido: ${tipo}`);
      }

      return await this.sendWhatsAppStyleNotification({
        title: title,
        message: message,
        senderName: senderName,
        senderAvatar: '🔐',
        channelId: 'security_channel',
        categoryIdentifier: 'WHATSAPP_STYLE',
        data: {
          tipo: 'security',
          subtipo: tipo,
          usuarioNombre,
          dispositivo,
          ubicacion,
          codigoRecuperacion,
        },
      });

    } catch (error) {
      console.error('❌ Error enviando notificación de seguridad:', error);
      throw error;
    }
  }

  /**
   * 👑 Notificación de administrador estilo WhatsApp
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

      return await this.sendWhatsAppStyleNotification({
        title: `${emoji} ${titulo}`,
        message: mensaje,
        senderName: adminNombre,
        senderAvatar: '👑',
        channelId: 'whatsapp_style',
        categoryIdentifier: 'WHATSAPP_STYLE',
        data: {
          tipo: 'admin',
          subtipo: tipo,
          adminNombre,
        },
      });

    } catch (error) {
      console.error('❌ Error enviando notificación de administrador:', error);
      throw error;
    }
  }

  /**
   * 🧪 Notificación de prueba estilo WhatsApp
   */
  static async sendTestNotification() {
    try {
      return await this.sendWhatsAppStyleNotification({
        title: '🧪 Notificación de Prueba',
        message: 'Esta es una notificación de prueba del sistema SaludPlus EPS. ¡Funciona correctamente!',
        senderName: 'Sistema de Pruebas',
        senderAvatar: '🧪',
        channelId: 'whatsapp_style',
        categoryIdentifier: 'WHATSAPP_STYLE',
        data: {
          tipo: 'test',
          timestamp: Date.now(),
        },
      });

    } catch (error) {
      console.error('❌ Error enviando notificación de prueba:', error);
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
}

export default WhatsAppStyleNotificationService;



