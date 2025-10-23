import { useState, useEffect } from 'react';
import CompleteNotificationService from '../services/CompleteNotificationService';

/**
 * 🔔 Hook para Sistema Completo de Notificaciones
 * Hook personalizado para manejar todas las notificaciones del sistema SaludPlus EPS
 */
const useCompleteNotifications = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [scheduledNotifications, setScheduledNotifications] = useState([]);

  /**
   * 🚀 Inicializar el sistema de notificaciones
   */
  const initializeNotifications = async () => {
    try {
      console.log('🔔 Inicializando sistema completo de notificaciones...');
      const success = await CompleteNotificationService.initialize();
      
      if (success) {
        setIsInitialized(true);
        setPermissionsGranted(true);
        console.log('✅ Sistema de notificaciones inicializado correctamente');
      } else {
        console.log('❌ Error inicializando sistema de notificaciones');
      }
      
      return success;
    } catch (error) {
      console.error('❌ Error inicializando notificaciones:', error);
      return false;
    }
  };

  /**
   * 🧪 Probar notificación básica
   */
  const testNotification = async () => {
    try {
      const notificationId = await CompleteNotificationService.testNotification();
      console.log(`🧪 Notificación de prueba enviada: ${notificationId}`);
      return notificationId;
    } catch (error) {
      console.error('❌ Error enviando notificación de prueba:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE USUARIOS ===
  // ========================================

  /**
   * 👤 Notificar registro de usuario
   */
  const notifyUserRegistration = async ({ usuarioNombre, email, tipoUsuario }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyUserRegistration({
        usuarioNombre,
        email,
        tipoUsuario,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando registro de usuario:', error);
      throw error;
    }
  };

  /**
   * 🔐 Notificar inicio de sesión
   */
  const notifyUserLogin = async ({ usuarioNombre, email, dispositivo, ubicacion }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyUserLogin({
        usuarioNombre,
        email,
        dispositivo,
        ubicacion,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando inicio de sesión:', error);
      throw error;
    }
  };

  /**
   * ✏️ Notificar actualización de perfil
   */
  const notifyProfileUpdate = async ({ usuarioNombre, cambios }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyProfileUpdate({
        usuarioNombre,
        cambios,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando actualización de perfil:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE MÉDICOS ===
  // ========================================

  /**
   * 👨‍⚕️ Notificar registro de médico
   */
  const notifyMedicoRegistration = async ({ medicoNombre, especialidad, email }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyMedicoRegistration({
        medicoNombre,
        especialidad,
        email,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando registro de médico:', error);
      throw error;
    }
  };

  /**
   * 📋 Notificar actualización de perfil médico
   */
  const notifyMedicoProfileUpdate = async ({ medicoNombre, cambios }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyMedicoProfileUpdate({
        medicoNombre,
        cambios,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando actualización de perfil médico:', error);
      throw error;
    }
  };

  /**
   * ⏰ Notificar cambio de disponibilidad médica
   */
  const notifyMedicoAvailability = async ({ medicoNombre, disponibilidad, fecha }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyMedicoAvailability({
        medicoNombre,
        disponibilidad,
        fecha,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando disponibilidad médica:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE PACIENTES ===
  // ========================================

  /**
   * 👤 Notificar registro de paciente
   */
  const notifyPacienteRegistration = async ({ pacienteNombre, email, fechaNacimiento }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyPacienteRegistration({
        pacienteNombre,
        email,
        fechaNacimiento,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando registro de paciente:', error);
      throw error;
    }
  };

  /**
   * 📋 Notificar actualización de perfil de paciente
   */
  const notifyPacienteProfileUpdate = async ({ pacienteNombre, cambios }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyPacienteProfileUpdate({
        pacienteNombre,
        cambios,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando actualización de perfil de paciente:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE CITAS ===
  // ========================================

  /**
   * 📅 Notificar cita creada
   */
  const notifyCitaCreated = async ({ pacienteNombre, medicoNombre, fechaHora, motivo, citaId }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyCitaCreated({
        pacienteNombre,
        medicoNombre,
        fechaHora,
        motivo,
        citaId,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando cita creada:', error);
      throw error;
    }
  };

  /**
   * ✅ Notificar cita confirmada
   */
  const notifyCitaConfirmed = async ({ pacienteNombre, medicoNombre, fechaHora, motivo, citaId }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyCitaConfirmed({
        pacienteNombre,
        medicoNombre,
        fechaHora,
        motivo,
        citaId,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando cita confirmada:', error);
      throw error;
    }
  };

  /**
   * ❌ Notificar cita rechazada
   */
  const notifyCitaRejected = async ({ pacienteNombre, medicoNombre, fechaHora, motivoRechazo, citaId }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyCitaRejected({
        pacienteNombre,
        medicoNombre,
        fechaHora,
        motivoRechazo,
        citaId,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando cita rechazada:', error);
      throw error;
    }
  };

  /**
   * 🗑️ Notificar cita cancelada
   */
  const notifyCitaCancelled = async ({ pacienteNombre, medicoNombre, fechaHora, motivoCancelacion, citaId }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyCitaCancelled({
        pacienteNombre,
        medicoNombre,
        fechaHora,
        motivoCancelacion,
        citaId,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando cita cancelada:', error);
      throw error;
    }
  };

  /**
   * 🔄 Notificar cita modificada
   */
  const notifyCitaModified = async ({ pacienteNombre, medicoNombre, fechaHoraAnterior, fechaHoraNueva, motivo, citaId }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyCitaModified({
        pacienteNombre,
        medicoNombre,
        fechaHoraAnterior,
        fechaHoraNueva,
        motivo,
        citaId,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando cita modificada:', error);
      throw error;
    }
  };

  /**
   * ⏰ Notificar recordatorio de cita
   */
  const notifyCitaReminder = async ({ pacienteNombre, medicoNombre, fechaHora, motivo, horasAntes, citaId }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyCitaReminder({
        pacienteNombre,
        medicoNombre,
        fechaHora,
        motivo,
        horasAntes,
        citaId,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando recordatorio de cita:', error);
      throw error;
    }
  };

  /**
   * ✅ Notificar cita completada
   */
  const notifyCitaCompleted = async ({ pacienteNombre, medicoNombre, fechaHora, diagnostico, citaId }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyCitaCompleted({
        pacienteNombre,
        medicoNombre,
        fechaHora,
        diagnostico,
        citaId,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando cita completada:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE HORARIOS ===
  // ========================================

  /**
   * ⏰ Notificar horario creado
   */
  const notifyHorarioCreated = async ({ medicoNombre, fecha, horaInicio, horaFin, especialidad }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyHorarioCreated({
        medicoNombre,
        fecha,
        horaInicio,
        horaFin,
        especialidad,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando horario creado:', error);
      throw error;
    }
  };

  /**
   * 🔄 Notificar horario actualizado
   */
  const notifyHorarioUpdated = async ({ medicoNombre, fecha, cambios }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyHorarioUpdated({
        medicoNombre,
        fecha,
        cambios,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando horario actualizado:', error);
      throw error;
    }
  };

  /**
   * 🗑️ Notificar horario eliminado
   */
  const notifyHorarioDeleted = async ({ medicoNombre, fecha, motivo }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyHorarioDeleted({
        medicoNombre,
        fecha,
        motivo,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando horario eliminado:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE SEGURIDAD ===
  // ========================================

  /**
   * 🔐 Notificar código de recuperación
   */
  const notifyPasswordRecovery = async ({ usuarioNombre, codigoRecuperacion, email }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyPasswordRecovery({
        usuarioNombre,
        codigoRecuperacion,
        email,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando código de recuperación:', error);
      throw error;
    }
  };

  /**
   * 🔒 Notificar cambio de contraseña
   */
  const notifyPasswordChanged = async ({ usuarioNombre, email, dispositivo }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyPasswordChanged({
        usuarioNombre,
        email,
        dispositivo,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando cambio de contraseña:', error);
      throw error;
    }
  };

  /**
   * 🚨 Notificar intento de inicio de sesión
   */
  const notifyLoginAttempt = async ({ usuarioNombre, email, dispositivo, ubicacion, exitoso }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyLoginAttempt({
        usuarioNombre,
        email,
        dispositivo,
        ubicacion,
        exitoso,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando intento de inicio de sesión:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE ADMINISTRACIÓN ===
  // ========================================

  /**
   * 👑 Notificar administrador
   */
  const notifyAdminNotification = async ({ titulo, mensaje, tipo, adminNombre }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyAdminNotification({
        titulo,
        mensaje,
        tipo,
        adminNombre,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando administrador:', error);
      throw error;
    }
  };

  /**
   * 🔧 Notificar mantenimiento del sistema
   */
  const notifySystemMaintenance = async ({ titulo, descripcion, fechaInicio, fechaFin }) => {
    try {
      const notificationId = await CompleteNotificationService.notifySystemMaintenance({
        titulo,
        descripcion,
        fechaInicio,
        fechaFin,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando mantenimiento:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE REPORTES ===
  // ========================================

  /**
   * 📊 Notificar reporte diario
   */
  const notifyDailyReport = async ({ usuarioNombre, totalCitas, citasConfirmadas, citasCanceladas }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyDailyReport({
        usuarioNombre,
        totalCitas,
        citasConfirmadas,
        citasCanceladas,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando reporte diario:', error);
      throw error;
    }
  };

  /**
   * 📈 Notificar reporte semanal
   */
  const notifyWeeklyReport = async ({ usuarioNombre, totalCitas, citasConfirmadas, citasCanceladas, semana }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyWeeklyReport({
        usuarioNombre,
        totalCitas,
        citasConfirmadas,
        citasCanceladas,
        semana,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando reporte semanal:', error);
      throw error;
    }
  };

  /**
   * 📊 Notificar resumen mensual
   */
  const notifyMonthlySummary = async ({ usuarioNombre, totalCitas, citasConfirmadas, citasCanceladas, mes }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyMonthlySummary({
        usuarioNombre,
        totalCitas,
        citasConfirmadas,
        citasCanceladas,
        mes,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando resumen mensual:', error);
      throw error;
    }
  };

  // ========================================
  // === NOTIFICACIONES DE EMERGENCIA ===
  // ========================================

  /**
   * 🚨 Notificar emergencia
   */
  const notifyEmergency = async ({ titulo, mensaje, tipoEmergencia, ubicacion }) => {
    try {
      const notificationId = await CompleteNotificationService.notifyEmergency({
        titulo,
        mensaje,
        tipoEmergencia,
        ubicacion,
      });
      return notificationId;
    } catch (error) {
      console.error('❌ Error notificando emergencia:', error);
      throw error;
    }
  };

  // ========================================
  // === FUNCIONES DE GESTIÓN ===
  // ========================================

  /**
   * 🗑️ Cancelar notificación específica
   */
  const cancelNotification = async (notificationId) => {
    try {
      const success = await CompleteNotificationService.cancelNotification(notificationId);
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
      const success = await CompleteNotificationService.cancelAllNotifications();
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
      const notifications = await CompleteNotificationService.getScheduledNotifications();
      setScheduledNotifications(notifications);
      return notifications;
    } catch (error) {
      console.error('❌ Error obteniendo notificaciones programadas:', error);
      return [];
    }
  };

  // ========================================
  // === EFECTOS ===
  // ========================================

  /**
   * 🚀 Inicializar al montar el componente
   */
  useEffect(() => {
    initializeNotifications();
  }, []);

  /**
   * 📋 Cargar notificaciones programadas
   */
  useEffect(() => {
    if (isInitialized) {
      getScheduledNotifications();
    }
  }, [isInitialized]);

  // ========================================
  // === RETORNO DEL HOOK ===
  // ========================================

  return {
    // Estado
    isInitialized,
    permissionsGranted,
    scheduledNotifications,

    // Inicialización
    initializeNotifications,
    testNotification,

    // Usuarios
    notifyUserRegistration,
    notifyUserLogin,
    notifyProfileUpdate,

    // Médicos
    notifyMedicoRegistration,
    notifyMedicoProfileUpdate,
    notifyMedicoAvailability,

    // Pacientes
    notifyPacienteRegistration,
    notifyPacienteProfileUpdate,

    // Citas
    notifyCitaCreated,
    notifyCitaConfirmed,
    notifyCitaRejected,
    notifyCitaCancelled,
    notifyCitaModified,
    notifyCitaReminder,
    notifyCitaCompleted,

    // Horarios
    notifyHorarioCreated,
    notifyHorarioUpdated,
    notifyHorarioDeleted,

    // Seguridad
    notifyPasswordRecovery,
    notifyPasswordChanged,
    notifyLoginAttempt,

    // Administración
    notifyAdminNotification,
    notifySystemMaintenance,

    // Reportes
    notifyDailyReport,
    notifyWeeklyReport,
    notifyMonthlySummary,

    // Emergencias
    notifyEmergency,

    // Gestión
    cancelNotification,
    cancelAllNotifications,
    getScheduledNotifications,
  };
};

export default useCompleteNotifications;



