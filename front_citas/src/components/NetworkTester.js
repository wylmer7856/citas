import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { API_BASE_URL } from '../config/notificationConfig';

const NetworkTester = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [serverStatus, setServerStatus] = useState('Verificando...');
  const [ipAddress, setIpAddress] = useState('');

  useEffect(() => {
    testConnection();
    getLocalIP();
  }, []);

  const getLocalIP = async () => {
    try {
      // Intentar diferentes IPs comunes
      const commonIPs = [
        '192.168.1.100',
        '192.168.0.100',
        '10.0.0.100',
        '172.16.0.100'
      ];

      for (const ip of commonIPs) {
        try {
          const response = await fetch(`http://${ip}:8000/api`, {
            method: 'GET',
            timeout: 3000
          });
          
          if (response.ok) {
            setIpAddress(ip);
            break;
          }
        } catch (error) {
          // Continuar con la siguiente IP
        }
      }
    } catch (error) {
      console.log('Error obteniendo IP:', error);
    }
  };

  const testConnection = async () => {
    try {
      setServerStatus('Verificando conexión...');
      
      const response = await fetch(`${API_BASE_URL}`, {
        method: 'GET',
        timeout: 5000
      });

      if (response.ok) {
        setIsConnected(true);
        setServerStatus('✅ Servidor conectado');
      } else {
        setIsConnected(false);
        setServerStatus('❌ Servidor no responde');
      }
    } catch (error) {
      setIsConnected(false);
      setServerStatus('❌ Error de conexión');
      console.log('Error de conexión:', error);
    }
  };

  const showNetworkInfo = () => {
    Alert.alert(
      'Información de Red',
      `URL de API: ${API_BASE_URL}\nIP Detectada: ${ipAddress}\nEstado: ${serverStatus}`,
      [
        { text: 'Probar Conexión', onPress: testConnection },
        { text: 'OK' }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔧 Verificador de Red</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Estado del Servidor:</Text>
        <Text style={[
          styles.statusText,
          { color: isConnected ? '#4CAF50' : '#F44336' }
        ]}>
          {serverStatus}
        </Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoLabel}>URL de API:</Text>
        <Text style={styles.infoText}>{API_BASE_URL}</Text>
      </View>

      {ipAddress && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoLabel}>IP Detectada:</Text>
          <Text style={styles.infoText}>{ipAddress}</Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={testConnection}
      >
        <Text style={styles.buttonText}>🔄 Probar Conexión</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.infoButton]}
        onPress={showNetworkInfo}
      >
        <Text style={styles.buttonText}>ℹ️ Información Detallada</Text>
      </TouchableOpacity>

      {!isConnected && (
        <View style={styles.warningContainer}>
          <Text style={styles.warningTitle}>⚠️ Problema de Conexión</Text>
          <Text style={styles.warningText}>
            El servidor no está respondiendo. Verifica que:
          </Text>
          <Text style={styles.warningList}>
            • El servidor Laravel esté corriendo{'\n'}
            • La IP sea correcta{'\n'}
            • El puerto 8000 esté abierto{'\n'}
            • No haya firewall bloqueando
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    margin: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  statusContainer: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'monospace',
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  infoButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  warningContainer: {
    backgroundColor: '#FFF3CD',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
    marginTop: 15,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 10,
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 10,
  },
  warningList: {
    fontSize: 12,
    color: '#856404',
    lineHeight: 18,
  },
});

export default NetworkTester;




