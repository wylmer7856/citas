import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * 🔔 Servicio de Notificaciones Push Locales Profesionales
 * Optimizado para Expo Go con notificaciones locales de alta calidad
 */
class LocalNotificationService {
  
  static STORAGE_KEY = 'notification_settings';
  static CHANNELS_CONFIGURED = false;

  /**
   * 🚀 Inicializar el servicio de notificaciones
   */
  static async initialize() {
    try {
      console.log('🔔 Inicializando servicio de notificaciones locales...');

      // Configurar el manejador de notificaciones
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
        }),
      });

      // Solicitar permisos
      await this.requestPermissions();

      // Configurar canales (Android)
      if (Platform.OS === 'android') {
        await this.configureChannels();
      }

      // Configurar categorías (iOS)
      if (Platform.OS === 'ios') {
        await this.configureCategories();
      }

      console.log('✅ Servicio de notificaciones inicializado correctamente');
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
   * 📱 Configurar canales de notificación (Android)
   */
  static async configureChannels() {
    try {
      if (Platform.OS !== 'android' || this.CHANNELS_CONFIGURED) return;

      const channels = [
        {
          id: 'cita_confirmed',
          name: 'Citas Confirmadas',
          description: 'Notificaciones de citas confirmadas por el médico',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'success.wav',
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4CAF50',
        },
        {
          id: 'cita_cancelled',
          name: 'Citas Canceladas',
          description: 'Notificaciones de citas canceladas',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'warning.wav',
          vibrationPattern: [0, 500, 500, 500],
          lightColor: '#F44336',
        },
        {
          id: 'cita_reminder',
          name: 'Recordatorios de Citas',
          description: 'Recordatorios de citas próximas',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'reminder.wav',
          vibrationPattern: [0, 250],
          lightColor: '#FF9800',
        },
        {
          id: 'password_recovery',
          name: 'Recuperación de Contraseña',
          description: 'Códigos de recuperación de contraseña',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'security.wav',
          vibrationPattern: [0, 100, 100, 100],
          lightColor: '#2196F3',
        },
        {
          id: 'general',
          name: 'General',
          description: 'Notificaciones generales de la aplicación',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#9C27B0',
        },
      ];

      for (const channel of channels) {
        await Notifications.setNotificationChannelAsync(channel.id, {
          name: channel.name,
          description: channel.description,
          importance: channel.importance,
          sound: channel.sound,
          vibrationPattern: channel.vibrationPattern,
          lightColor: channel.lightColor,
          enableLights: true,
          enableVibrate: true,
          showBadge: true,
        });
      }

      this.CHANNELS_CONFIGURED = true;
      console.log('✅ Canales de notificación configurados');

    } catch (error) {
      console.error('❌ Error configurando canales:', error);
    }
  }

  /**
   * 🍎 Configurar categorías de notificación (iOS)
   */
  static async configureCategories() {
    try {
      if (Platform.OS !== 'ios') return;

      const categories = [
        {
          identifier: 'CITA_CONFIRMED',
          actions: [
            {
              identifier: 'VIEW_CITA',
              buttonTitle: 'Ver Cita',
              options: { isDestructive: false, isAuthenticationRequired: false },
            },
            {
              identifier: 'CANCEL_CITA',
              buttonTitle: 'Cancelar',
              options: { isDestructive: true, isAuthenticationRequired: false },
            },
          ],
        },
        {
          identifier: 'CITA_REMINDER',
          actions: [
            {
              identifier: 'VIEW_CITA',
              buttonTitle: 'Ver Cita',
              options: { isDestructive: false, isAuthenticationRequired: false },
            },
            {
              identifier: 'SNOOZE',
              buttonTitle: 'Posponer',
              options: { isDestructive: false, isAuthenticationRequired: false },
            },
          ],
        },
        {
          identifier: 'PASSWORD_RECOVERY',
          actions: [
            {
              identifier: 'OPEN_APP',
              buttonTitle: 'Abrir App',
              options: { isDestructive: false, isAuthenticationRequired: false },
            },
          ],
        },
      ];

      await Notifications.setNotificationCategoryAsync('CITA_CONFIRMED', categories[0].actions);
      await Notifications.setNotificationCategoryAsync('CITA_REMINDER', categories[1].actions);
      await Notifications.setNotificationCategoryAsync('PASSWORD_RECOVERY', categories[2].actions);

      console.log('✅ Categorías de notificación configuradas');

    } catch (error) {
      console.error('❌ Error configurando categorías:', error);
    }
  }

  /**
   * 📅 Programar notificación de cita confirmada
   */
  static async scheduleCitaConfirmed({
    pacienteNombre,
    medicoNombre,
    fechaHora,
    motivo,
    citaId
  }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '✅ Cita Confirmada',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu cita para ${motivo} ha sido confirmada para el ${this.formatDate(fechaHora)}`,
          data: {
            type: 'cita_confirmed',
            citaId: citaId,
            pacienteNombre,
            medicoNombre,
            fechaHora,
            motivo,
          },
          sound: 'success.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          categoryIdentifier: 'CITA_CONFIRMED',
          badge: 1,
        },
        trigger: null, // Inmediata
      });

      console.log(`✅ Notificación de cita confirmada programada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error programando notificación de cita confirmada:', error);
      throw error;
    }
  }

  /**
   * ❌ Programar notificación de cita cancelada
   */
  static async scheduleCitaCancelled({
    pacienteNombre,
    medicoNombre,
    fechaHora,
    motivoCancelacion,
    citaId
  }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '❌ Cita Cancelada',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu cita del ${this.formatDate(fechaHora)} ha sido cancelada. Motivo: ${motivoCancelacion}`,
          data: {
            type: 'cita_cancelled',
            citaId: citaId,
            pacienteNombre,
            medicoNombre,
            fechaHora,
            motivoCancelacion,
          },
          sound: 'warning.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          categoryIdentifier: 'CITA_CANCELLED',
          badge: 1,
        },
        trigger: null, // Inmediata
      });

      console.log(`✅ Notificación de cita cancelada programada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error programando notificación de cita cancelada:', error);
      throw error;
    }
  }

  /**
   * ⏰ Programar recordatorio de cita
   */
  static async scheduleCitaReminder({
    pacienteNombre,
    medicoNombre,
    fechaHora,
    motivo,
    horasAntes = 24,
    citaId
  }) {
    try {
      const fechaCita = new Date(fechaHora);
      const fechaRecordatorio = new Date(fechaCita.getTime() - (horasAntes * 60 * 60 * 1000));
      const ahora = new Date();

      // Solo programar si la fecha del recordatorio es en el futuro
      if (fechaRecordatorio <= ahora) {
        console.log('⚠️ La fecha del recordatorio ya pasó, no se programará');
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Recordatorio de Cita',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tienes una cita mañana a las ${this.formatTime(fechaHora)} para ${motivo}`,
          data: {
            type: 'cita_reminder',
            citaId: citaId,
            pacienteNombre,
            medicoNombre,
            fechaHora,
            motivo,
            horasAntes,
          },
          sound: 'reminder.wav',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          categoryIdentifier: 'CITA_REMINDER',
          badge: 1,
        },
        trigger: {
          date: fechaRecordatorio,
        },
      });

      console.log(`✅ Recordatorio de cita programado para: ${fechaRecordatorio.toLocaleString()}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error programando recordatorio de cita:', error);
      throw error;
    }
  }

  /**
   * 🔐 Programar notificación de código de recuperación
   */
  static async schedulePasswordRecovery({
    usuarioNombre,
    codigoRecuperacion,
    email
  }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔐 Código de Recuperación',
          subtitle: 'SaludPlus EPS',
          body: `Tu código de recuperación es: ${codigoRecuperacion}. Expira en 15 minutos.`,
          data: {
            type: 'password_recovery',
            usuarioNombre,
            codigoRecuperacion,
            email,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          },
          sound: 'security.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          categoryIdentifier: 'PASSWORD_RECOVERY',
          badge: 1,
        },
        trigger: null, // Inmediata
      });

      console.log(`✅ Notificación de código de recuperación programada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error programando notificación de código:', error);
      throw error;
    }
  }

  /**
   * 🎉 Programar notificación de bienvenida
   */
  static async scheduleWelcome({
    usuarioNombre,
    tipoUsuario
  }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎉 ¡Bienvenido a SaludPlus EPS!',
          subtitle: 'Tu cuenta ha sido creada',
          body: `Hola ${usuarioNombre}, tu cuenta de ${tipoUsuario} está lista. ¡Comienza a usar la aplicación!`,
          data: {
            type: 'welcome',
            usuarioNombre,
            tipoUsuario,
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          badge: 1,
        },
        trigger: {
          seconds: 2, // Mostrar después de 2 segundos
        },
      });

      console.log(`✅ Notificación de bienvenida programada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error programando notificación de bienvenida:', error);
      throw error;
    }
  }

  /**
   * 📊 Programar notificación de resumen mensual
   */
  static async scheduleMonthlySummary({
    usuarioNombre,
    totalCitas,
    citasConfirmadas,
    citasCanceladas,
    mes
  }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📊 Resumen Mensual',
          subtitle: `Mes de ${mes}`,
          body: `Tuviste ${totalCitas} citas este mes: ${citasConfirmadas} confirmadas y ${citasCanceladas} canceladas`,
          data: {
            type: 'monthly_summary',
            usuarioNombre,
            totalCitas,
            citasConfirmadas,
            citasCanceladas,
            mes,
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          badge: 1,
        },
        trigger: {
          seconds: 1, // Mostrar inmediatamente
        },
      });

      console.log(`✅ Notificación de resumen mensual programada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error programando notificación de resumen:', error);
      throw error;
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
   * ⚙️ Guardar configuración de notificaciones
   */
  static async saveNotificationSettings(settings) {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
      console.log('✅ Configuración de notificaciones guardada');
      return true;

    } catch (error) {
      console.error('❌ Error guardando configuración:', error);
      return false;
    }
  }

  /**
   * ⚙️ Obtener configuración de notificaciones
   */
  static async getNotificationSettings() {
    try {
      const settings = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (settings) {
        return JSON.parse(settings);
      }
      
      // Configuración por defecto
      return {
        citasConfirmadas: true,
        citasCanceladas: true,
        recordatorios: true,
        passwordRecovery: true,
        resumenMensual: true,
        sonido: true,
        vibracion: true,
        badge: true,
      };

    } catch (error) {
      console.error('❌ Error obteniendo configuración:', error);
      return null;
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
   * 🕐 Formatear hora para mostrar
   */
  static formatTime(dateString) {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return dateString;
    }
  }

  /**
   * 🧪 Probar notificaciones (para desarrollo)
   */
  static async testNotification() {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🧪 Notificación de Prueba',
          subtitle: 'SaludPlus EPS',
          body: 'Esta es una notificación de prueba para verificar que el sistema funciona correctamente.',
          data: {
            type: 'test',
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          badge: 1,
        },
        trigger: {
          seconds: 2,
        },
      });

      console.log(`🧪 Notificación de prueba programada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error en notificación de prueba:', error);
      throw error;
    }
  }
}

export default LocalNotificationService;



