import { useCallback } from 'react';
import { NotificationService } from '../services/NotificationService';
import { EmailService } from '../services/EmailService';
import { useNotifications } from '../context/NotificationContext';

/**
 * 🎯 Hook personalizado para manejo avanzado de notificaciones
 * 
 * Proporciona funciones específicas para diferentes tipos de eventos
 * en la aplicación de citas médicas
 */
export const useNotificationManager = () => {
  const { showSuccess, showError, showInfo, showWarning } = useNotifications();

  /**
   * 🏥 Notificar nueva cita creada
   */
  const notifyNuevaCita = useCallback(async ({
    pacienteEmail,
    pacienteNombre,
    medicoNombre,
    fecha,
    hora,
    especialidad,
    citaId
  }) => {
    try {
      // Notificación push local
      await NotificationService.scheduleLocalNotification({
        title: '✅ Nueva Cita Confirmada',
        body: `Tu cita con ${medicoNombre} ha sido confirmada para el ${fecha} a las ${hora}`,
        data: {
          type: 'nueva_cita',
          citaId,
          action: 'ver_cita'
        }
      });

      // Correo de confirmación
      await NotificationService.sendCitaConfirmationEmail({
        pacienteEmail,
        pacienteNombre,
        medicoNombre,
        fecha,
        hora,
        especialidad,
        citaId
      });

      showSuccess('Cita Confirmada', 'Se ha enviado la confirmación por correo y notificación');
    } catch (error) {
      console.error('Error notificando nueva cita:', error);
      showError('Error', 'No se pudo enviar la confirmación completa');
    }
  }, [showSuccess, showError]);

  /**
   * 📅 Programar recordatorios de cita
   */
  const scheduleCitaReminders = useCallback(async ({
    citaId,
    pacienteNombre,
    medicoNombre,
    fecha,
    hora,
    pacienteEmail
  }) => {
    try {
      const reminders = ['1_dia', '1_hora', '30_min'];
      const scheduledReminders = [];

      for (const tipo of reminders) {
        // Notificación push
        const notificationId = await NotificationService.scheduleCitaReminder({
          citaId,
          pacienteNombre,
          medicoNombre,
          fecha,
          hora,
          tipoRecordatorio: tipo
        });

        if (notificationId) {
          scheduledReminders.push(notificationId);
        }

        // Correo de recordatorio (solo para recordatorios de 1 día)
        if (tipo === '1_dia') {
          await NotificationService.sendCitaReminderEmail({
            pacienteEmail,
            pacienteNombre,
            medicoNombre,
            fecha,
            hora,
            especialidad: 'Consulta General',
            citaId,
            tipoRecordatorio: tipo
          });
        }
      }

      showSuccess('Recordatorios Programados', `Se han programado ${scheduledReminders.length} recordatorios`);
      return scheduledReminders;
    } catch (error) {
      console.error('Error programando recordatorios:', error);
      showError('Error', 'No se pudieron programar todos los recordatorios');
      return [];
    }
  }, [showSuccess, showError]);

  /**
   * ❌ Notificar cancelación de cita
   */
  const notifyCitaCancelada = useCallback(async ({
    pacienteEmail,
    pacienteNombre,
    medicoNombre,
    fecha,
    hora,
    especialidad,
    motivo = 'Cancelación solicitada'
  }) => {
    try {
      // Notificación push inmediata
      await NotificationService.scheduleLocalNotification({
        title: '❌ Cita Cancelada',
        body: `Tu cita con ${medicoNombre} del ${fecha} ha sido cancelada`,
        data: {
          type: 'cita_cancelada',
          motivo
        },
        trigger: { seconds: 1 }
      });

      // Correo de cancelación
      await EmailService.sendCitaCancelled({
        pacienteEmail,
        pacienteNombre,
        medicoNombre,
        fecha,
        hora,
        especialidad,
        motivo
      });

      showSuccess('Cita Cancelada', 'Se ha notificado la cancelación');
    } catch (error) {
      console.error('Error notificando cancelación:', error);
      showError('Error', 'No se pudo enviar la notificación de cancelación');
    }
  }, [showSuccess, showError]);

  /**
   * 🔄 Notificar reprogramación de cita
   */
  const notifyCitaReprogramada = useCallback(async ({
    pacienteEmail,
    pacienteNombre,
    medicoNombre,
    fechaAnterior,
    horaAnterior,
    fechaNueva,
    horaNueva,
    especialidad,
    motivo = 'Reprogramación solicitada'
  }) => {
    try {
      // Notificación push inmediata
      await NotificationService.scheduleLocalNotification({
        title: '🔄 Cita Reprogramada',
        body: `Tu cita con ${medicoNombre} ha sido reprogramada para el ${fechaNueva} a las ${horaNueva}`,
        data: {
          type: 'cita_reprogramada',
          motivo
        },
        trigger: { seconds: 1 }
      });

      // Correo de reprogramación
      await EmailService.sendCitaRescheduled({
        pacienteEmail,
        pacienteNombre,
        medicoNombre,
        fechaAnterior,
        horaAnterior,
        fechaNueva,
        horaNueva,
        especialidad,
        motivo
      });

      showSuccess('Cita Reprogramada', 'Se ha notificado la reprogramación');
    } catch (error) {
      console.error('Error notificando reprogramación:', error);
      showError('Error', 'No se pudo enviar la notificación de reprogramación');
    }
  }, [showSuccess, showError]);

  /**
   * 👋 Notificar nuevo usuario registrado
   */
  const notifyNuevoUsuario = useCallback(async ({
    usuarioEmail,
    usuarioNombre,
    tipoUsuario = 'paciente',
    passwordTemporal = null
  }) => {
    try {
      // Notificación push para administradores
      await NotificationService.scheduleLocalNotification({
        title: '👤 Nuevo Usuario Registrado',
        body: `Se ha registrado un nuevo ${tipoUsuario}: ${usuarioNombre}`,
        data: {
          type: 'nuevo_usuario',
          usuarioNombre,
          tipoUsuario
        }
      });

      // Correo de bienvenida
      await EmailService.sendWelcomeEmail({
        usuarioEmail,
        usuarioNombre,
        tipoUsuario,
        passwordTemporal
      });

      showSuccess('Usuario Registrado', 'Se ha enviado el correo de bienvenida');
    } catch (error) {
      console.error('Error notificando nuevo usuario:', error);
      showError('Error', 'No se pudo enviar la notificación completa');
    }
  }, [showSuccess, showError]);

  /**
   * 🔐 Notificar restablecimiento de contraseña
   */
  const notifyPasswordReset = useCallback(async ({
    usuarioEmail,
    usuarioNombre,
    resetToken
  }) => {
    try {
      await EmailService.sendPasswordReset({
        usuarioEmail,
        usuarioNombre,
        resetToken
      });

      showSuccess('Correo Enviado', 'Se ha enviado el enlace para restablecer la contraseña');
    } catch (error) {
      console.error('Error enviando reset de contraseña:', error);
      showError('Error', 'No se pudo enviar el correo de restablecimiento');
    }
  }, [showSuccess, showError]);

  /**
   * 📊 Notificar reporte generado
   */
  const notifyReporteGenerado = useCallback(async ({
    destinatarioEmail,
    destinatarioNombre,
    tipoReporte,
    datos,
    periodo
  }) => {
    try {
      await EmailService.sendReport({
        destinatarioEmail,
        destinatarioNombre,
        tipoReporte,
        datos,
        periodo
      });

      showSuccess('Reporte Enviado', `Se ha enviado el reporte ${tipoReporte} por correo`);
    } catch (error) {
      console.error('Error enviando reporte:', error);
      showError('Error', 'No se pudo enviar el reporte');
    }
  }, [showSuccess, showError]);

  /**
   * ⚠️ Notificar advertencia del sistema
   */
  const notifyAdvertenciaSistema = useCallback(async ({
    titulo,
    mensaje,
    tipo = 'warning',
    usuarios = []
  }) => {
    try {
      // Notificación push para usuarios específicos
      if (usuarios.length > 0) {
        for (const usuario of usuarios) {
          await NotificationService.scheduleLocalNotification({
            title: `⚠️ ${titulo}`,
            body: mensaje,
            data: {
              type: 'advertencia_sistema',
              timestamp: new Date().toISOString()
            }
          });
        }
      }

      showWarning(titulo, mensaje);
    } catch (error) {
      console.error('Error notificando advertencia:', error);
      showError('Error', 'No se pudo enviar la advertencia');
    }
  }, [showWarning, showError]);

  /**
   * 🎉 Notificar actualización de la app
   */
  const notifyActualizacionApp = useCallback(async ({
    version,
    nuevasCaracteristicas = [],
    usuarios = []
  }) => {
    try {
      const mensaje = nuevasCaracteristicas.length > 0 
        ? `Nueva versión ${version} disponible con mejoras`
        : `Nueva versión ${version} disponible`;

      // Notificación push para todos los usuarios
      await NotificationService.scheduleLocalNotification({
        title: '🎉 Nueva Actualización',
        body: mensaje,
        data: {
          type: 'actualizacion_app',
          version,
          nuevasCaracteristicas
        }
      });

      showInfo('Nueva Actualización', mensaje);
    } catch (error) {
      console.error('Error notificando actualización:', error);
      showError('Error', 'No se pudo enviar la notificación de actualización');
    }
  }, [showInfo, showError]);

  /**
   * 🧹 Limpiar notificaciones de una cita específica
   */
  const limpiarNotificacionesCita = useCallback(async (citaId) => {
    try {
      const notifications = await NotificationService.getScheduledNotifications();
      const notificationsToCancel = notifications.filter(
        notification => notification.content.data?.citaId === citaId
      );

      for (const notification of notificationsToCancel) {
        await NotificationService.cancelNotification(notification.identifier);
      }

      showSuccess('Notificaciones Limpiadas', `Se cancelaron ${notificationsToCancel.length} notificaciones`);
    } catch (error) {
      console.error('Error limpiando notificaciones:', error);
      showError('Error', 'No se pudieron limpiar las notificaciones');
    }
  }, [showSuccess, showError]);

  /**
   * 📋 Obtener estadísticas de notificaciones
   */
  const getEstadisticasNotificaciones = useCallback(async () => {
    try {
      const notifications = await NotificationService.getScheduledNotifications();
      const emailStats = await EmailService.getEmailStats();
      
      return {
        notificacionesProgramadas: notifications.length,
        estadisticasCorreos: emailStats,
        ultimaActualizacion: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      return null;
    }
  }, []);

  return {
    // Funciones principales
    notifyNuevaCita,
    scheduleCitaReminders,
    notifyCitaCancelada,
    notifyCitaReprogramada,
    notifyNuevoUsuario,
    notifyPasswordReset,
    notifyReporteGenerado,
    notifyAdvertenciaSistema,
    notifyActualizacionApp,
    limpiarNotificacionesCita,
    getEstadisticasNotificaciones,

    // Funciones de utilidad
    showSuccess,
    showError,
    showInfo,
    showWarning
  };
};
