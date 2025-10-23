import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalNotifications } from '../hooks/useLocalNotifications';

/**
 * 🧪 Componente de Demostración de Notificaciones Locales
 * Permite probar todas las funcionalidades de notificaciones
 */
export default function NotificationDemoScreen() {
  const {
    isInitialized,
    permissions,
    notifyCitaConfirmed,
    notifyCitaCancelled,
    notifyCitaReminder,
    notifyPasswordRecovery,
    notifyWelcome,
    notifyMonthlySummary,
    testNotification,
    getScheduledNotifications,
    cancelAllNotifications,
  } = useLocalNotifications();

  const [loading, setLoading] = useState(false);
  const [scheduledCount, setScheduledCount] = useState(0);

  /**
   * 📊 Cargar cantidad de notificaciones programadas
   */
  const loadScheduledCount = async () => {
    try {
      const notifications = await getScheduledNotifications();
      setScheduledCount(notifications.length);
    } catch (error) {
      console.error('Error cargando notificaciones:', error);
    }
  };

  React.useEffect(() => {
    loadScheduledCount();
  }, []);

  /**
   * 🧪 Probar notificación de cita confirmada
   */
  const testCitaConfirmed = async () => {
    try {
      setLoading(true);
      await notifyCitaConfirmed({
        pacienteNombre: 'Juan Pérez',
        medicoNombre: 'Dr. María González',
        fechaHora: '2024-01-15T10:00:00',
        motivo: 'Consulta general',
        citaId: '12345',
      });
      Alert.alert('Éxito', 'Notificación de cita confirmada enviada');
      loadScheduledCount();
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar la notificación');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🧪 Probar notificación de cita cancelada
   */
  const testCitaCancelled = async () => {
    try {
      setLoading(true);
      await notifyCitaCancelled({
        pacienteNombre: 'Juan Pérez',
        medicoNombre: 'Dr. María González',
        fechaHora: '2024-01-15T10:00:00',
        motivoCancelacion: 'Emergencia médica del doctor',
        citaId: '12345',
      });
      Alert.alert('Éxito', 'Notificación de cita cancelada enviada');
      loadScheduledCount();
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar la notificación');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🧪 Probar recordatorio de cita
   */
  const testCitaReminder = async () => {
    try {
      setLoading(true);
      await notifyCitaReminder({
        pacienteNombre: 'Juan Pérez',
        medicoNombre: 'Dr. María González',
        fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 horas en el futuro
        motivo: 'Consulta general',
        horasAntes: 1,
        citaId: '12345',
      });
      Alert.alert('Éxito', 'Recordatorio de cita programado para 1 hora');
      loadScheduledCount();
    } catch (error) {
      Alert.alert('Error', 'No se pudo programar el recordatorio');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🧪 Probar notificación de código de recuperación
   */
  const testPasswordRecovery = async () => {
    try {
      setLoading(true);
      await notifyPasswordRecovery({
        usuarioNombre: 'Juan Pérez',
        codigoRecuperacion: '123456',
        email: 'juan@ejemplo.com',
      });
      Alert.alert('Éxito', 'Notificación de código de recuperación enviada');
      loadScheduledCount();
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar la notificación');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🧪 Probar notificación de bienvenida
   */
  const testWelcome = async () => {
    try {
      setLoading(true);
      await notifyWelcome({
        usuarioNombre: 'Juan Pérez',
        tipoUsuario: 'PACIENTE',
      });
      Alert.alert('Éxito', 'Notificación de bienvenida enviada');
      loadScheduledCount();
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar la notificación');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🧪 Probar notificación de resumen mensual
   */
  const testMonthlySummary = async () => {
    try {
      setLoading(true);
      await notifyMonthlySummary({
        usuarioNombre: 'Juan Pérez',
        totalCitas: 5,
        citasConfirmadas: 4,
        citasCanceladas: 1,
        mes: 'Enero 2024',
      });
      Alert.alert('Éxito', 'Notificación de resumen mensual enviada');
      loadScheduledCount();
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar la notificación');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🧪 Probar notificación básica
   */
  const testBasicNotification = async () => {
    try {
      setLoading(true);
      await testNotification();
      Alert.alert('Éxito', 'Notificación de prueba enviada');
      loadScheduledCount();
    } catch (error) {
      Alert.alert('Error', 'No se pudo enviar la notificación');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🗑️ Limpiar todas las notificaciones
   */
  const clearAllNotifications = async () => {
    Alert.alert(
      'Limpiar Notificaciones',
      `¿Estás seguro de que quieres cancelar todas las ${scheduledCount} notificaciones programadas?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await cancelAllNotifications();
              setScheduledCount(0);
              Alert.alert('Éxito', 'Todas las notificaciones han sido canceladas');
            } catch (error) {
              Alert.alert('Error', 'No se pudieron cancelar las notificaciones');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  /**
   * 📱 Renderizar botón de prueba
   */
  const renderTestButton = (title, onPress, icon, color = '#2196F3') => (
    <TouchableOpacity
      style={[styles.testButton, { backgroundColor: color }]}
      onPress={onPress}
      disabled={loading || !isInitialized}
    >
      <Ionicons name={icon} size={24} color="#FFFFFF" />
      <Text style={styles.testButtonText}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🧪 Demo de Notificaciones</Text>
          <Text style={styles.headerSubtitle}>
            Prueba todas las funcionalidades de notificaciones locales
          </Text>
        </View>

        {/* Estado del Sistema */}
        <View style={styles.statusContainer}>
          <Text style={styles.statusTitle}>Estado del Sistema</Text>
          
          <View style={styles.statusItem}>
            <Ionicons 
              name={isInitialized ? 'checkmark-circle' : 'close-circle'} 
              size={20} 
              color={isInitialized ? '#4CAF50' : '#F44336'} 
            />
            <Text style={styles.statusText}>
              Servicio: {isInitialized ? 'Activo' : 'Inactivo'}
            </Text>
          </View>

          <View style={styles.statusItem}>
            <Ionicons 
              name={permissions?.status === 'granted' ? 'checkmark-circle' : 'warning'} 
              size={20} 
              color={permissions?.status === 'granted' ? '#4CAF50' : '#FF9800'} 
            />
            <Text style={styles.statusText}>
              Permisos: {permissions?.status === 'granted' ? 'Concedidos' : 'Pendientes'}
            </Text>
          </View>

          <View style={styles.statusItem}>
            <Ionicons name="time" size={20} color="#2196F3" />
            <Text style={styles.statusText}>
              Programadas: {scheduledCount}
            </Text>
          </View>
        </View>

        {/* Botones de Prueba */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notificaciones de Citas</Text>
          
          {renderTestButton(
            'Cita Confirmada',
            testCitaConfirmed,
            'checkmark-circle',
            '#4CAF50'
          )}
          
          {renderTestButton(
            'Cita Cancelada',
            testCitaCancelled,
            'close-circle',
            '#F44336'
          )}
          
          {renderTestButton(
            'Recordatorio',
            testCitaReminder,
            'time',
            '#FF9800'
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notificaciones del Sistema</Text>
          
          {renderTestButton(
            'Código Recuperación',
            testPasswordRecovery,
            'lock-closed',
            '#9C27B0'
          )}
          
          {renderTestButton(
            'Bienvenida',
            testWelcome,
            'hand-left',
            '#00BCD4'
          )}
          
          {renderTestButton(
            'Resumen Mensual',
            testMonthlySummary,
            'bar-chart',
            '#607D8B'
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pruebas Generales</Text>
          
          {renderTestButton(
            'Notificación Básica',
            testBasicNotification,
            'notifications',
            '#2196F3'
          )}
          
          {scheduledCount > 0 && (
            <TouchableOpacity
              style={[styles.testButton, styles.dangerButton]}
              onPress={clearAllNotifications}
              disabled={loading}
            >
              <Ionicons name="trash" size={24} color="#FFFFFF" />
              <Text style={styles.testButtonText}>
                Limpiar Todas ({scheduledCount})
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Información */}
        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>ℹ️ Información</Text>
          <Text style={styles.infoText}>
            • Las notificaciones locales funcionan perfectamente en Expo Go{'\n'}
            • Los recordatorios se programan para el futuro{'\n'}
            • Las notificaciones inmediatas se muestran en 2 segundos{'\n'}
            • Puedes configurar el comportamiento en Configuración
          </Text>
        </View>

        {/* Loading Overlay */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Procesando...</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E3F2FD',
    lineHeight: 22,
  },
  statusContainer: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 16,
    color: '#666666',
    marginLeft: 10,
  },
  section: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    marginTop: 0,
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
    color: '#333333',
    padding: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    margin: 15,
    marginTop: 0,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  infoContainer: {
    backgroundColor: '#E3F2FD',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0D47A1',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#0D47A1',
    lineHeight: 20,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666666',
  },
});



