/**
 * 🔄 HOOK SIMPLE DE ACTUALIZACIÓN AUTOMÁTICA DE PERFILES
 * Versión simplificada que maneja la carga internamente
 */

import { useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getMe } from '../../service/auth';
import dataSyncService from '../services/DataSyncService';

const useSimpleAutoUpdateProfile = (navigation) => {
  
  // Función interna para cargar datos del usuario
  const loadUserData = useCallback(async () => {
    try {
      console.log('🔄 Cargando datos del usuario automáticamente...');
      const userData = await getMe();
      console.log('✅ Datos del usuario cargados:', userData);
      return userData;
    } catch (error) {
      console.error('❌ Error cargando datos del usuario:', error);
      throw error;
    }
  }, []);

  // Actualizar datos cuando se enfoca la pantalla
  useFocusEffect(
    useCallback(() => {
      console.log('🔄 Pantalla enfocada - actualizando datos automáticamente...');
      loadUserData().catch(error => {
        console.error('Error en actualización automática:', error);
      });
    }, [loadUserData])
  );

  // Actualizar datos cuando se regresa de otra pantalla
  useEffect(() => {
    if (!navigation) return;
    
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 Navegación focus - recargando datos...');
      loadUserData().catch(error => {
        console.error('Error en actualización por navegación:', error);
      });
    });

    return unsubscribe;
  }, [navigation, loadUserData]);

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
      await dataSyncService.syncAfterUpdate(updateAuthContext, loadUserData);
      console.log('✅ Datos sincronizados correctamente');
    } catch (error) {
      console.error('❌ Error sincronizando datos:', error);
    }
  }, [loadUserData]);

  return {
    refreshUserData,
    syncAfterUpdate,
    loadUserData,
  };
};

export default useSimpleAutoUpdateProfile;


