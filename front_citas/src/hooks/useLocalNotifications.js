import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import LocalNotificationService from '../services/LocalNotificationService';

/**
 * 🔔 Hook personalizado para notificaciones locales
 * Facilita el uso de notificaciones en componentes React
 */
export const useLocalNotifications = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissions, setPermissions] = useState(null);
  const [settings, setSettings] = useState(null);

  // Inicializar el servicio al montar el componente
  useEffect(() => {
    initializeNotifications();
    loadSettings();
  }, []);

  // Escuchar notificaciones recibidas
  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener(notification => {
      console.log('📱 Notificación recibida:', notification);
    });

    const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('👆 Usuario interactuó con notificación:', response);
      handleNotificationResponse(response);
    });

    return () => {
      subscription.remove();
      responseSubscription.remove();
    };
  }, []);

  /**
   * 🚀 Inicializar notificaciones
   */
  const initializeNotifications = async () => {
    try {
      const success = await LocalNotificationService.initialize();
      setIsInitialized(success);
      
      if (success) {
        const perms = await Notifications.getPermissionsAsync();
        setPermissions(perms);
      }
    } catch (error) {
      console.error('❌ Error inicializando notificaciones:', error);
      setIsInitialized(false);
    }
  };

  /**
   * ⚙️ Cargar configuración
   */
  const loadSettings = async () => {
    try {
      const notificationSettings = await LocalNotificationService.getNotificationSettings();
      setSettings(notificationSettings);
    } catch (error) {
      console.error('❌ Error cargando configuración:', error);
    }
  };

  /**
   * 👆 Manejar respuesta del usuario a notificación
   */
  const handleNotificationResponse = (response) => {
    const { notification, actionIdentifier } = response;
    const data = notification.request.content.data;

    console.log('👆 Acción del usuario:', actionIdentifier);
    console.log('📊 Datos de la notificación:', data);

    // Manejar diferentes tipos de acciones
    switch (actionIdentifier) {
      case 'VIEW_CITA':
        // Navegar a la pantalla de la cita
        console.log('👀 Usuario quiere ver la cita:', data.citaId);
        break;
      
      case 'CANCEL_CITA':
        // Mostrar modal para cancelar cita
        console.log('❌ Usuario quiere cancelar la cita:', data.citaId);
        break;
      
      case 'SNOOZE':
        // Posponer recordatorio
        console.log('⏰ Usuario pospuso el recordatorio');
        break;
      
      case 'OPEN_APP':
        // Abrir la aplicación
        console.log('📱 Usuario quiere abrir la app');
        break;
      
      default:
        // Acción por defecto
        console.log('🔔 Notificación tocada:', data.type);
    }
  };

  /**
   * 📅 Programar notificación de cita confirmada
   */
  const notifyCitaConfirmed = async (data) => {
    if (!isInitialized || !settings?.citasConfirmadas) return null;
    
    try {
      return await LocalNotificationService.scheduleCitaConfirmed(data);
    } catch (error) {
      console.error('❌ Error notificando cita confirmada:', error);
      return null;
    }
  };

  /**
   * ❌ Programar notificación de cita cancelada
   */
  const notifyCitaCancelled = async (data) => {
    if (!isInitialized || !settings?.citasCanceladas) return null;
    
    try {
      return await LocalNotificationService.scheduleCitaCancelled(data);
    } catch (error) {
      console.error('❌ Error notificando cita cancelada:', error);
      return null;
    }
  };

  /**
   * ⏰ Programar recordatorio de cita
   */
  const notifyCitaReminder = async (data) => {
    if (!isInitialized || !settings?.recordatorios) return null;
    
    try {
      return await LocalNotificationService.scheduleCitaReminder(data);
    } catch (error) {
      console.error('❌ Error notificando recordatorio:', error);
      return null;
    }
  };

  /**
   * 🔐 Programar notificación de código de recuperación
   */
  const notifyPasswordRecovery = async (data) => {
    if (!isInitialized || !settings?.passwordRecovery) return null;
    
    try {
      return await LocalNotificationService.schedulePasswordRecovery(data);
    } catch (error) {
      console.error('❌ Error notificando código de recuperación:', error);
      return null;
    }
  };

  /**
   * 🎉 Programar notificación de bienvenida
   */
  const notifyWelcome = async (data) => {
    if (!isInitialized) return null;
    
    try {
      return await LocalNotificationService.scheduleWelcome(data);
    } catch (error) {
      console.error('❌ Error notificando bienvenida:', error);
      return null;
    }
  };

  /**
   * 📊 Programar notificación de resumen mensual
   */
  const notifyMonthlySummary = async (data) => {
    if (!isInitialized || !settings?.resumenMensual) return null;
    
    try {
      return await LocalNotificationService.scheduleMonthlySummary(data);
    } catch (error) {
      console.error('❌ Error notificando resumen mensual:', error);
      return null;
    }
  };

  /**
   * 🧪 Probar notificaciones
   */
  const testNotification = async () => {
    if (!isInitialized) return null;
    
    try {
      return await LocalNotificationService.testNotification();
    } catch (error) {
      console.error('❌ Error en prueba de notificación:', error);
      return null;
    }
  };

  /**
   * 🗑️ Cancelar notificación específica
   */
  const cancelNotification = async (notificationId) => {
    try {
      return await LocalNotificationService.cancelNotification(notificationId);
    } catch (error) {
      console.error('❌ Error cancelando notificación:', error);
      return false;
    }
  };

  /**
   * 🗑️ Cancelar todas las notificaciones
   */
  const cancelAllNotifications = async () => {
    try {
      return await LocalNotificationService.cancelAllNotifications();
    } catch (error) {
      console.error('❌ Error cancelando todas las notificaciones:', error);
      return false;
    }
  };

  /**
   * 📋 Obtener notificaciones programadas
   */
  const getScheduledNotifications = async () => {
    try {
      return await LocalNotificationService.getScheduledNotifications();
    } catch (error) {
      console.error('❌ Error obteniendo notificaciones programadas:', error);
      return [];
    }
  };

  /**
   * ⚙️ Actualizar configuración
   */
  const updateSettings = async (newSettings) => {
    try {
      const success = await LocalNotificationService.saveNotificationSettings(newSettings);
      if (success) {
        setSettings(newSettings);
      }
      return success;
    } catch (error) {
      console.error('❌ Error actualizando configuración:', error);
      return false;
    }
  };

  /**
   * 🔄 Solicitar permisos nuevamente
   */
  const requestPermissions = async () => {
    try {
      const success = await LocalNotificationService.requestPermissions();
      if (success) {
        const perms = await Notifications.getPermissionsAsync();
        setPermissions(perms);
      }
      return success;
    } catch (error) {
      console.error('❌ Error solicitando permisos:', error);
      return false;
    }
  };

  return {
    // Estado
    isInitialized,
    permissions,
    settings,
    
    // Funciones de notificación
    notifyCitaConfirmed,
    notifyCitaCancelled,
    notifyCitaReminder,
    notifyPasswordRecovery,
    notifyWelcome,
    notifyMonthlySummary,
    testNotification,
    
    // Funciones de gestión
    cancelNotification,
    cancelAllNotifications,
    getScheduledNotifications,
    
    // Funciones de configuración
    updateSettings,
    requestPermissions,
    loadSettings,
  };
};

export default useLocalNotifications;



