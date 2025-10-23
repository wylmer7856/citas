import React from 'react';
import CustomAlert from './CustomAlert';
import ToastNotification from './ToastNotification';
import PushNotification from './PushNotification';
import { useNotifications } from '../context/NotificationContext';

const GlobalNotifications = () => {
  const { 
    alertConfig, 
    toastConfig, 
    pushConfig,
    hideAlert, 
    hideToast,
    hidePushNotification,
    handlePushAction
  } = useNotifications();

  return (
    <>
      {/* Alerta Modal Global */}
      <CustomAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        showCancel={alertConfig.showCancel}
        onClose={hideAlert}
        onConfirm={alertConfig.onConfirm}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
      />

      {/* Notificación Toast Global */}
      <ToastNotification
        visible={toastConfig.visible}
        type={toastConfig.type}
        title={toastConfig.title}
        message={toastConfig.message}
        duration={toastConfig.duration}
        onHide={hideToast}
      />

      {/* Notificación Push Avanzada */}
      <PushNotification
        visible={pushConfig.visible}
        type={pushConfig.type}
        title={pushConfig.title}
        message={pushConfig.message}
        data={pushConfig.data}
        duration={pushConfig.duration}
        onHide={hidePushNotification}
        onAction={handlePushAction}
        showActions={pushConfig.showActions}
        actions={pushConfig.actions}
      />
    </>
  );
};

export default GlobalNotifications;



