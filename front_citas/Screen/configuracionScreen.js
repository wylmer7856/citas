import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NotificationService } from '../src/services/NotificationService';
import { EmailService } from '../src/services/EmailService';
import { useNotifications } from '../src/context/NotificationContext';
import ExpoGoWarning from '../src/components/ExpoGoWarning';
import NetworkTester from '../src/components/NetworkTester';

export default function ConfiguracionScreen() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    notifications: false,
    email: false,
    pushNotifications: false,
    emailReminders: false,
    soundEnabled: true,
    vibrationEnabled: true,
  });
  const [permissions, setPermissions] = useState({
    notifications: false,
    email: false,
  });

  const { showSuccess, showError, showInfo } = useNotifications();

  // Cargar configuración al iniciar
  useEffect(() => {
    loadSettings();
  }, []);

  // Recargar al volver a enfocar la pantalla
  useFocusEffect(
    React.useCallback(() => {
      loadSettings();
    }, [])
  );

  /**
   * 📋 Cargar configuración actual
   */
  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Obtener configuración de notificaciones
      const notificationSettings = await NotificationService.getNotificationSettings();
      
      // Obtener configuración de correos
      const emailConfig = await EmailService.getEmailConfig();
      
      setSettings({
        notifications: notificationSettings.notifications,
        email: notificationSettings.email,
        pushNotifications: notificationSettings.notifications,
        emailReminders: notificationSettings.email,
        soundEnabled: true,
        vibrationEnabled: true,
      });

      setPermissions({
        notifications: notificationSettings.permissions.notifications,
        email: emailConfig.enabled,
      });

    } catch (error) {
      console.error('Error cargando configuración:', error);
      showError('Error', 'No se pudo cargar la configuración');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🔔 Toggle notificaciones push
   */
  const togglePushNotifications = async (value) => {
    try {
      if (value && !permissions.notifications) {
        const granted = await NotificationService.requestPermissions();
        if (!granted) {
          showError('Permisos Requeridos', 'Se necesitan permisos para activar las notificaciones');
          return;
        }
        setPermissions(prev => ({ ...prev, notifications: true }));
      }

      await NotificationService.updateNotificationSettings({
        notifications: value,
        email: settings.email
      });

      setSettings(prev => ({ ...prev, notifications: value, pushNotifications: value }));
      
      showSuccess(
        'Configuración Actualizada',
        value ? 'Notificaciones push activadas' : 'Notificaciones push desactivadas'
      );
    } catch (error) {
      console.error('Error actualizando notificaciones:', error);
      showError('Error', 'No se pudo actualizar la configuración');
    }
  };

  /**
   * 📧 Toggle correos automáticos
   */
  const toggleEmailNotifications = async (value) => {
    try {
      await NotificationService.updateNotificationSettings({
        notifications: settings.notifications,
        email: value
      });

      setSettings(prev => ({ ...prev, email: value, emailReminders: value }));
      
      showSuccess(
        'Configuración Actualizada',
        value ? 'Correos automáticos activados' : 'Correos automáticos desactivados'
      );
    } catch (error) {
      console.error('Error actualizando correos:', error);
      showError('Error', 'No se pudo actualizar la configuración');
    }
  };

  /**
   * 🔊 Toggle sonido
   */
  const toggleSound = (value) => {
    setSettings(prev => ({ ...prev, soundEnabled: value }));
    showInfo('Sonido', value ? 'Sonido activado' : 'Sonido desactivado');
  };

  /**
   * 📳 Toggle vibración
   */
  const toggleVibration = (value) => {
    setSettings(prev => ({ ...prev, vibrationEnabled: value }));
    showInfo('Vibración', value ? 'Vibración activada' : 'Vibración desactivada');
  };

  /**
   * 🧪 Probar notificación
   */
  const testNotification = async () => {
    try {
      if (!settings.notifications) {
        showError('Notificaciones Desactivadas', 'Activa las notificaciones para probar');
        return;
      }

      await NotificationService.scheduleLocalNotification({
        title: '🔔 Prueba de Notificación',
        body: 'Esta es una notificación de prueba del sistema',
        data: { type: 'test' },
        trigger: { seconds: 2 }
      });

      showSuccess('Notificación Programada', 'Recibirás una notificación en 2 segundos');
    } catch (error) {
      console.error('Error probando notificación:', error);
      showError('Error', 'No se pudo enviar la notificación de prueba');
    }
  };

  /**
   * 📧 Probar correo
   */
  const testEmail = async () => {
    try {
      if (!settings.email) {
        showError('Correos Desactivados', 'Activa los correos automáticos para probar');
        return;
      }

      // Aquí necesitarías obtener el email del usuario actual
      const userEmail = 'usuario@ejemplo.com'; // Reemplazar con email real
      
      await EmailService.sendWelcomeEmail({
        usuarioEmail: userEmail,
        usuarioNombre: 'Usuario de Prueba',
        tipoUsuario: 'paciente'
      });

      showSuccess('Correo Enviado', 'Se ha enviado un correo de prueba');
    } catch (error) {
      console.error('Error probando correo:', error);
      showError('Error', 'No se pudo enviar el correo de prueba');
    }
  };

  /**
   * 🗑️ Limpiar notificaciones programadas
   */
  const clearScheduledNotifications = async () => {
    Alert.alert(
      'Limpiar Notificaciones',
      '¿Estás seguro de que quieres cancelar todas las notificaciones programadas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: async () => {
            try {
              await NotificationService.cancelAllNotifications();
              showSuccess('Notificaciones Limpiadas', 'Todas las notificaciones programadas han sido canceladas');
            } catch (error) {
              showError('Error', 'No se pudieron limpiar las notificaciones');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Cargando configuración...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>⚙️ Configuración</Text>
          <Text style={styles.subtitle}>Personaliza tu experiencia</Text>
        </View>

        {/* Advertencia de Expo Go */}
        <ExpoGoWarning />

        {/* Verificador de Red */}
        <NetworkTester />

        {/* Sección de Notificaciones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Notificaciones</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Notificaciones Push</Text>
              <Text style={styles.settingDescription}>
                Recibe notificaciones sobre citas y recordatorios
              </Text>
            </View>
            <Switch
              value={settings.pushNotifications}
              onValueChange={togglePushNotifications}
              trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              thumbColor={settings.pushNotifications ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Correos Automáticos</Text>
              <Text style={styles.settingDescription}>
                Recibe confirmaciones y recordatorios por correo
              </Text>
            </View>
            <Switch
              value={settings.emailReminders}
              onValueChange={toggleEmailNotifications}
              trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              thumbColor={settings.emailReminders ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Sonido</Text>
              <Text style={styles.settingDescription}>
                Reproducir sonido en las notificaciones
              </Text>
            </View>
            <Switch
              value={settings.soundEnabled}
              onValueChange={toggleSound}
              trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              thumbColor={settings.soundEnabled ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Vibración</Text>
              <Text style={styles.settingDescription}>
                Vibrar al recibir notificaciones
              </Text>
            </View>
            <Switch
              value={settings.vibrationEnabled}
              onValueChange={toggleVibration}
              trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              thumbColor={settings.vibrationEnabled ? '#FFFFFF' : '#FFFFFF'}
            />
          </View>
        </View>

        {/* Sección de Pruebas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧪 Pruebas</Text>
          
          <TouchableOpacity style={styles.testButton} onPress={testNotification}>
            <Text style={styles.testButtonText}>🔔 Probar Notificación</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.testButton} onPress={testEmail}>
            <Text style={styles.testButtonText}>📧 Probar Correo</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.testButton, styles.dangerButton]} 
            onPress={clearScheduledNotifications}
          >
            <Text style={styles.testButtonText}>🗑️ Limpiar Notificaciones</Text>
          </TouchableOpacity>
        </View>

        {/* Estado de Permisos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Estado de Permisos</Text>
          
          <View style={styles.permissionItem}>
            <Text style={styles.permissionLabel}>Notificaciones Push:</Text>
            <Text style={[
              styles.permissionStatus,
              { color: permissions.notifications ? '#34C759' : '#FF3B30' }
            ]}>
              {permissions.notifications ? '✅ Permitido' : '❌ Denegado'}
            </Text>
          </View>

          <View style={styles.permissionItem}>
            <Text style={styles.permissionLabel}>Correos Automáticos:</Text>
            <Text style={[
              styles.permissionStatus,
              { color: permissions.email ? '#34C759' : '#FF3B30' }
            ]}>
              {permissions.email ? '✅ Habilitado' : '❌ Deshabilitado'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  section: {
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 18,
  },
  testButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  dangerButton: {
    backgroundColor: '#FF3B30',
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  permissionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  permissionLabel: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  permissionStatus: {
    fontSize: 14,
    fontWeight: '500',
  },
});
