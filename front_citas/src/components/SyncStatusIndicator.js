/**
 * 🔄 COMPONENTE DE ESTADO DE SINCRONIZACIÓN
 * Componente para mostrar el estado de sincronización de datos personales
 */

import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import dataSyncService from '../services/DataSyncService';

const SyncStatusIndicator = ({ visible = false }) => {
  const [syncStatus, setSyncStatus] = useState({
    isSyncing: false,
    listenersCount: 0,
  });

  useEffect(() => {
    // Actualizar estado cada segundo cuando es visible
    const interval = visible ? setInterval(() => {
      setSyncStatus(dataSyncService.getSyncStatus());
    }, 1000) : null;

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [visible]);

  if (!visible || !syncStatus.isSyncing) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="small" color={colors.primary} />
      <Text style={styles.text}>Sincronizando datos...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 20,
    marginVertical: 8,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  text: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});

export default SyncStatusIndicator;


