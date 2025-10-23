import { useState } from 'react';

export const useCustomAlert = () => {
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    type: 'error',
    title: '',
    message: '',
    showCancel: false,
    onConfirm: null,
    confirmText: 'OK',
    cancelText: 'Cancelar',
  });

  const showAlert = ({
    type = 'error',
    title,
    message,
    showCancel = false,
    onConfirm = null,
    confirmText = 'OK',
    cancelText = 'Cancelar',
  }) => {
    setAlertConfig({
      visible: true,
      type,
      title,
      message,
      showCancel,
      onConfirm,
      confirmText,
      cancelText,
    });
  };

  const hideAlert = () => {
    setAlertConfig(prev => ({ ...prev, visible: false }));
  };

  const showSuccess = (title, message, onConfirm = null) => {
    showAlert({
      type: 'success',
      title,
      message,
      confirmText: '¡Perfecto!',
      onConfirm,
    });
  };

  const showError = (title, message, onConfirm = null) => {
    showAlert({
      type: 'error',
      title,
      message,
      confirmText: 'Entendido',
      onConfirm,
    });
  };

  const showWarning = (title, message, onConfirm = null) => {
    showAlert({
      type: 'warning',
      title,
      message,
      confirmText: 'Continuar',
      onConfirm,
    });
  };

  const showInfo = (title, message, onConfirm = null) => {
    showAlert({
      type: 'info',
      title,
      message,
      confirmText: 'OK',
      onConfirm,
    });
  };

  const showConfirm = (title, message, onConfirm, onCancel = null) => {
    showAlert({
      type: 'warning',
      title,
      message,
      showCancel: true,
      confirmText: 'Sí',
      cancelText: 'No',
      onConfirm: () => {
        if (onConfirm) onConfirm();
        hideAlert();
      },
    });
  };

  return {
    alertConfig,
    showAlert,
    hideAlert,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showConfirm,
  };
};



