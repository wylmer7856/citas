import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Constants from 'expo-constants';

const ExpoGoWarning = () => {
  const isExpoGo = Constants?.appOwnership === 'expo';

  if (!isExpoGo) {
    return null; // No mostrar en Development Build
  }

  return (
    <View style={styles.container}>
      <View style={styles.warningBox}>
        <Text style={styles.warningTitle}>⚠️ Limitaciones de Expo Go</Text>
        <Text style={styles.warningText}>
          Estás usando Expo Go. Las notificaciones push remotas no están disponibles en esta versión.
        </Text>
        <Text style={styles.warningSubtext}>
          Las notificaciones locales funcionan correctamente. Para notificaciones push completas, usa un Development Build.
        </Text>
        <TouchableOpacity style={styles.learnMoreButton}>
          <Text style={styles.learnMoreText}>Aprender más</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  warningBox: {
    backgroundColor: '#FFF3CD',
    borderColor: '#FFEAA7',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 8,
    lineHeight: 20,
  },
  warningSubtext: {
    fontSize: 12,
    color: '#856404',
    marginBottom: 12,
    lineHeight: 18,
  },
  learnMoreButton: {
    backgroundColor: '#856404',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  learnMoreText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default ExpoGoWarning;




