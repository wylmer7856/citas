import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import VisibleNotificationService from '../services/VisibleNotificationService';

/**
 * 🔔 Pantalla de Prueba de Notificaciones Visibles
 * Pantalla para probar notificaciones que SÍ se ven en Expo Go
 */
const VisibleNotificationTestScreen = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [scheduledNotifications, setScheduledNotifications] = useState([]);
  const [receivedNotifications, setReceivedNotifications] = useState([]);
  const [showScheduledModal, setShowScheduledModal] = useState(false);
  const [showReceivedModal, setShowReceivedModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('Mensaje de Prueba');
  const [customBody, setCustomBody] = useState('Esta es una notificación de prueba que deberías ver en tu dispositivo');
  const [testCount, setTestCount] = useState(0);

  /**
   * 🚀 Inicializar el sistema
   */
  const initializeSystem = async () => {
    try {
      console.log('🚀 Inicializando sistema de notificaciones visibles...');
      const success = await VisibleNotificationService.initialize();
      
      if (success) {
        setIsInitialized(true);
        setPermissionsGranted(true);
        console.log('✅ Sistema inicializado correctamente');
        Alert.alert('✅ Sistema Inicializado', 'Las notificaciones están listas para funcionar');
      } else {
        console.log('❌ Error inicializando sistema');
        Alert.alert('❌ Error', 'No se pudo inicializar el sistema de notificaciones');
      }
      
      return success;
    } catch (error) {
      console.error('❌ Error inicializando sistema:', error);
      Alert.alert('❌ Error', error.message);
      return false;
    }
  };

  /**
   * 🧪 Probar notificación básica
   */
  const testBasicNotification = async () => {
    try {
      if (!isInitialized) {
        Alert.alert('❌ Error', 'El sistema no está inicializado. Presiona "Inicializar Sistema" primero.');
        return;
      }

      console.log('🧪 Enviando notificación de prueba...');
      const notificationId = await VisibleNotificationService.sendTestNotification();
      setTestCount(prev => prev + 1);
      
      Alert.alert(
        '✅ Notificación Enviada',
        `ID: ${notificationId}\nPrueba #${testCount + 1}\n\n¡Deberías ver la notificación en la parte superior de tu pantalla!`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('❌ Error enviando notificación:', error);
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 💬 Enviar notificación personalizada
   */
  const sendCustomNotification = async () => {
    try {
      if (!isInitialized) {
        Alert.alert('❌ Error', 'El sistema no está inicializado. Presiona "Inicializar Sistema" primero.');
        return;
      }

      if (!customTitle.trim() || !customBody.trim()) {
        Alert.alert('❌ Error', 'Por favor completa el título y el mensaje');
        return;
      }

      console.log('💬 Enviando notificación personalizada...');
      const notificationId = await VisibleNotificationService.sendVisibleNotification({
        title: customTitle,
        body: customBody,
        data: {
          type: 'custom',
          timestamp: Date.now(),
        },
        channelId: 'default',
        categoryIdentifier: 'DEFAULT',
      });

      Alert.alert(
        '✅ Notificación Enviada',
        `ID: ${notificationId}\n\n¡Deberías ver la notificación en la parte superior de tu pantalla!`,
        [{ text: 'OK' }]
      );

      // Limpiar campos
      setCustomTitle('Mensaje de Prueba');
      setCustomBody('Esta es una notificación de prueba que deberías ver en tu dispositivo');

    } catch (error) {
      console.error('❌ Error enviando notificación personalizada:', error);
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 📅 Probar notificación de cita
   */
  const testCitaNotification = async () => {
    try {
      if (!isInitialized) {
        Alert.alert('❌ Error', 'El sistema no está inicializado. Presiona "Inicializar Sistema" primero.');
        return;
      }

      console.log('📅 Enviando notificación de cita...');
      const notificationId = await VisibleNotificationService.sendCitaNotification({
        pacienteNombre: 'Ana López',
        medicoNombre: 'Dr. María García',
        fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        motivo: 'Consulta de rutina',
        tipo: 'created',
      });

      Alert.alert(
        '✅ Notificación de Cita Enviada',
        `ID: ${notificationId}\n\n¡Deberías ver la notificación de cita en la parte superior de tu pantalla!`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de cita:', error);
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 🔐 Probar notificación de seguridad
   */
  const testSecurityNotification = async () => {
    try {
      if (!isInitialized) {
        Alert.alert('❌ Error', 'El sistema no está inicializado. Presiona "Inicializar Sistema" primero.');
        return;
      }

      console.log('🔐 Enviando notificación de seguridad...');
      const notificationId = await VisibleNotificationService.sendSecurityNotification({
        tipo: 'login',
        usuarioNombre: 'Juan Pérez',
        dispositivo: 'iPhone 15',
        ubicacion: 'Bogotá, Colombia',
      });

      Alert.alert(
        '✅ Notificación de Seguridad Enviada',
        `ID: ${notificationId}\n\n¡Deberías ver la notificación de seguridad en la parte superior de tu pantalla!`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de seguridad:', error);
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 👑 Probar notificación de administrador
   */
  const testAdminNotification = async () => {
    try {
      if (!isInitialized) {
        Alert.alert('❌ Error', 'El sistema no está inicializado. Presiona "Inicializar Sistema" primero.');
        return;
      }

      console.log('👑 Enviando notificación de administrador...');
      const notificationId = await VisibleNotificationService.sendAdminNotification({
        titulo: 'Actualización del Sistema',
        mensaje: 'Se ha actualizado el sistema con nuevas funcionalidades',
        adminNombre: 'Admin Principal',
        tipo: 'info',
      });

      Alert.alert(
        '✅ Notificación de Admin Enviada',
        `ID: ${notificationId}\n\n¡Deberías ver la notificación de administrador en la parte superior de tu pantalla!`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('❌ Error enviando notificación de administrador:', error);
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 🚀 Probar todas las notificaciones
   */
  const testAllNotifications = async () => {
    try {
      if (!isInitialized) {
        Alert.alert('❌ Error', 'El sistema no está inicializado. Presiona "Inicializar Sistema" primero.');
        return;
      }

      Alert.alert(
        '🚀 Prueba Completa',
        'Se enviarán 5 notificaciones diferentes. ¡Deberías verlas todas en la parte superior de tu pantalla!',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Ejecutar',
            onPress: async () => {
              try {
                // Enviar todas las notificaciones con delay
                await VisibleNotificationService.sendTestNotification();
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                await VisibleNotificationService.sendCitaNotification({
                  pacienteNombre: 'Ana López',
                  medicoNombre: 'Dr. María García',
                  fechaHora: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
                  motivo: 'Consulta de rutina',
                  tipo: 'created',
                });
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                await VisibleNotificationService.sendSecurityNotification({
                  tipo: 'login',
                  usuarioNombre: 'Juan Pérez',
                  dispositivo: 'iPhone 15',
                  ubicacion: 'Bogotá, Colombia',
                });
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                await VisibleNotificationService.sendAdminNotification({
                  titulo: 'Mensaje Importante',
                  mensaje: 'Este es un mensaje de prueba del administrador',
                  adminNombre: 'Admin Principal',
                  tipo: 'warning',
                });
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                await VisibleNotificationService.sendVisibleNotification({
                  title: '🎉 Prueba Completa',
                  body: '¡Se han enviado todas las notificaciones! Revisa la parte superior de tu pantalla.',
                  data: { type: 'complete', timestamp: Date.now() },
                  channelId: 'default',
                  categoryIdentifier: 'DEFAULT',
                });

                Alert.alert(
                  '✅ Prueba Completa',
                  'Se han enviado 5 notificaciones diferentes. ¡Revisa la parte superior de tu pantalla para verlas!',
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

  /**
   * 📋 Mostrar notificaciones programadas
   */
  const showScheduledNotifications = async () => {
    try {
      const notifications = await VisibleNotificationService.getScheduledNotifications();
      setScheduledNotifications(notifications);
      setShowScheduledModal(true);
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 🔔 Mostrar notificaciones recibidas
   */
  const showReceivedNotifications = async () => {
    try {
      const notifications = await VisibleNotificationService.getReceivedNotifications();
      setReceivedNotifications(notifications);
      setShowReceivedModal(true);
    } catch (error) {
      Alert.alert('❌ Error', error.message);
    }
  };

  /**
   * 🗑️ Cancelar todas las notificaciones
   */
  const cancelAllNotifications = async () => {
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
              const success = await VisibleNotificationService.cancelAllNotifications();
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
  const renderTestButton = (title, icon, onPress, color = '#2196F3') => (
    <TouchableOpacity
      style={[styles.testButton, { backgroundColor: color }]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={24} color="#fff" />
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
        <Text style={styles.title}>🔔 Notificaciones Visibles</Text>
        <Text style={styles.subtitle}>SaludPlus EPS - Expo Go</Text>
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

      {/* Inicialización */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚀 Inicialización</Text>
        {renderTestButton(
          isInitialized ? '✅ Sistema Inicializado' : '🚀 Inicializar Sistema',
          isInitialized ? 'checkmark-circle' : 'play-circle',
          initializeSystem,
          isInitialized ? '#4CAF50' : '#2196F3'
        )}
      </View>

      {/* Instrucciones */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Instrucciones</Text>
        <Text style={styles.instructionText}>
          1. Presiona "Inicializar Sistema" primero
        </Text>
        <Text style={styles.instructionText}>
          2. Las notificaciones aparecerán en la parte superior de la pantalla
        </Text>
        <Text style={styles.instructionText}>
          3. Toca las notificaciones para interactuar con ellas
        </Text>
        <Text style={styles.instructionText}>
          4. Las notificaciones funcionan solo en dispositivos físicos
        </Text>
      </View>

      {/* Pruebas Básicas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🧪 Pruebas Básicas</Text>
        {renderTestButton('Prueba Básica', 'flask', testBasicNotification)}
        {renderTestButton('Notificación de Cita', 'calendar', testCitaNotification, '#4CAF50')}
        {renderTestButton('Notificación de Seguridad', 'shield-checkmark', testSecurityNotification, '#F44336')}
        {renderTestButton('Notificación de Admin', 'crown', testAdminNotification, '#9C27B0')}
        {renderTestButton('Probar Todas', 'rocket', testAllNotifications, '#FF9800')}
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
          style={[styles.input, styles.messageInput]}
          placeholder="Escribe tu mensaje aquí..."
          value={customBody}
          onChangeText={setCustomBody}
          multiline
          numberOfLines={3}
        />
        
        {renderTestButton('Enviar Mensaje', 'send', sendCustomNotification, '#25D366')}
      </View>

      {/* Gestión */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔧 Gestión</Text>
        {renderTestButton('Ver Programadas', 'list', showScheduledNotifications, '#607D8B')}
        {renderTestButton('Ver Recibidas', 'chatbubbles', showReceivedNotifications, '#607D8B')}
        {renderTestButton('Cancelar Todas', 'trash', cancelAllNotifications, '#F44336')}
      </View>

      {/* Modal de Notificaciones Programadas */}
      <Modal
        visible={showScheduledModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>📋 Notificaciones Programadas</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowScheduledModal(false)}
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
        visible={showReceivedModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>🔔 Notificaciones Recibidas</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowReceivedModal(false)}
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
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    justifyContent: 'center',
  },
  testButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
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

export default VisibleNotificationTestScreen;



