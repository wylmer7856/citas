import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { NotificationService } from '../services/NotificationService';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications debe ser usado dentro de NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    notifications: false,
    email: false,
    soundEnabled: true,
    vibrationEnabled: true,
  });
  const [permissions, setPermissions] = useState({
    notifications: false,
  });
  const [loading, setLoading] = useState(false);

  // Estados para componentes de notificación
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    type: 'info',
    title: '',
    message: '',
    showCancel: false,
    onConfirm: null,
    confirmText: 'OK',
    cancelText: 'Cancelar'
  });

  const [toastConfig, setToastConfig] = useState({
    visible: false,
    type: 'info',
    title: '',
    message: '',
    duration: 3000
  });

  const [pushConfig, setPushConfig] = useState({
    visible: false,
    type: 'info',
    title: '',
    message: '',
    data: {},
    duration: 5000,
    showActions: false,
    actions: []
  });

  useEffect(() => {
    initializeNotifications();
  }, []);

  /**
   * 🚀 Inicializar sistema de notificaciones
   */
  const initializeNotifications = async () => {
    try {
      setLoading(true);
      
      // Cargar configuración actual
      const currentSettings = await NotificationService.getNotificationSettings();
      setSettings(currentSettings);
      setPermissions(currentSettings.permissions);

      // Configurar listeners
      NotificationService.setupNotificationListeners();

      // Solicitar permisos si están desactivados
      if (!currentSettings.permissions.notifications) {
        const granted = await NotificationService.requestPermissions();
        setPermissions(prev => ({ ...prev, notifications: granted }));
      }

    } catch (error) {
      console.error('Error inicializando notificaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🔔 Actualizar configuración de notificaciones
   */
  const updateNotificationSettings = async (newSettings) => {
    try {
      setLoading(true);
      const updatedSettings = await NotificationService.updateNotificationSettings(newSettings);
      setSettings(updatedSettings);
      return updatedSettings;
    } catch (error) {
      console.error('Error actualizando configuración:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * ✅ Mostrar notificación de éxito
   */
  const showSuccess = (title, message) => {
    Alert.alert(title, message, [{ text: 'OK', style: 'default' }]);
  };

  /**
   * ❌ Mostrar notificación de error
   */
  const showError = (title, message) => {
    Alert.alert(title, message, [{ text: 'OK', style: 'destructive' }]);
  };

  /**
   * ℹ️ Mostrar notificación informativa
   */
  const showInfo = (title, message) => {
    Alert.alert(title, message, [{ text: 'OK', style: 'default' }]);
  };

  /**
   * 🔔 Enviar notificación de cita creada
   */
  const notifyCitaCreated = async (citaData) => {
    try {
      await NotificationService.notifyCitaCreated(citaData);
    } catch (error) {
      console.error('Error enviando notificación de cita creada:', error);
    }
  };

  /**
   * ✅ Enviar notificación de cita aceptada
   */
  const notifyCitaAccepted = async (citaData) => {
    try {
      await NotificationService.notifyCitaAccepted(citaData);
    } catch (error) {
      console.error('Error enviando notificación de cita aceptada:', error);
    }
  };

  /**
   * ❌ Enviar notificación de cita rechazada
   */
  const notifyCitaRejected = async (citaData) => {
    try {
      await NotificationService.notifyCitaRejected(citaData);
    } catch (error) {
      console.error('Error enviando notificación de cita rechazada:', error);
    }
  };

  /**
   * 🔄 Enviar notificación de cita modificada
   */
  const notifyCitaModified = async (citaData) => {
    try {
      await NotificationService.notifyCitaModified(citaData);
    } catch (error) {
      console.error('Error enviando notificación de cita modificada:', error);
    }
  };

  /**
   * 🗑️ Enviar notificación de cita cancelada
   */
  const notifyCitaCancelled = async (citaData) => {
    try {
      await NotificationService.notifyCitaCancelled(citaData);
    } catch (error) {
      console.error('Error enviando notificación de cita cancelada:', error);
    }
  };

  /**
   * ⏰ Programar recordatorio de cita
   */
  const scheduleCitaReminder = async (citaData) => {
    try {
      await NotificationService.scheduleCitaReminder(citaData);
    } catch (error) {
      console.error('Error programando recordatorio:', error);
    }
  };

  /**
   * 🧪 Probar notificación
   */
  const testNotification = async () => {
    try {
      await NotificationService.scheduleLocalNotification({
        title: '🔔 Prueba de Notificación',
        body: 'Esta es una notificación de prueba del sistema',
        data: { type: 'test' },
        trigger: { seconds: 2 }
      });
      showSuccess('Notificación Programada', 'Recibirás una notificación en 2 segundos');
    } catch (error) {
      showError('Error', 'No se pudo enviar la notificación de prueba');
    }
  };

  /**
   * 🔔 Métodos para manejar componentes de notificación
   */
  const hideAlert = () => {
    setAlertConfig(prev => ({ ...prev, visible: false }));
  };

  const hideToast = () => {
    setToastConfig(prev => ({ ...prev, visible: false }));
  };

  const hidePushNotification = () => {
    setPushConfig(prev => ({ ...prev, visible: false }));
  };

  const handlePushAction = (action) => {
    console.log('Acción de push notification:', action);
    hidePushNotification();
  };

  /**
   * 🗑️ Limpiar todas las notificaciones
   */
  const clearAllNotifications = async () => {
    try {
      await NotificationService.cancelAllNotifications();
      showSuccess('Notificaciones Limpiadas', 'Todas las notificaciones programadas han sido canceladas');
    } catch (error) {
      showError('Error', 'No se pudieron limpiar las notificaciones');
    }
  };

  const value = {
    // Estado
    settings,
    permissions,
    loading,
    
    // Configuraciones de componentes
    alertConfig,
    toastConfig,
    pushConfig,
    
    // Métodos de configuración
    updateNotificationSettings,
    
    // Métodos de notificación
    showSuccess,
    showError,
    showInfo,
    
    // Métodos específicos de citas
    notifyCitaCreated,
    notifyCitaAccepted,
    notifyCitaRejected,
    notifyCitaModified,
    notifyCitaCancelled,
    scheduleCitaReminder,
    
    // Métodos de prueba y utilidades
    testNotification,
    clearAllNotifications,
    
    // Métodos para componentes
    hideAlert,
    hideToast,
    hidePushNotification,
    handlePushAction,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};