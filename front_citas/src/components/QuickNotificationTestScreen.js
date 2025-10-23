import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useWhatsAppNotifications from '../hooks/useWhatsAppNotifications';

/**
 * 🧪 Pantalla de Prueba Rápida de Notificaciones
 * Pantalla simple para probar notificaciones en Expo Go
 */
const QuickNotificationTestScreen = () => {
  const {
    isInitialized,
    permissionsGranted,
    sendTestNotification,
    sendWhatsAppStyleNotification,
    sendCitaNotification,
    sendSecurityNotification,
  } = useWhatsAppNotifications();

  const [testCount, setTestCount] = useState(0);

  /**
   * 🧪 Probar notificación básica
   */
  const testBasicNotification = async () => {
    try {
      const notificationId = await sendTestNotification();
      setTestCount(prev => prev + 1);
      Alert.alert(
        '✅ Notificación Enviada',
        `ID: ${notificationId}\nPrueba #${testCount + 1}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 💬 Probar notificación estilo WhatsApp
   */
  const testWhatsAppStyle = async () => {
    try {
      const notificationId = await sendWhatsAppStyleNotification({
        title: '💬 Mensaje de Prueba',
        message: 'Esta es una notificación estilo WhatsApp que debería aparecer como un mensaje de chat.',
        senderName: 'Dr. María García',
        senderAvatar: '👨‍⚕️',
        channelId: 'whatsapp_style',
        categoryIdentifier: 'WHATSAPP_STYLE',
        data: {
          tipo: 'test',
          timestamp: Date.now(),
        },
      });

      Alert.alert(
        '✅ Mensaje Enviado',
        `Notificación estilo WhatsApp enviada con ID: ${notificationId}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 📅 Probar notificación de cita
   */
  const testCitaNotification = async () => {
    try {
      const notificationId = await sendCitaNotification({
        pacienteNombre: 'Ana López',
        medicoNombre: 'Dr. María García',
        fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        motivo: 'Consulta de rutina',
        tipo: 'created',
      });

      Alert.alert(
        '✅ Cita Notificada',
        `Notificación de cita enviada con ID: ${notificationId}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 🔐 Probar notificación de seguridad
   */
  const testSecurityNotification = async () => {
    try {
      const notificationId = await sendSecurityNotification({
        tipo: 'login',
        usuarioNombre: 'Juan Pérez',
        dispositivo: 'iPhone 15',
        ubicacion: 'Bogotá, Colombia',
      });

      Alert.alert(
        '✅ Seguridad Notificada',
        `Notificación de seguridad enviada con ID: ${notificationId}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 🚀 Probar todas las notificaciones
   */
  const testAllNotifications = async () => {
    try {
      Alert.alert(
        '🚀 Prueba Completa',
        'Se enviarán 4 notificaciones diferentes para probar el sistema completo.',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Ejecutar',
            onPress: async () => {
              try {
                // Enviar todas las notificaciones con delay
                await sendTestNotification();
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                await sendWhatsAppStyleNotification({
                  title: '💬 Mensaje de Prueba',
                  message: 'Esta es una notificación estilo WhatsApp que debería aparecer como un mensaje de chat.',
                  senderName: 'Dr. María García',
                  senderAvatar: '👨‍⚕️',
                  channelId: 'whatsapp_style',
                  categoryIdentifier: 'WHATSAPP_STYLE',
                  data: { tipo: 'test', timestamp: Date.now() },
                });
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                await sendCitaNotification({
                  pacienteNombre: 'Ana López',
                  medicoNombre: 'Dr. María García',
                  fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
                  motivo: 'Consulta de rutina',
                  tipo: 'created',
                });
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                await sendSecurityNotification({
                  tipo: 'login',
                  usuarioNombre: 'Juan Pérez',
                  dispositivo: 'iPhone 15',
                  ubicacion: 'Bogotá, Colombia',
                });

                Alert.alert(
                  '✅ Prueba Completa',
                  'Se han enviado 4 notificaciones diferentes. Revisa tu dispositivo para verlas.',
                  [{ text: 'OK' }]
                );
              } catch (error) {
                Alert.alert('❌ Error', error.message);
              }
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🧪 Prueba Rápida de Notificaciones</Text>
        <Text style={styles.subtitle}>Expo Go - SaludPlus EPS</Text>
      </View>

      {/* Estado del Sistema */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Estado del Sistema</Text>
        <View style={styles.statusContainer}>
          <View style={styles.statusItem}>
            <Ionicons
              name={isInitialized ? 'checkmark-circle' : 'close-circle'}
              size={24}
              color={isInitialized ? '#4CAF50' : '#F44336'}
            />
            <Text style={styles.statusText}>
              {isInitialized ? 'Sistema Inicializado' : 'Sistema No Inicializado'}
            </Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons
              name={permissionsGranted ? 'checkmark-circle' : 'close-circle'}
              size={24}
              color={permissionsGranted ? '#4CAF50' : '#F44336'}
            />
            <Text style={styles.statusText}>
              {permissionsGranted ? 'Permisos Concedidos' : 'Permisos Denegados'}
            </Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons name="flask" size={24} color="#2196F3" />
            <Text style={styles.statusText}>
              Pruebas Realizadas: {testCount}
            </Text>
          </View>
        </View>
      </View>

      {/* Instrucciones */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Instrucciones</Text>
        <Text style={styles.instructionText}>
          1. Asegúrate de que tu dispositivo tenga permisos de notificación
        </Text>
        <Text style={styles.instructionText}>
          2. Las notificaciones aparecerán en la parte superior de la pantalla
        </Text>
        <Text style={styles.instructionText}>
          3. Toca las notificaciones para interactuar con ellas
        </Text>
        <Text style={styles.instructionText}>
          4. Las notificaciones estilo WhatsApp aparecerán como mensajes de chat
        </Text>
      </View>

      {/* Botones de Prueba */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🧪 Pruebas Disponibles</Text>
        
        <TouchableOpacity
          style={styles.testButton}
          onPress={testBasicNotification}
        >
          <Ionicons name="flask" size={24} color="#fff" />
          <Text style={styles.testButtonText}>Prueba Básica</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testWhatsAppStyle}
        >
          <Ionicons name="chatbubbles" size={24} color="#fff" />
          <Text style={styles.testButtonText}>Estilo WhatsApp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testCitaNotification}
        >
          <Ionicons name="calendar" size={24} color="#fff" />
          <Text style={styles.testButtonText}>Notificación de Cita</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testSecurityNotification}
        >
          <Ionicons name="shield-checkmark" size={24} color="#fff" />
          <Text style={styles.testButtonText}>Notificación de Seguridad</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.testButton, styles.allTestButton]}
          onPress={testAllNotifications}
        >
          <Ionicons name="rocket" size={24} color="#fff" />
          <Text style={styles.testButtonText}>Probar Todas</Text>
        </TouchableOpacity>
      </View>

      {/* Información Adicional */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ Información</Text>
        <Text style={styles.infoText}>
          • Las notificaciones funcionan solo en dispositivos físicos
        </Text>
        <Text style={styles.infoText}>
          • Expo Go soporta notificaciones locales
        </Text>
        <Text style={styles.infoText}>
          • Las notificaciones aparecen en la parte superior de la pantalla
        </Text>
        <Text style={styles.infoText}>
          • Puedes interactuar con las notificaciones tocándolas
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#25D366',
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
    flexDirection: 'column',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  testButton: {
    backgroundColor: '#25D366',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    justifyContent: 'center',
  },
  allTestButton: {
    backgroundColor: '#2196F3',
  },
  testButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
});

export default QuickNotificationTestScreen;



