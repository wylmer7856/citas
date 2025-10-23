/**
 * 🔄 HOOK DE ACTUALIZACIÓN AUTOMÁTICA DE PERFILES
 * Hook personalizado para manejar la actualización automática de información personal
 */

import { useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getMe } from '../../service/auth';
import dataSyncService from '../services/DataSyncService';

const useAutoUpdateProfile = (loadProfileFunction, navigation) => {
  
  // Validar que loadProfileFunction existe
  const safeLoadProfile = useCallback(() => {
    if (typeof loadProfileFunction === 'function') {
      console.log('🔄 Pantalla enfocada - actualizando perfil automáticamente...');
      loadProfileFunction();
    } else {
      console.warn('⚠️ loadProfileFunction no está definido aún');
    }
  }, [loadProfileFunction]);
  
  // Actualizar perfil cuando se enfoca la pantalla
  useFocusEffect(
    useCallback(() => {
      safeLoadProfile();
    }, [safeLoadProfile])
  );

  // Actualizar perfil cuando se regresa de otra pantalla
  useEffect(() => {
    if (!navigation) return;
    
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 Navegación focus - recargando datos del perfil...');
      safeLoadProfile();
    });

    return unsubscribe;
  }, [navigation, safeLoadProfile]);

  // Función para actualizar datos frescos del usuario
  const refreshUserData = useCallback(async (updateAuthContext) => {
    try {
      return await dataSyncService.quickSync(updateAuthContext);
    } catch (error) {
      console.error('❌ Error obteniendo datos frescos del usuario:', error);
      throw error;
    }
  }, []);

  // Función para sincronizar datos después de actualizaciones
  const syncAfterUpdate = useCallback(async (updateAuthContext) => {
    try {
      console.log('🔄 Sincronizando datos después de actualización...');
      
      // Validar que loadProfileFunction existe antes de usarlo
      const safeLoadFunction = typeof loadProfileFunction === 'function' ? loadProfileFunction : null;
      
      await dataSyncService.syncAfterUpdate(updateAuthContext, safeLoadFunction);
      console.log('✅ Datos sincronizados correctamente');
    } catch (error) {
      console.error('❌ Error sincronizando datos:', error);
    }
  }, [loadProfileFunction]);

  return {
    refreshUserData,
    syncAfterUpdate,
  };
};

export default useAutoUpdateProfile;
