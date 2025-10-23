import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * 🔔 SISTEMA DE NOTIFICACIONES QUE FUNCIONA DE VERDAD
 * Notificaciones que SÍ aparecen en Expo Go
 */
class WorkingNotificationService {
  
  static initialized = false;

  /**
   * 🚀 Inicializar el servicio
   */
  static async initialize() {
    try {
      console.log('🔔 Inicializando sistema de notificaciones que funciona...');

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
      console.log('✅ Sistema de notificaciones inicializado correctamente');
      return true;

    } catch (error) {
      console.error('❌ Error inicializando sistema:', error);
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
   * 🔔 Enviar notificación que funciona
   */
  static async sendWorkingNotification(title, body) {
    try {
      if (!this.initialized) {
        await this.initialize();
      }

      console.log('🔔 Enviando notificación que funciona...');
      console.log('Título:', title);
      console.log('Cuerpo:', body);

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: body,
          data: {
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

  /**
   * 🧪 Notificación de prueba
   */
  static async sendTestNotification() {
    try {
      return await this.sendWorkingNotification(
        '🧪 Notificación de Prueba',
        'Esta es una notificación de prueba de SaludPlus EPS. ¡Deberías verla ahora!'
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de prueba:', error);
      throw error;
    }
  }

  /**
   * 📅 Notificación de cita
   */
  static async sendCitaNotification() {
    try {
      return await this.sendWorkingNotification(
        '📅 Nueva Cita Solicitada',
        'Ana López ha solicitado una cita con Dr. María García para mañana a las 10:00 AM'
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de cita:', error);
      throw error;
    }
  }

  /**
   * 🔐 Notificación de seguridad
   */
  static async sendSecurityNotification() {
    try {
      return await this.sendWorkingNotification(
        '🔐 Inicio de Sesión Detectado',
        'Hola Juan Pérez, se detectó un inicio de sesión desde iPhone 15 en Bogotá, Colombia'
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de seguridad:', error);
      throw error;
    }
  }

  /**
   * 👑 Notificación de administrador
   */
  static async sendAdminNotification() {
    try {
      return await this.sendWorkingNotification(
        '👑 Mensaje de Administrador',
        'Se ha actualizado el sistema con nuevas funcionalidades - Enviado por Admin Principal'
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de administrador:', error);
      throw error;
    }
  }

  /**
   * 🎉 Notificación de éxito
   */
  static async sendSuccessNotification() {
    try {
      return await this.sendWorkingNotification(
        '🎉 ¡Éxito!',
        'La operación se completó exitosamente. ¡Todo funciona correctamente!'
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de éxito:', error);
      throw error;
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

export default WorkingNotificationService;



