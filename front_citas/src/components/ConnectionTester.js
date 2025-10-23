import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { getApiUrl } from '../../service/conexion';

const ConnectionTester = () => {
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState('No probado');

  const testConnection = async () => {
    setTesting(true);
    setStatus('Probando...');
    
    try {
      console.log('Probando conexión a:', getApiUrl('/test'));
      
      const response = await fetch(getApiUrl('/test'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        timeout: 10000,
      });

      console.log('Respuesta del servidor:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Datos recibidos:', data);
        setStatus('✅ Conectado');
        Alert.alert('Conexión Exitosa', 'El servidor backend está funcionando correctamente');
      } else {
        setStatus('❌ Error de servidor');
        Alert.alert('Error del Servidor', `El servidor respondió con código ${response.status}`);
      }
    } catch (error) {
      console.error('Error de conexión:', error);
      setStatus('❌ Sin conexión');
      Alert.alert('Error de Conexión', 'No se pudo conectar al servidor. Verifica que esté corriendo en el puerto 8000');
    } finally {
      setTesting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔧 Prueba de Conexión</Text>
      <Text style={styles.url}>URL: {getApiUrl('/test')}</Text>
      <Text style={styles.status}>Estado: {status}</Text>
      
      <TouchableOpacity
        style={[styles.button, testing && styles.buttonDisabled]}
        onPress={testConnection}
        disabled={testing}
      >
        {testing ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Probar Conexión</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    margin: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#495057',
    marginBottom: 8,
  },
  url: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 4,
  },
  status: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#6c757d',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default ConnectionTester;
