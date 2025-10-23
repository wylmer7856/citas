import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  FlatList,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useWhatsAppNotifications from '../hooks/useWhatsAppNotifications';

/**
 * 📱 Pantalla de Demostración de Notificaciones Estilo WhatsApp
 * Pantalla para probar notificaciones que funcionan en Expo Go
 */
const WhatsAppNotificationDemoScreen = () => {
  const {
    isInitialized,
    permissionsGranted,
    scheduledNotifications,
    receivedNotifications,
    sendTestNotification,
    sendWhatsAppStyleNotification,
    sendCitaNotification,
    sendSecurityNotification,
    sendAdminNotification,
    cancelAllNotifications,
    getScheduledNotifications,
    getReceivedNotifications,
  } = useWhatsAppNotifications();

  const [showScheduledNotifications, setShowScheduledNotifications] = useState(false);
  const [showReceivedNotifications, setShowReceivedNotifications] = useState(false);
  const [customMessage, setCustomMessage] = useState('');
  const [customSender, setCustomSender] = useState('Dr. María García');
  const [customTitle, setCustomTitle] = useState('Mensaje Importante');

  /**
   * 🧪 Ejecutar prueba de notificación
   */
  const executeTest = async (testFunction, params) => {
    try {
      Alert.alert(
        '🧪 Ejecutando Prueba',
        'Se enviará una notificación estilo WhatsApp',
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
   * 💬 Enviar mensaje personalizado
   */
  const sendCustomMessage = async () => {
    if (!customMessage.trim()) {
      Alert.alert('❌ Error', 'Por favor ingresa un mensaje');
      return;
    }

    try {
      const notificationId = await sendWhatsAppStyleNotification({
        title: customTitle,
        message: customMessage,
        senderName: customSender,
        senderAvatar: '👨‍⚕️',
        channelId: 'whatsapp_style',
        categoryIdentifier: 'WHATSAPP_STYLE',
        data: {
          tipo: 'custom',
          timestamp: Date.now(),
        },
      });

      Alert.alert(
        '✅ Mensaje Enviado',
        `Notificación enviada con ID: ${notificationId}`,
        [{ text: 'OK' }]
      );

      // Limpiar campos
      setCustomMessage('');
      setCustomTitle('Mensaje Importante');
      setCustomSender('Dr. María García');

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
   * 🔔 Mostrar notificaciones recibidas
   */
  const showReceived = async () => {
    try {
      const notifications = await getReceivedNotifications();
      setShowReceivedNotifications(true);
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

  /**
   * 🔔 Renderizar notificación recibida
   */
  const renderReceivedNotification = ({ item }) => (
    <View style={styles.notificationItem}>
      <Text style={styles.notificationTitle}>{item.content.title}</Text>
      <Text style={styles.notificationBody}>{item.content.body}</Text>
      <Text style={styles.notificationDate}>
        Recibida: {new Date(item.date).toLocaleString()}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📱 Notificaciones Estilo WhatsApp</Text>
        <Text style={styles.subtitle}>SaludPlus EPS - Expo Go</Text>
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
              {scheduledNotifications.length} programadas
            </Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons name="chatbubbles" size={20} color="#25D366" />
            <Text style={styles.statusText}>
              {receivedNotifications.length} recibidas
            </Text>
          </View>
        </View>
      </View>

      {/* Gestión General */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔧 Gestión General</Text>
        <View style={styles.buttonRow}>
          {renderTestButton('🧪 Prueba Básica', 'flask', sendTestNotification)}
          {renderTestButton('📋 Ver Programadas', 'list', showScheduled)}
          {renderTestButton('🔔 Ver Recibidas', 'chatbubbles', showReceived)}
          {renderTestButton('🗑️ Cancelar Todas', 'trash', cancelAll)}
        </View>
      </View>

      {/* Mensaje Personalizado */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💬 Mensaje Personalizado</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Título del mensaje"
          value={customTitle}
          onChangeText={setCustomTitle}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Nombre del remitente"
          value={customSender}
          onChangeText={setCustomSender}
        />
        
        <TextInput
          style={[styles.input, styles.messageInput]}
          placeholder="Escribe tu mensaje aquí..."
          value={customMessage}
          onChangeText={setCustomMessage}
          multiline
          numberOfLines={3}
        />
        
        <TouchableOpacity
          style={styles.sendButton}
          onPress={sendCustomMessage}
        >
          <Ionicons name="send" size={20} color="#fff" />
          <Text style={styles.sendButtonText}>Enviar Mensaje</Text>
        </TouchableOpacity>
      </View>

      {/* Notificaciones de Citas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📅 Citas Médicas</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Nueva Cita',
            'calendar',
            sendCitaNotification,
            {
              pacienteNombre: 'Ana López',
              medicoNombre: 'Dr. María García',
              fechaHora: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              motivo: 'Consulta de rutina',
              tipo: 'created',
            }
          )}
          {renderTestButton(
            'Cita Confirmada',
            'checkmark-circle',
            sendCitaNotification,
            {
              pacienteNombre: 'Ana López',
              medicoNombre: 'Dr. María García',
              fechaHora: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
              motivo: 'Consulta de rutina',
              tipo: 'confirmed',
            }
          )}
          {renderTestButton(
            'Recordatorio',
            'alarm',
            sendCitaNotification,
            {
              pacienteNombre: 'Ana López',
              medicoNombre: 'Dr. María García',
              fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
              motivo: 'Consulta de rutina',
              tipo: 'reminder',
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Seguridad */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔐 Seguridad</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Inicio de Sesión',
            'log-in',
            sendSecurityNotification,
            {
              tipo: 'login',
              usuarioNombre: 'Juan Pérez',
              dispositivo: 'iPhone 15',
              ubicacion: 'Bogotá, Colombia',
            }
          )}
          {renderTestButton(
            'Recuperación',
            'key',
            sendSecurityNotification,
            {
              tipo: 'password_recovery',
              usuarioNombre: 'Juan Pérez',
              codigoRecuperacion: '123456',
            }
          )}
          {renderTestButton(
            'Contraseña Cambiada',
            'lock-closed',
            sendSecurityNotification,
            {
              tipo: 'password_changed',
              usuarioNombre: 'Juan Pérez',
              dispositivo: 'iPhone 15',
            }
          )}
        </View>
      </View>

      {/* Notificaciones de Administración */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👑 Administración</Text>
        <View style={styles.buttonRow}>
          {renderTestButton(
            'Mensaje Admin',
            'crown',
            sendAdminNotification,
            {
              titulo: 'Actualización del Sistema',
              mensaje: 'Se ha actualizado el sistema con nuevas funcionalidades',
              adminNombre: 'Admin Principal',
              tipo: 'info',
            }
          )}
          {renderTestButton(
            'Advertencia',
            'warning',
            sendAdminNotification,
            {
              titulo: 'Mantenimiento Programado',
              mensaje: 'El sistema estará en mantenimiento mañana de 2:00 a 6:00 AM',
              adminNombre: 'Admin Principal',
              tipo: 'warning',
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

      {/* Modal de Notificaciones Recibidas */}
      <Modal
        visible={showReceivedNotifications}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>🔔 Notificaciones Recibidas</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowReceivedNotifications(false)}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={receivedNotifications}
            renderItem={renderReceivedNotification}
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
    backgroundColor: '#25D366',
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
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  messageInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  sendButton: {
    backgroundColor: '#25D366',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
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
    borderLeftColor: '#25D366',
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

export default WhatsAppNotificationDemoScreen;



