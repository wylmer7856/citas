import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  TextInput,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useCompleteNotifications from '../hooks/useCompleteNotifications';

/**
 * 🔔 Pantalla de Demostración del Sistema Completo de Notificaciones
 * Pantalla para probar TODAS las notificaciones del sistema SaludPlus EPS
 */
const CompleteNotificationDemoScreen = () => {
  const {
    isInitialized,
    permissionsGranted,
    scheduledNotifications,
    testNotification,
    notifyUserRegistration,
    notifyUserLogin,
    notifyProfileUpdate,
    notifyMedicoRegistration,
    notifyMedicoProfileUpdate,
    notifyMedicoAvailability,
    notifyPacienteRegistration,
    notifyPacienteProfileUpdate,
    notifyCitaCreated,
    notifyCitaConfirmed,
    notifyCitaRejected,
    notifyCitaCancelled,
    notifyCitaModified,
    notifyCitaReminder,
    notifyCitaCompleted,
    notifyHorarioCreated,
    notifyHorarioUpdated,
    notifyHorarioDeleted,
    notifyPasswordRecovery,
    notifyPasswordChanged,
    notifyLoginAttempt,
    notifyAdminNotification,
    notifySystemMaintenance,
    notifyDailyReport,
    notifyWeeklyReport,
    notifyMonthlySummary,
    notifyEmergency,
    cancelAllNotifications,
    getScheduledNotifications,
  } = useCompleteNotifications();

  const [showScheduledNotifications, setShowScheduledNotifications] = useState(false);
  const [testData, setTestData] = useState({
    usuarioNombre: 'Juan Pérez',
    email: 'juan@ejemplo.com',
    medicoNombre: 'Dr. María García',
    pacienteNombre: 'Ana López',
    especialidad: 'Cardiología',
    fechaHora: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    motivo: 'Consulta de rutina',
    citaId: 'CITA-001',
  });

  /**
   * 🧪 Ejecutar prueba de notificación
   */
  const executeTest = async (testFunction, params) => {
    try {
      Alert.alert(
        '🧪 Ejecutando Prueba',
        'Se enviará una notificación de prueba',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Ejecutar',
            onPress: async () => {
              try {
                const notificationId = await testFunction(params);
                Alert.alert(
                  '✅ Éxito',
                  `Notificación enviada con ID: ${notificationId}`,
                  [{ text: 'OK' }]
                );
              } catch (error) {
                Alert.alert(
                  '❌ Error',
                  `Error enviando notificación: ${error.message}`,
                  [{ text: 'OK' }]
                );
              }
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 📋 Mostrar notificaciones programadas
   */
  const showScheduled = async () => {
    try {
      const notifications = await getScheduledNotifications();
      setShowScheduledNotifications(true);
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 🗑️ Cancelar todas las notificaciones
   */
  const cancelAll = async () => {
    try {
      Alert.alert(
        '🗑️ Cancelar Todas las Notificaciones',
        '¿Estás seguro de que quieres cancelar todas las notificaciones programadas?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Confirmar',
            style: 'destructive',
            onPress: async () => {
              const success = await cancelAllNotifications();
              if (success) {
                Alert.alert('✅ Éxito', 'Todas las notificaciones han sido canceladas');
              } else {
                Alert.alert('❌ Error', 'Error cancelando las notificaciones');
              }
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 🧪 Renderizar botón de prueba
   */
  const renderTestButton = (title, icon, testFunction, params) => (
    <TouchableOpacity
      style={styles.testButton}
      onPress={() => executeTest(testFunction, params)}
    >
      <Ionicons name={icon} size={20} color="#fff" />
      <Text style={styles.testButtonText}>{title}</Text>
    </TouchableOpacity>
  );

  /**
   * 📋 Renderizar notificación programada
   */
  const renderScheduledNotification = ({ item }) => (
    <View style={styles.notificationItem}>
      <Text style={styles.notificationTitle}>{item.content.title}</Text>
      <Text style={styles.notificationBody}>{item.content.body}</Text>
      <Text style={styles.notificationDate}>
        Programada para: {new Date(item.trigger.value).toLocaleString()}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔔 Sistema Completo de Notificaciones</Text>
        <Text style={styles.subtitle}>SaludPlus EPS - Demostración</Text>
      </View>

      {/* Estado del Sistema */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Estado del Sistema</Text>
        <View style={styles.statusContainer}>
          <View style={styles.statusItem}>
            <Ionicons
              name={isInitialized ? 'checkmark-circle' : 'close-circle'}
              size={20}
              color={isInitialized ? '#4CAF50' : '#F44336'}
            />
            <Text style={styles.statusText}>
              {isInitialized ? 'Inicializado' : 'No inicializado'}
            </Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons
              name={permissionsGranted ? 'checkmark-circle' : 'close-circle'}
              size={20}
              color={permissionsGranted ? '#4CAF50' : '#F44336'}
            />
            <Text style={styles.statusText}>
              {permissionsGranted ? 'Permisos concedidos' : 'Permisos denegados'}
            </Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons name="notifications" size={20} color="#2196F3" />
            <Text style={styles.statusText}>
              {scheduledNotifications.length} notificaciones programadas
            </Text>
          </View>
        </View>
      </View>

      {/* Gestión General */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔧 Gestión General</Text>
        <View style={styles.buttonRow}>
          {renderTestButton('🧪 Prueba Básica', 'flask', testNotification)}
          {renderTestButton('📋 Ver Programadas', 'list', showScheduled)}
          {renderTestButton('🗑️ Cancelar Todas', 'trash', cancelAll)}
        </View>
      </View>

      {/* Notificaciones de Usuarios */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👤 Usuarios</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Registro Usuario',
            'person-add',
            notifyUserRegistration,
            {
              usuarioNombre: testData.usuarioNombre,
              email: testData.email,
              tipoUsuario: 'Paciente',
            }
          )}
          {renderTestButton(
            'Inicio de Sesión',
            'log-in',
            notifyUserLogin,
            {
              usuarioNombre: testData.usuarioNombre,
              email: testData.email,
              dispositivo: 'iPhone 15',
              ubicacion: 'Bogotá, Colombia',
            }
          )}
          {renderTestButton(
            'Actualizar Perfil',
            'create',
            notifyProfileUpdate,
            {
              usuarioNombre: testData.usuarioNombre,
              cambios: ['Teléfono', 'Dirección'],
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Médicos */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👨‍⚕️ Médicos</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Registro Médico',
            'medical',
            notifyMedicoRegistration,
            {
              medicoNombre: testData.medicoNombre,
              especialidad: testData.especialidad,
              email: 'maria@ejemplo.com',
            }
          )}
          {renderTestButton(
            'Perfil Médico',
            'person',
            notifyMedicoProfileUpdate,
            {
              medicoNombre: testData.medicoNombre,
              cambios: ['Especialidad', 'Horarios'],
            }
          )}
          {renderTestButton(
            'Disponibilidad',
            'time',
            notifyMedicoAvailability,
            {
              medicoNombre: testData.medicoNombre,
              disponibilidad: true,
              fecha: '2024-01-15',
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Pacientes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👤 Pacientes</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Registro Paciente',
            'person-add',
            notifyPacienteRegistration,
            {
              pacienteNombre: testData.pacienteNombre,
              email: 'ana@ejemplo.com',
              fechaNacimiento: '1990-05-15',
            }
          )}
          {renderTestButton(
            'Perfil Paciente',
            'person',
            notifyPacienteProfileUpdate,
            {
              pacienteNombre: testData.pacienteNombre,
              cambios: ['Historial médico', 'Contacto de emergencia'],
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Citas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📅 Citas</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Cita Creada',
            'calendar',
            notifyCitaCreated,
            {
              pacienteNombre: testData.pacienteNombre,
              medicoNombre: testData.medicoNombre,
              fechaHora: testData.fechaHora,
              motivo: testData.motivo,
              citaId: testData.citaId,
            }
          )}
          {renderTestButton(
            'Cita Confirmada',
            'checkmark-circle',
            notifyCitaConfirmed,
            {
              pacienteNombre: testData.pacienteNombre,
              medicoNombre: testData.medicoNombre,
              fechaHora: testData.fechaHora,
              motivo: testData.motivo,
              citaId: testData.citaId,
            }
          )}
          {renderTestButton(
            'Cita Rechazada',
            'close-circle',
            notifyCitaRejected,
            {
              pacienteNombre: testData.pacienteNombre,
              medicoNombre: testData.medicoNombre,
              fechaHora: testData.fechaHora,
              motivoRechazo: 'Horario no disponible',
              citaId: testData.citaId,
            }
          )}
        </View>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Cita Cancelada',
            'trash',
            notifyCitaCancelled,
            {
              pacienteNombre: testData.pacienteNombre,
              medicoNombre: testData.medicoNombre,
              fechaHora: testData.fechaHora,
              motivoCancelacion: 'Emergencia familiar',
              citaId: testData.citaId,
            }
          )}
          {renderTestButton(
            'Cita Modificada',
            'refresh',
            notifyCitaModified,
            {
              pacienteNombre: testData.pacienteNombre,
              medicoNombre: testData.medicoNombre,
              fechaHoraAnterior: testData.fechaHora,
              fechaHoraNueva: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
              motivo: 'Cambio de horario médico',
              citaId: testData.citaId,
            }
          )}
          {renderTestButton(
            'Recordatorio',
            'alarm',
            notifyCitaReminder,
            {
              pacienteNombre: testData.pacienteNombre,
              medicoNombre: testData.medicoNombre,
              fechaHora: testData.fechaHora,
              motivo: testData.motivo,
              horasAntes: 2,
              citaId: testData.citaId,
            }
          )}
        </View>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Cita Completada',
            'checkmark-done',
            notifyCitaCompleted,
            {
              pacienteNombre: testData.pacienteNombre,
              medicoNombre: testData.medicoNombre,
              fechaHora: testData.fechaHora,
              diagnostico: 'Paciente en buen estado de salud',
              citaId: testData.citaId,
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Horarios */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⏰ Horarios</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Horario Creado',
            'time',
            notifyHorarioCreated,
            {
              medicoNombre: testData.medicoNombre,
              fecha: '2024-01-15',
              horaInicio: '08:00',
              horaFin: '17:00',
              especialidad: testData.especialidad,
            }
          )}
          {renderTestButton(
            'Horario Actualizado',
            'refresh',
            notifyHorarioUpdated,
            {
              medicoNombre: testData.medicoNombre,
              fecha: '2024-01-15',
              cambios: ['Hora de inicio', 'Hora de fin'],
            }
          )}
          {renderTestButton(
            'Horario Eliminado',
            'trash',
            notifyHorarioDeleted,
            {
              medicoNombre: testData.medicoNombre,
              fecha: '2024-01-15',
              motivo: 'Emergencia médica',
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Seguridad */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔐 Seguridad</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Recuperación Contraseña',
            'key',
            notifyPasswordRecovery,
            {
              usuarioNombre: testData.usuarioNombre,
              codigoRecuperacion: '123456',
              email: testData.email,
            }
          )}
          {renderTestButton(
            'Contraseña Cambiada',
            'lock-closed',
            notifyPasswordChanged,
            {
              usuarioNombre: testData.usuarioNombre,
              email: testData.email,
              dispositivo: 'iPhone 15',
            }
          )}
          {renderTestButton(
            'Intento de Login',
            'shield-checkmark',
            notifyLoginAttempt,
            {
              usuarioNombre: testData.usuarioNombre,
              email: testData.email,
              dispositivo: 'Android',
              ubicacion: 'Medellín, Colombia',
              exitoso: true,
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Administración */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👑 Administración</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Notificación Admin',
            'crown',
            notifyAdminNotification,
            {
              titulo: 'Actualización del Sistema',
              mensaje: 'Se ha actualizado el sistema con nuevas funcionalidades',
              tipo: 'info',
              adminNombre: 'Admin Principal',
            }
          )}
          {renderTestButton(
            'Mantenimiento',
            'construct',
            notifySystemMaintenance,
            {
              titulo: 'Mantenimiento Programado',
              descripcion: 'Actualización de seguridad del sistema',
              fechaInicio: '2024-01-20 02:00:00',
              fechaFin: '2024-01-20 06:00:00',
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Reportes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Reportes</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Reporte Diario',
            'today',
            notifyDailyReport,
            {
              usuarioNombre: testData.usuarioNombre,
              totalCitas: 15,
              citasConfirmadas: 12,
              citasCanceladas: 3,
            }
          )}
          {renderTestButton(
            'Reporte Semanal',
            'calendar',
            notifyWeeklyReport,
            {
              usuarioNombre: testData.usuarioNombre,
              totalCitas: 85,
              citasConfirmadas: 78,
              citasCanceladas: 7,
              semana: 3,
            }
          )}
          {renderTestButton(
            'Resumen Mensual',
            'bar-chart',
            notifyMonthlySummary,
            {
              usuarioNombre: testData.usuarioNombre,
              totalCitas: 320,
              citasConfirmadas: 295,
              citasCanceladas: 25,
              mes: 'Enero',
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Emergencia */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚨 Emergencias</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Emergencia',
            'warning',
            notifyEmergency,
            {
              titulo: 'Sistema Fuera de Línea',
              mensaje: 'El sistema estará fuera de línea por 30 minutos',
              tipoEmergencia: 'Sistema',
              ubicacion: 'Servidor Principal',
            }
          )}
        </View>
      </View>

      {/* Modal de Notificaciones Programadas */}
      <Modal
        visible={showScheduledNotifications}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>📋 Notificaciones Programadas</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowScheduledNotifications(false)}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={scheduledNotifications}
            renderItem={renderScheduledNotification}
            keyExtractor={(item, index) => index.toString()}
            style={styles.notificationsList}
          />
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    marginTop: 5,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    minWidth: '45%',
  },
  statusText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  testButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    minWidth: '30%',
    justifyContent: 'center',
  },
  testButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 5,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  notificationsList: {
    flex: 1,
    padding: 15,
  },
  notificationItem: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  notificationBody: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  notificationDate: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default CompleteNotificationDemoScreen;



