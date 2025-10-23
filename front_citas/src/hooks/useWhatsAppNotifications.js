import { useState, useEffect } from 'react';
import WhatsAppStyleNotificationService from '../services/WhatsAppStyleNotificationService';

/**
 * 📱 Hook para Notificaciones Estilo WhatsApp
 * Hook personalizado para manejar notificaciones estilo WhatsApp en Expo Go
 */
const useWhatsAppNotifications = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [scheduledNotifications, setScheduledNotifications] = useState([]);
  const [receivedNotifications, setReceivedNotifications] = useState([]);

  /**
   * 🚀 Inicializar el sistema de notificaciones
   */
  const initializeNotifications = async () => {
    try {
      console.log('📱 Inicializando notificaciones estilo WhatsApp...');
      const success = await WhatsAppStyleNotificationService.initialize();
      
      if (success) {
        setIsInitialized(true);
        setPermissionsGranted(true);
        console.log('✅ Notificaciones estilo WhatsApp inicializadas');
      } else {
        console.log('❌ Error inicializando notificaciones');
      }
      
      return success;
    } catch (error) {
      console.error('❌ Error inicializando notificaciones:', error);
      return false;
    }
  };

  /**
   * 🧪 Enviar notificación de prueba
   */
  const sendTestNotification = async () => {
    try {
      const notificationId = await WhatsAppStyleNotificationService.sendTestNotification();
      console.log(`🧪 Notificación de prueba enviada: ${notificationId}`);
      return notificationId;
    } catch (error) {
      console.error('❌ Error enviando notificación de prueba:', error);
      throw error;
    }
  };

  /**
   * 💬 Enviar notificación estilo WhatsApp personalizada
   */
  const sendWhatsAppStyleNotification = async ({
    title,
    message,
    senderName,
    senderAvatar,
    timestamp,
    channelId,
    categoryIdentifier,
    data,
  }) => {
    try {
      const notificationId = await WhatsAppStyleNotificationService.sendWhatsAppStyleNotification({
        title,
        message,
        senderName,
        senderAvatar,
        timestamp,
        channelId,
        categoryIdentifier,
        data,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error enviando notificación estilo WhatsApp:', error);
      throw error;
    }
  };

  /**
   * 📅 Enviar notificación de cita
   */
  const sendCitaNotification = async ({
    pacienteNombre,
    medicoNombre,
    fechaHora,
    motivo,
    tipo = 'created',
  }) => {
    try {
      const notificationId = await WhatsAppStyleNotificationService.sendCitaNotification({
        pacienteNombre,
        medicoNombre,
        fechaHora,
        motivo,
        tipo,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error enviando notificación de cita:', error);
      throw error;
    }
  };

  /**
   * 🔐 Enviar notificación de seguridad
   */
  const sendSecurityNotification = async ({
    tipo,
    usuarioNombre,
    dispositivo,
    ubicacion,
    codigoRecuperacion,
  }) => {
    try {
      const notificationId = await WhatsAppStyleNotificationService.sendSecurityNotification({
        tipo,
        usuarioNombre,
        dispositivo,
        ubicacion,
        codigoRecuperacion,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error enviando notificación de seguridad:', error);
      throw error;
    }
  };

  /**
   * 👑 Enviar notificación de administrador
   */
  const sendAdminNotification = async ({
    titulo,
    mensaje,
    adminNombre,
    tipo = 'info',
  }) => {
    try {
      const notificationId = await WhatsAppStyleNotificationService.sendAdminNotification({
        titulo,
        mensaje,
        adminNombre,
        tipo,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error enviando notificación de administrador:', error);
      throw error;
    }
  };

  /**
   * 🗑️ Cancelar notificación específica
   */
  const cancelNotification = async (notificationId) => {
    try {
      const success = await WhatsAppStyleNotificationService.cancelNotification(notificationId);
      return success;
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
      const success = await WhatsAppStyleNotificationService.cancelAllNotifications();
      if (success) {
        setScheduledNotifications([]);
      }
      return success;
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
      const notifications = await WhatsAppStyleNotificationService.getScheduledNotifications();
      setScheduledNotifications(notifications);
      return notifications;
    } catch (error) {
      console.error('❌ Error obteniendo notificaciones programadas:', error);
      return [];
    }
  };

  /**
   * 🔔 Obtener notificaciones recibidas
   */
  const getReceivedNotifications = async () => {
    try {
      const notifications = await WhatsAppStyleNotificationService.getReceivedNotifications();
      setReceivedNotifications(notifications);
      return notifications;
    } catch (error) {
      console.error('❌ Error obteniendo notificaciones recibidas:', error);
      return [];
    }
  };

  /**
   * 🚀 Inicializar al montar el componente
   */
  useEffect(() => {
    initializeNotifications();
  }, []);

  /**
   * 📋 Cargar notificaciones al inicializar
   */
  useEffect(() => {
    if (isInitialized) {
      getScheduledNotifications();
      getReceivedNotifications();
    }
  }, [isInitialized]);

  return {
    // Estado
    isInitialized,
    permissionsGranted,
    scheduledNotifications,
    receivedNotifications,

    // Inicialización
    initializeNotifications,
    sendTestNotification,

    // Notificaciones específicas
    sendWhatsAppStyleNotification,
    sendCitaNotification,
    sendSecurityNotification,
    sendAdminNotification,

    // Gestión
    cancelNotification,
    cancelAllNotifications,
    getScheduledNotifications,
    getReceivedNotifications,
  };
};

export default useWhatsAppNotifications;



