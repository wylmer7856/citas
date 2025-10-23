import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * 🔔 SISTEMA COMPLETO DE NOTIFICACIONES LOCALES
 * Notificaciones para TODOS los eventos del sistema SaludPlus EPS
 */
class CompleteNotificationService {
  
  static STORAGE_KEY = 'complete_notification_settings';
  static CHANNELS_CONFIGURED = false;

  /**
   * 🚀 Inicializar el servicio completo
   */
  static async initialize() {
    try {
      console.log('🔔 Inicializando sistema completo de notificaciones...');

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

      // Configurar TODOS los canales
      if (Platform.OS === 'android') {
        await this.configureAllChannels();
      }

      // Configurar TODAS las categorías
      if (Platform.OS === 'ios') {
        await this.configureAllCategories();
      }

      console.log('✅ Sistema completo de notificaciones inicializado');
      return true;

    } catch (error) {
      console.error('❌ Error inicializando sistema completo:', error);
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
   * 📱 Configurar TODOS los canales de notificación (Android)
   */
  static async configureAllChannels() {
    try {
      if (Platform.OS !== 'android' || this.CHANNELS_CONFIGURED) return;

      const channels = [
        // === USUARIOS ===
        {
          id: 'user_registration',
          name: 'Registro de Usuarios',
          description: 'Notificaciones de registro y activación de cuentas',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'success.wav',
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4CAF50',
        },
        {
          id: 'user_login',
          name: 'Inicio de Sesión',
          description: 'Notificaciones de inicio de sesión y seguridad',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#2196F3',
        },
        {
          id: 'user_profile_update',
          name: 'Actualización de Perfil',
          description: 'Notificaciones de cambios en el perfil de usuario',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#9C27B0',
        },

        // === MÉDICOS ===
        {
          id: 'medico_registration',
          name: 'Registro de Médicos',
          description: 'Notificaciones para médicos registrados',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'success.wav',
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4CAF50',
        },
        {
          id: 'medico_profile_update',
          name: 'Perfil de Médico',
          description: 'Actualizaciones del perfil médico',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#00BCD4',
        },
        {
          id: 'medico_availability',
          name: 'Disponibilidad Médica',
          description: 'Cambios en la disponibilidad del médico',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'warning.wav',
          vibrationPattern: [0, 500, 500, 500],
          lightColor: '#FF9800',
        },

        // === PACIENTES ===
        {
          id: 'paciente_registration',
          name: 'Registro de Pacientes',
          description: 'Notificaciones para pacientes registrados',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'success.wav',
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4CAF50',
        },
        {
          id: 'paciente_profile_update',
          name: 'Perfil de Paciente',
          description: 'Actualizaciones del perfil del paciente',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#E91E63',
        },

        // === CITAS ===
        {
          id: 'cita_created',
          name: 'Cita Creada',
          description: 'Nueva cita solicitada',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'success.wav',
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4CAF50',
        },
        {
          id: 'cita_confirmed',
          name: 'Cita Confirmada',
          description: 'Cita confirmada por el médico',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'success.wav',
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4CAF50',
        },
        {
          id: 'cita_rejected',
          name: 'Cita Rechazada',
          description: 'Cita rechazada por el médico',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'warning.wav',
          vibrationPattern: [0, 500, 500, 500],
          lightColor: '#F44336',
        },
        {
          id: 'cita_cancelled',
          name: 'Cita Cancelada',
          description: 'Cita cancelada por paciente o médico',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'warning.wav',
          vibrationPattern: [0, 500, 500, 500],
          lightColor: '#F44336',
        },
        {
          id: 'cita_modified',
          name: 'Cita Modificada',
          description: 'Cita reprogramada o modificada',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'reminder.wav',
          vibrationPattern: [0, 250, 250],
          lightColor: '#FF9800',
        },
        {
          id: 'cita_reminder',
          name: 'Recordatorio de Cita',
          description: 'Recordatorios de citas próximas',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'reminder.wav',
          vibrationPattern: [0, 250],
          lightColor: '#FF9800',
        },
        {
          id: 'cita_completed',
          name: 'Cita Completada',
          description: 'Cita finalizada exitosamente',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'success.wav',
          vibrationPattern: [0, 250],
          lightColor: '#4CAF50',
        },

        // === HORARIOS ===
        {
          id: 'horario_created',
          name: 'Horario Creado',
          description: 'Nuevo horario disponible',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#2196F3',
        },
        {
          id: 'horario_updated',
          name: 'Horario Actualizado',
          description: 'Horario modificado por el médico',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'reminder.wav',
          vibrationPattern: [0, 250],
          lightColor: '#FF9800',
        },
        {
          id: 'horario_deleted',
          name: 'Horario Eliminado',
          description: 'Horario eliminado por el médico',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'warning.wav',
          vibrationPattern: [0, 500],
          lightColor: '#F44336',
        },

        // === SEGURIDAD ===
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
          id: 'password_changed',
          name: 'Contraseña Cambiada',
          description: 'Notificación de cambio de contraseña',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'security.wav',
          vibrationPattern: [0, 100, 100, 100],
          lightColor: '#2196F3',
        },
        {
          id: 'login_attempt',
          name: 'Intento de Inicio de Sesión',
          description: 'Notificaciones de seguridad de inicio de sesión',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'security.wav',
          vibrationPattern: [0, 100, 100, 100],
          lightColor: '#9C27B0',
        },

        // === ADMINISTRACIÓN ===
        {
          id: 'admin_notification',
          name: 'Notificaciones de Admin',
          description: 'Notificaciones para administradores',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'default',
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#9C27B0',
        },
        {
          id: 'system_maintenance',
          name: 'Mantenimiento del Sistema',
          description: 'Notificaciones de mantenimiento y actualizaciones',
          importance: Notifications.AndroidImportance.HIGH,
          sound: 'warning.wav',
          vibrationPattern: [0, 500, 500, 500],
          lightColor: '#FF9800',
        },

        // === REPORTES Y ESTADÍSTICAS ===
        {
          id: 'daily_report',
          name: 'Reporte Diario',
          description: 'Reportes diarios de actividad',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#607D8B',
        },
        {
          id: 'weekly_report',
          name: 'Reporte Semanal',
          description: 'Reportes semanales de actividad',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#607D8B',
        },
        {
          id: 'monthly_summary',
          name: 'Resumen Mensual',
          description: 'Resúmenes mensuales de actividad',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#607D8B',
        },

        // === GENERAL ===
        {
          id: 'general',
          name: 'General',
          description: 'Notificaciones generales del sistema',
          importance: Notifications.AndroidImportance.DEFAULT,
          sound: 'default',
          vibrationPattern: [0, 250],
          lightColor: '#9C27B0',
        },
        {
          id: 'emergency',
          name: 'Emergencias',
          description: 'Notificaciones de emergencia',
          importance: Notifications.AndroidImportance.MAX,
          sound: 'warning.wav',
          vibrationPattern: [0, 1000, 1000, 1000],
          lightColor: '#F44336',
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
      console.log('✅ Todos los canales de notificación configurados');

    } catch (error) {
      console.error('❌ Error configurando canales:', error);
    }
  }

  /**
   * 🍎 Configurar TODAS las categorías de notificación (iOS)
   */
  static async configureAllCategories() {
    try {
      if (Platform.OS !== 'ios') return;

      const categories = [
        {
          identifier: 'CITA_ACTIONS',
          actions: [
            {
              identifier: 'VIEW_CITA',
              buttonTitle: 'Ver Cita',
              options: { isDestructive: false, isAuthenticationRequired: false },
            },
            {
              identifier: 'MODIFY_CITA',
              buttonTitle: 'Modificar',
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
          identifier: 'HORARIO_ACTIONS',
          actions: [
            {
              identifier: 'VIEW_HORARIO',
              buttonTitle: 'Ver Horario',
              options: { isDestructive: false, isAuthenticationRequired: false },
            },
            {
              identifier: 'MODIFY_HORARIO',
              buttonTitle: 'Modificar',
              options: { isDestructive: false, isAuthenticationRequired: false },
            },
          ],
        },
        {
          identifier: 'SECURITY_ACTIONS',
          actions: [
            {
              identifier: 'VIEW_SECURITY',
              buttonTitle: 'Ver Detalles',
              options: { isDestructive: false, isAuthenticationRequired: true },
            },
            {
              identifier: 'REPORT_SECURITY',
              buttonTitle: 'Reportar',
              options: { isDestructive: false, isAuthenticationRequired: true },
            },
          ],
        },
        {
          identifier: 'ADMIN_ACTIONS',
          actions: [
            {
              identifier: 'VIEW_ADMIN',
              buttonTitle: 'Ver Panel',
              options: { isDestructive: false, isAuthenticationRequired: true },
            },
            {
              identifier: 'MANAGE_SYSTEM',
              buttonTitle: 'Gestionar',
              options: { isDestructive: false, isAuthenticationRequired: true },
            },
          ],
        },
      ];

      for (const category of categories) {
        await Notifications.setNotificationCategoryAsync(category.identifier, category.actions);
      }

      console.log('✅ Todas las categorías de notificación configuradas');

    } catch (error) {
      console.error('❌ Error configurando categorías:', error);
    }
  }

  // ========================================
  // === NOTIFICACIONES DE USUARIOS ===
  // ========================================

  /**
   * 👤 Notificación de registro de usuario
   */
  static async notifyUserRegistration({ usuarioNombre, email, tipoUsuario }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎉 ¡Bienvenido a SaludPlus EPS!',
          subtitle: 'Cuenta creada exitosamente',
          body: `Hola ${usuarioNombre}, tu cuenta de ${tipoUsuario} está lista. ¡Comienza a usar la aplicación!`,
          data: {
            type: 'user_registration',
            usuarioNombre,
            email,
            tipoUsuario,
            timestamp: Date.now(),
          },
          sound: 'success.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'user_registration',
          badge: 1,
        },
        trigger: { seconds: 2 },
      });

      console.log(`✅ Notificación de registro enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando registro:', error);
      throw error;
    }
  }

  /**
   * 🔐 Notificación de inicio de sesión
   */
  static async notifyUserLogin({ usuarioNombre, email, dispositivo, ubicacion }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔐 Inicio de Sesión Detectado',
          subtitle: 'SaludPlus EPS',
          body: `Hola ${usuarioNombre}, se detectó un inicio de sesión desde ${dispositivo}${ubicacion ? ` en ${ubicacion}` : ''}`,
          data: {
            type: 'user_login',
            usuarioNombre,
            email,
            dispositivo,
            ubicacion,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'user_login',
          categoryIdentifier: 'SECURITY_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de login enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando login:', error);
      throw error;
    }
  }

  /**
   * ✏️ Notificación de actualización de perfil
   */
  static async notifyProfileUpdate({ usuarioNombre, cambios }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '✏️ Perfil Actualizado',
          subtitle: 'Cambios guardados',
          body: `Hola ${usuarioNombre}, tu perfil ha sido actualizado. Cambios: ${cambios.join(', ')}`,
          data: {
            type: 'user_profile_update',
            usuarioNombre,
            cambios,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'user_profile_update',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de actualización de perfil enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando actualización de perfil:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE MÉDICOS ===
  // ========================================

  /**
   * 👨‍⚕️ Notificación de registro de médico
   */
  static async notifyMedicoRegistration({ medicoNombre, especialidad, email }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '👨‍⚕️ Médico Registrado',
          subtitle: 'Nueva especialidad disponible',
          body: `Dr. ${medicoNombre} se ha registrado como especialista en ${especialidad}. ¡Ya puedes agendar citas!`,
          data: {
            type: 'medico_registration',
            medicoNombre,
            especialidad,
            email,
            timestamp: Date.now(),
          },
          sound: 'success.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'medico_registration',
          badge: 1,
        },
        trigger: { seconds: 2 },
      });

      console.log(`✅ Notificación de registro de médico enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando registro de médico:', error);
      throw error;
    }
  }

  /**
   * 📋 Notificación de actualización de perfil médico
   */
  static async notifyMedicoProfileUpdate({ medicoNombre, cambios }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📋 Perfil Médico Actualizado',
          subtitle: 'Dr. ' + medicoNombre,
          body: `Tu perfil médico ha sido actualizado. Cambios: ${cambios.join(', ')}`,
          data: {
            type: 'medico_profile_update',
            medicoNombre,
            cambios,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'medico_profile_update',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de actualización de perfil médico enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando actualización de perfil médico:', error);
      throw error;
    }
  }

  /**
   * ⏰ Notificación de cambio de disponibilidad
   */
  static async notifyMedicoAvailability({ medicoNombre, disponibilidad, fecha }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Disponibilidad Actualizada',
          subtitle: 'Dr. ' + medicoNombre,
          body: `Tu disponibilidad para ${fecha} ha sido ${disponibilidad ? 'activada' : 'desactivada'}`,
          data: {
            type: 'medico_availability',
            medicoNombre,
            disponibilidad,
            fecha,
            timestamp: Date.now(),
          },
          sound: 'warning.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'medico_availability',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de disponibilidad médica enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando disponibilidad médica:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE PACIENTES ===
  // ========================================

  /**
   * 👤 Notificación de registro de paciente
   */
  static async notifyPacienteRegistration({ pacienteNombre, email, fechaNacimiento }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '👤 Paciente Registrado',
          subtitle: 'Nueva cuenta creada',
          body: `Hola ${pacienteNombre}, tu cuenta de paciente está lista. ¡Puedes agendar tu primera cita!`,
          data: {
            type: 'paciente_registration',
            pacienteNombre,
            email,
            fechaNacimiento,
            timestamp: Date.now(),
          },
          sound: 'success.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'paciente_registration',
          badge: 1,
        },
        trigger: { seconds: 2 },
      });

      console.log(`✅ Notificación de registro de paciente enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando registro de paciente:', error);
      throw error;
    }
  }

  /**
   * 📋 Notificación de actualización de perfil de paciente
   */
  static async notifyPacienteProfileUpdate({ pacienteNombre, cambios }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📋 Perfil de Paciente Actualizado',
          subtitle: pacienteNombre,
          body: `Tu perfil de paciente ha sido actualizado. Cambios: ${cambios.join(', ')}`,
          data: {
            type: 'paciente_profile_update',
            pacienteNombre,
            cambios,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'paciente_profile_update',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de actualización de perfil de paciente enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando actualización de perfil de paciente:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE CITAS ===
  // ========================================

  /**
   * 📅 Notificación de cita creada
   */
  static async notifyCitaCreated({ pacienteNombre, medicoNombre, fechaHora, motivo, citaId }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📅 Nueva Cita Solicitada',
          subtitle: `Dr. ${medicoNombre}`,
          body: `${pacienteNombre} ha solicitado una cita para ${this.formatDate(fechaHora)} - ${motivo}`,
          data: {
            type: 'cita_created',
            pacienteNombre,
            medicoNombre,
            fechaHora,
            motivo,
            citaId,
            timestamp: Date.now(),
          },
          sound: 'success.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'cita_created',
          categoryIdentifier: 'CITA_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de cita creada enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando cita creada:', error);
      throw error;
    }
  }

  /**
   * ✅ Notificación de cita confirmada
   */
  static async notifyCitaConfirmed({ pacienteNombre, medicoNombre, fechaHora, motivo, citaId }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '✅ Cita Confirmada',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu cita para ${motivo} ha sido confirmada para el ${this.formatDate(fechaHora)}`,
          data: {
            type: 'cita_confirmed',
            pacienteNombre,
            medicoNombre,
            fechaHora,
            motivo,
            citaId,
            timestamp: Date.now(),
          },
          sound: 'success.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'cita_confirmed',
          categoryIdentifier: 'CITA_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de cita confirmada enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando cita confirmada:', error);
      throw error;
    }
  }

  /**
   * ❌ Notificación de cita rechazada
   */
  static async notifyCitaRejected({ pacienteNombre, medicoNombre, fechaHora, motivoRechazo, citaId }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '❌ Cita Rechazada',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu cita del ${this.formatDate(fechaHora)} ha sido rechazada. Motivo: ${motivoRechazo}`,
          data: {
            type: 'cita_rejected',
            pacienteNombre,
            medicoNombre,
            fechaHora,
            motivoRechazo,
            citaId,
            timestamp: Date.now(),
          },
          sound: 'warning.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'cita_rejected',
          categoryIdentifier: 'CITA_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de cita rechazada enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando cita rechazada:', error);
      throw error;
    }
  }

  /**
   * 🗑️ Notificación de cita cancelada
   */
  static async notifyCitaCancelled({ pacienteNombre, medicoNombre, fechaHora, motivoCancelacion, citaId }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🗑️ Cita Cancelada',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu cita del ${this.formatDate(fechaHora)} ha sido cancelada. Motivo: ${motivoCancelacion}`,
          data: {
            type: 'cita_cancelled',
            pacienteNombre,
            medicoNombre,
            fechaHora,
            motivoCancelacion,
            citaId,
            timestamp: Date.now(),
          },
          sound: 'warning.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'cita_cancelled',
          categoryIdentifier: 'CITA_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de cita cancelada enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando cita cancelada:', error);
      throw error;
    }
  }

  /**
   * 🔄 Notificación de cita modificada
   */
  static async notifyCitaModified({ pacienteNombre, medicoNombre, fechaHoraAnterior, fechaHoraNueva, motivo, citaId }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔄 Cita Modificada',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu cita ha sido reprogramada de ${this.formatDate(fechaHoraAnterior)} a ${this.formatDate(fechaHoraNueva)}`,
          data: {
            type: 'cita_modified',
            pacienteNombre,
            medicoNombre,
            fechaHoraAnterior,
            fechaHoraNueva,
            motivo,
            citaId,
            timestamp: Date.now(),
          },
          sound: 'reminder.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'cita_modified',
          categoryIdentifier: 'CITA_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de cita modificada enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando cita modificada:', error);
      throw error;
    }
  }

  /**
   * ⏰ Notificación de recordatorio de cita
   */
  static async notifyCitaReminder({ pacienteNombre, medicoNombre, fechaHora, motivo, horasAntes, citaId }) {
    try {
      const fechaCita = new Date(fechaHora);
      const fechaRecordatorio = new Date(fechaCita.getTime() - (horasAntes * 60 * 60 * 1000));
      const ahora = new Date();

      if (fechaRecordatorio <= ahora) {
        console.log('⚠️ La fecha del recordatorio ya pasó');
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Recordatorio de Cita',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tienes una cita en ${horasAntes} horas a las ${this.formatTime(fechaHora)} para ${motivo}`,
          data: {
            type: 'cita_reminder',
            pacienteNombre,
            medicoNombre,
            fechaHora,
            motivo,
            horasAntes,
            citaId,
            timestamp: Date.now(),
          },
          sound: 'reminder.wav',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'cita_reminder',
          categoryIdentifier: 'CITA_ACTIONS',
          badge: 1,
        },
        trigger: { date: fechaRecordatorio },
      });

      console.log(`✅ Recordatorio de cita programado para: ${fechaRecordatorio.toLocaleString()}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error programando recordatorio de cita:', error);
      throw error;
    }
  }

  /**
   * ✅ Notificación de cita completada
   */
  static async notifyCitaCompleted({ pacienteNombre, medicoNombre, fechaHora, diagnostico, citaId }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '✅ Cita Completada',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu cita del ${this.formatDate(fechaHora)} ha sido completada. Diagnóstico: ${diagnostico}`,
          data: {
            type: 'cita_completed',
            pacienteNombre,
            medicoNombre,
            fechaHora,
            diagnostico,
            citaId,
            timestamp: Date.now(),
          },
          sound: 'success.wav',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'cita_completed',
          categoryIdentifier: 'CITA_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de cita completada enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando cita completada:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE HORARIOS ===
  // ========================================

  /**
   * ⏰ Notificación de horario creado
   */
  static async notifyHorarioCreated({ medicoNombre, fecha, horaInicio, horaFin, especialidad }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Nuevo Horario Disponible',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Nuevo horario disponible: ${fecha} de ${horaInicio} a ${horaFin} - ${especialidad}`,
          data: {
            type: 'horario_created',
            medicoNombre,
            fecha,
            horaInicio,
            horaFin,
            especialidad,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'horario_created',
          categoryIdentifier: 'HORARIO_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de horario creado enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando horario creado:', error);
      throw error;
    }
  }

  /**
   * 🔄 Notificación de horario actualizado
   */
  static async notifyHorarioUpdated({ medicoNombre, fecha, cambios }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔄 Horario Actualizado',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu horario del ${fecha} ha sido actualizado. Cambios: ${cambios.join(', ')}`,
          data: {
            type: 'horario_updated',
            medicoNombre,
            fecha,
            cambios,
            timestamp: Date.now(),
          },
          sound: 'reminder.wav',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'horario_updated',
          categoryIdentifier: 'HORARIO_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de horario actualizado enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando horario actualizado:', error);
      throw error;
    }
  }

  /**
   * 🗑️ Notificación de horario eliminado
   */
  static async notifyHorarioDeleted({ medicoNombre, fecha, motivo }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🗑️ Horario Eliminado',
          subtitle: `Dr. ${medicoNombre}`,
          body: `Tu horario del ${fecha} ha sido eliminado. Motivo: ${motivo}`,
          data: {
            type: 'horario_deleted',
            medicoNombre,
            fecha,
            motivo,
            timestamp: Date.now(),
          },
          sound: 'warning.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'horario_deleted',
          categoryIdentifier: 'HORARIO_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de horario eliminado enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando horario eliminado:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE SEGURIDAD ===
  // ========================================

  /**
   * 🔐 Notificación de código de recuperación
   */
  static async notifyPasswordRecovery({ usuarioNombre, codigoRecuperacion, email }) {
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
            timestamp: Date.now(),
          },
          sound: 'security.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'password_recovery',
          categoryIdentifier: 'SECURITY_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de código de recuperación enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando código de recuperación:', error);
      throw error;
    }
  }

  /**
   * 🔒 Notificación de cambio de contraseña
   */
  static async notifyPasswordChanged({ usuarioNombre, email, dispositivo }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔒 Contraseña Cambiada',
          subtitle: 'Seguridad de cuenta',
          body: `Hola ${usuarioNombre}, tu contraseña ha sido cambiada desde ${dispositivo}`,
          data: {
            type: 'password_changed',
            usuarioNombre,
            email,
            dispositivo,
            timestamp: Date.now(),
          },
          sound: 'security.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'password_changed',
          categoryIdentifier: 'SECURITY_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de cambio de contraseña enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando cambio de contraseña:', error);
      throw error;
    }
  }

  /**
   * 🚨 Notificación de intento de inicio de sesión
   */
  static async notifyLoginAttempt({ usuarioNombre, email, dispositivo, ubicacion, exitoso }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: exitoso ? '✅ Inicio de Sesión Exitoso' : '🚨 Intento de Inicio Fallido',
          subtitle: 'Seguridad de cuenta',
          body: `${exitoso ? 'Inicio de sesión exitoso' : 'Intento de inicio fallido'} desde ${dispositivo}${ubicacion ? ` en ${ubicacion}` : ''}`,
          data: {
            type: 'login_attempt',
            usuarioNombre,
            email,
            dispositivo,
            ubicacion,
            exitoso,
            timestamp: Date.now(),
          },
          sound: 'security.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'login_attempt',
          categoryIdentifier: 'SECURITY_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de intento de login enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando intento de login:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE ADMINISTRACIÓN ===
  // ========================================

  /**
   * 👑 Notificación de administrador
   */
  static async notifyAdminNotification({ titulo, mensaje, tipo, adminNombre }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `👑 ${titulo}`,
          subtitle: 'Notificación de Administrador',
          body: `${mensaje} - Enviado por ${adminNombre}`,
          data: {
            type: 'admin_notification',
            titulo,
            mensaje,
            tipo,
            adminNombre,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'admin_notification',
          categoryIdentifier: 'ADMIN_ACTIONS',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de administrador enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando administrador:', error);
      throw error;
    }
  }

  /**
   * 🔧 Notificación de mantenimiento del sistema
   */
  static async notifySystemMaintenance({ titulo, descripcion, fechaInicio, fechaFin }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔧 Mantenimiento del Sistema',
          subtitle: titulo,
          body: `${descripcion}. Programado del ${this.formatDate(fechaInicio)} al ${this.formatDate(fechaFin)}`,
          data: {
            type: 'system_maintenance',
            titulo,
            descripcion,
            fechaInicio,
            fechaFin,
            timestamp: Date.now(),
          },
          sound: 'warning.wav',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          channelId: 'system_maintenance',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de mantenimiento enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando mantenimiento:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE REPORTES ===
  // ========================================

  /**
   * 📊 Notificación de reporte diario
   */
  static async notifyDailyReport({ usuarioNombre, totalCitas, citasConfirmadas, citasCanceladas }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📊 Reporte Diario',
          subtitle: 'Resumen del día',
          body: `Hoy tuviste ${totalCitas} citas: ${citasConfirmadas} confirmadas y ${citasCanceladas} canceladas`,
          data: {
            type: 'daily_report',
            usuarioNombre,
            totalCitas,
            citasConfirmadas,
            citasCanceladas,
            fecha: new Date().toISOString().split('T')[0],
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'daily_report',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de reporte diario enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando reporte diario:', error);
      throw error;
    }
  }

  /**
   * 📈 Notificación de reporte semanal
   */
  static async notifyWeeklyReport({ usuarioNombre, totalCitas, citasConfirmadas, citasCanceladas, semana }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📈 Reporte Semanal',
          subtitle: `Semana ${semana}`,
          body: `Esta semana tuviste ${totalCitas} citas: ${citasConfirmadas} confirmadas y ${citasCanceladas} canceladas`,
          data: {
            type: 'weekly_report',
            usuarioNombre,
            totalCitas,
            citasConfirmadas,
            citasCanceladas,
            semana,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'weekly_report',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de reporte semanal enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando reporte semanal:', error);
      throw error;
    }
  }

  /**
   * 📊 Notificación de resumen mensual
   */
  static async notifyMonthlySummary({ usuarioNombre, totalCitas, citasConfirmadas, citasCanceladas, mes }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '📊 Resumen Mensual',
          subtitle: `Mes de ${mes}`,
          body: `Este mes tuviste ${totalCitas} citas: ${citasConfirmadas} confirmadas y ${citasCanceladas} canceladas`,
          data: {
            type: 'monthly_summary',
            usuarioNombre,
            totalCitas,
            citasConfirmadas,
            citasCanceladas,
            mes,
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'monthly_summary',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de resumen mensual enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando resumen mensual:', error);
      throw error;
    }
  }

  // ========================================
  // === NOTIFICACIONES DE EMERGENCIA ===
  // ========================================

  /**
   * 🚨 Notificación de emergencia
   */
  static async notifyEmergency({ titulo, mensaje, tipoEmergencia, ubicacion }) {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `🚨 ${titulo}`,
          subtitle: 'EMERGENCIA',
          body: `${mensaje}${ubicacion ? ` - Ubicación: ${ubicacion}` : ''}`,
          data: {
            type: 'emergency',
            titulo,
            mensaje,
            tipoEmergencia,
            ubicacion,
            timestamp: Date.now(),
          },
          sound: 'warning.wav',
          priority: Notifications.AndroidNotificationPriority.MAX,
          channelId: 'emergency',
          badge: 1,
        },
        trigger: { seconds: 1 },
      });

      console.log(`✅ Notificación de emergencia enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error notificando emergencia:', error);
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
   * 🧪 Probar notificación básica
   */
  static async testNotification() {
    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🧪 Notificación de Prueba',
          subtitle: 'SaludPlus EPS',
          body: 'Esta es una notificación de prueba del sistema completo de notificaciones.',
          data: {
            type: 'test',
            timestamp: Date.now(),
          },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
          channelId: 'general',
          badge: 1,
        },
        trigger: { seconds: 2 },
      });

      console.log(`🧪 Notificación de prueba enviada: ${notificationId}`);
      return notificationId;

    } catch (error) {
      console.error('❌ Error en notificación de prueba:', error);
      throw error;
    }
  }
}

export default CompleteNotificationService;



