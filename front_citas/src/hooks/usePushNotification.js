import { useState } from 'react';

/**
 * 🔔 Hook para notificaciones push avanzadas
 * 
 * Maneja el estado y las funciones para notificaciones push
 * con acciones interactivas y diferentes tipos
 */
export const usePushNotification = () => {
  const [pushConfig, setPushConfig] = useState({
    visible: false,
    type: 'info',
    title: '',
    message: '',
    data: {},
    duration: 5000,
    showActions: false,
    actions: [],
  });

  const showPushNotification = ({
    type = 'info',
    title = '',
    message,
    data = {},
    duration = 5000,
    showActions = false,
    actions = [],
  }) => {
    setPushConfig({
      visible: true,
      type,
      title,
      message,
      data,
      duration,
      showActions,
      actions,
    });
  };

  const hidePushNotification = () => {
    setPushConfig(prev => ({ ...prev, visible: false }));
  };

  const showSuccessPush = (message, title = 'Éxito', data = {}) => {
    showPushNotification({
      type: 'success',
      title,
      message,
      data,
      duration: 4000,
    });
  };

  const showErrorPush = (message, title = 'Error', data = {}) => {
    showPushNotification({
      type: 'error',
      title,
      message,
      data,
      duration: 6000,
    });
  };

  const showWarningPush = (message, title = 'Advertencia', data = {}) => {
    showPushNotification({
      type: 'warning',
      title,
      message,
      data,
      duration: 5000,
    });
  };

  const showInfoPush = (message, title = 'Información', data = {}) => {
    showPushNotification({
      type: 'info',
      title,
      message,
      data,
      duration: 4000,
    });
  };

  const showCitaPush = (message, title = 'Nueva Cita', data = {}) => {
    showPushNotification({
      type: 'cita',
      title,
      message,
      data,
      duration: 5000,
      showActions: true,
      actions: [
        { label: 'Ver Cita', action: 'ver_cita' },
        { label: 'Recordar', action: 'recordar' }
      ],
    });
  };

  const showRecordatorioPush = (message, title = 'Recordatorio', data = {}) => {
    showPushNotification({
      type: 'recordatorio',
      title,
      message,
      data,
      duration: 5000,
      showActions: true,
      actions: [
        { label: 'Ver Cita', action: 'ver_cita' },
        { label: 'Posponer', action: 'posponer' }
      ],
    });
  };

  const handlePushAction = (action, data) => {
    console.log('Acción de notificación push:', action, data);
    
    // Aquí puedes manejar diferentes acciones
    switch (action.action) {
      case 'ver_cita':
        // Navegar a la pantalla de citas
        console.log('Navegando a ver cita:', data);
        break;
      case 'recordar':
        // Programar recordatorio adicional
        console.log('Programando recordatorio:', data);
        break;
      case 'posponer':
        // Posponer recordatorio
        console.log('Posponiendo recordatorio:', data);
        break;
      default:
        console.log('Acción no reconocida:', action.action);
    }
  };

  return {
    pushConfig,
    showPushNotification,
    hidePushNotification,
    showSuccessPush,
    showErrorPush,
    showWarningPush,
    showInfoPush,
    showCitaPush,
    showRecordatorioPush,
    handlePushAction,
  };
};
