import { useState } from 'react';

export const useToast = () => {
  const [toastConfig, setToastConfig] = useState({
    visible: false,
    type: 'info',
    title: '',
    message: '',
    duration: 4000,
  });

  const showToast = ({
    type = 'info',
    title = '',
    message,
    duration = 4000,
  }) => {
    setToastConfig({
      visible: true,
      type,
      title,
      message,
      duration,
    });
  };

  const hideToast = () => {
    setToastConfig(prev => ({ ...prev, visible: false }));
  };

  const showSuccess = (message, title = 'Éxito') => {
    showToast({
      type: 'success',
      title,
      message,
      duration: 3000,
    });
  };

  const showError = (message, title = 'Error') => {
    showToast({
      type: 'error',
      title,
      message,
      duration: 5000,
    });
  };

  const showWarning = (message, title = 'Advertencia') => {
    showToast({
      type: 'warning',
      title,
      message,
      duration: 4000,
    });
  };

  const showInfo = (message, title = 'Información') => {
    showToast({
      type: 'info',
      title,
      message,
      duration: 3000,
    });
  };

  return {
    toastConfig,
    showToast,
    hideToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};



