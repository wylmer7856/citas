import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalNotifications } from '../hooks/useLocalNotifications';

/**
 * ⚙️ Pantalla de Configuración de Notificaciones
 * Permite al usuario configurar sus preferencias de notificación
 */
export default function NotificationSettingsScreen() {
  const {
    isInitialized,
    permissions,
    settings,
    updateSettings,
    requestPermissions,
    testNotification,
    getScheduledNotifications,
    cancelAllNotifications,
  } = useLocalNotifications();

  const [localSettings, setLocalSettings] = useState({
    citasConfirmadas: true,
    citasCanceladas: true,
    recordatorios: true,
    passwordRecovery: true,
    resumenMensual: true,
    sonido: true,
    vibracion: true,
    badge: true,
  });

  const [loading, setLoading] = useState(false);
  const [scheduledCount, setScheduledCount] = useState(0);

  useEffect(() => {
    if (settings) {
      setLocalSettings(settings);
    }
    loadScheduledCount();
  }, [settings]);

  /**
   * 📊 Cargar cantidad de notificaciones programadas
   */
  const loadScheduledCount = async () => {
    try {
      const notifications = await getScheduledNotifications();
      setScheduledCount(notifications.length);
    } catch (error) {
      console.error('Error cargando notificaciones programadas:', error);
    }
  };

  /**
   * 🔄 Actualizar configuración
   */
  const handleSettingChange = async (key, value) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    
    try {
      setLoading(true);
      const success = await updateSettings(newSettings);
      if (!success) {
        // Revertir cambio si falló
        setLocalSettings(localSettings);
        Alert.alert('Error', 'No se pudo actualizar la configuración');
      }
    } catch (error) {
      console.error('Error actualizando configuración:', error);
      setLocalSettings(localSettings);
      Alert.alert('Error', 'Error interno del servidor');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🧪 Probar notificaciones
   */
  const handleTestNotification = async () => {
    try {
      setLoading(true);
      const notificationId = await testNotification();
      if (notificationId) {
        Alert.alert(
          'Notificación de Prueba',
          'Se ha enviado una notificación de prueba. Deberías verla en unos segundos.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Error', 'No se pudo enviar la notificación de prueba');
      }
    } catch (error) {
      console.error('Error en prueba de notificación:', error);
      Alert.alert('Error', 'Error enviando notificación de prueba');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🗑️ Limpiar todas las notificaciones
   */
  const handleClearAllNotifications = () => {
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
              const success = await cancelAllNotifications();
              if (success) {
                setScheduledCount(0);
                Alert.alert('Éxito', 'Todas las notificaciones han sido canceladas');
              } else {
                Alert.alert('Error', 'No se pudieron cancelar las notificaciones');
              }
            } catch (error) {
              console.error('Error cancelando notificaciones:', error);
              Alert.alert('Error', 'Error interno del servidor');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  /**
   * 🔐 Solicitar permisos
   */
  const handleRequestPermissions = async () => {
    try {
      setLoading(true);
      const success = await requestPermissions();
      if (success) {
        Alert.alert('Éxito', 'Permisos de notificación concedidos');
      } else {
        Alert.alert(
          'Permisos Denegados',
          'Para recibir notificaciones, necesitas conceder permisos en la configuración del sistema.'
        );
      }
    } catch (error) {
      console.error('Error solicitando permisos:', error);
      Alert.alert('Error', 'Error solicitando permisos');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 📱 Renderizar configuración individual
   */
  const renderSettingItem = (key, title, description, icon) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <View style={styles.settingHeader}>
          <Ionicons name={icon} size={24} color="#2196F3" style={styles.settingIcon} />
          <Text style={styles.settingTitle}>{title}</Text>
        </View>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      <Switch
        value={localSettings[key]}
        onValueChange={(value) => handleSettingChange(key, value)}
        disabled={loading}
        trackColor={{ false: '#E0E0E0', true: '#4CAF50' }}
        thumbColor={localSettings[key] ? '#FFFFFF' : '#FFFFFF'}
      />
    </View>
  );

  /**
   * 📊 Renderizar estado del sistema
   */
  const renderSystemStatus = () => (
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
          Notificaciones Programadas: {scheduledCount}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Configuración de Notificaciones</Text>
          <Text style={styles.headerSubtitle}>
            Personaliza cómo recibes las notificaciones de SaludPlus EPS
          </Text>
        </View>

        {/* Estado del Sistema */}
        {renderSystemStatus()}

        {/* Configuraciones de Tipo de Notificación */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tipos de Notificación</Text>
          
          {renderSettingItem(
            'citasConfirmadas',
            'Citas Confirmadas',
            'Recibir notificaciones cuando el médico confirme tu cita',
            'checkmark-circle'
          )}
          
          {renderSettingItem(
            'citasCanceladas',
            'Citas Canceladas',
            'Recibir notificaciones cuando se cancele tu cita',
            'close-circle'
          )}
          
          {renderSettingItem(
            'recordatorios',
            'Recordatorios de Citas',
            'Recibir recordatorios antes de tus citas programadas',
            'time'
          )}
          
          {renderSettingItem(
            'passwordRecovery',
            'Recuperación de Contraseña',
            'Recibir códigos de recuperación de contraseña',
            'lock-closed'
          )}
          
          {renderSettingItem(
            'resumenMensual',
            'Resumen Mensual',
            'Recibir resumen mensual de tu actividad',
            'bar-chart'
          )}
        </View>

        {/* Configuraciones de Comportamiento */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Comportamiento</Text>
          
          {renderSettingItem(
            'sonido',
            'Sonido',
            'Reproducir sonido al recibir notificaciones',
            'volume-high'
          )}
          
          {renderSettingItem(
            'vibracion',
            'Vibración',
            'Vibrar al recibir notificaciones',
            'phone-portrait'
          )}
          
          {renderSettingItem(
            'badge',
            'Badge en Icono',
            'Mostrar número de notificaciones en el icono de la app',
            'ellipse'
          )}
        </View>

        {/* Acciones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acciones</Text>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleTestNotification}
            disabled={loading || !isInitialized}
          >
            <Ionicons name="notifications" size={24} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Probar Notificación</Text>
          </TouchableOpacity>

          {permissions?.status !== 'granted' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.warningButton]}
              onPress={handleRequestPermissions}
              disabled={loading}
            >
              <Ionicons name="shield-checkmark" size={24} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Conceder Permisos</Text>
            </TouchableOpacity>
          )}

          {scheduledCount > 0 && (
            <TouchableOpacity
              style={[styles.actionButton, styles.dangerButton]}
              onPress={handleClearAllNotifications}
              disabled={loading}
            >
              <Ionicons name="trash" size={24} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>
                Limpiar Notificaciones ({scheduledCount})
              </Text>
            </TouchableOpacity>
          )}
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
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flex: 1,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  settingIcon: {
    marginRight: 10,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  settingDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginLeft: 34,
  },
  actionButton: {
    backgroundColor: '#2196F3',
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
  warningButton: {
    backgroundColor: '#FF9800',
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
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



