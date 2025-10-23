/**
 * 🔄 SERVICIO DE SINCRONIZACIÓN DE DATOS PERSONALES
 * Servicio para manejar la sincronización automática de información personal
 */

import { getMe } from '../../service/auth';

class DataSyncService {
  constructor() {
    this.syncListeners = new Set();
    this.isSyncing = false;
  }

  /**
   * 🔄 Registrar listener para sincronización
   */
  addSyncListener(callback) {
    this.syncListeners.add(callback);
    return () => this.syncListeners.delete(callback);
  }

  /**
   * 🔄 Notificar a todos los listeners sobre cambios
   */
  notifySyncListeners(data) {
    this.syncListeners.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error en sync listener:', error);
      }
    });
  }

  /**
   * 🔄 Obtener datos frescos del usuario
   */
  async getFreshUserData() {
    try {
      console.log('🔄 Obteniendo datos frescos del usuario...');
      const freshData = await getMe();
      console.log('✅ Datos frescos obtenidos:', freshData);
      return freshData;
    } catch (error) {
      console.error('❌ Error obteniendo datos frescos:', error);
      throw error;
    }
  }

  /**
   * 🔄 Sincronizar datos después de actualización
   */
  async syncAfterUpdate(updateAuthContext, loadProfileFunction) {
    if (this.isSyncing) {
      console.log('⚠️ Sincronización ya en progreso, saltando...');
      return;
    }

    try {
      this.isSyncing = true;
      console.log('🔄 Iniciando sincronización de datos...');

      // 1. Obtener datos frescos
      const freshData = await this.getFreshUserData();

      // 2. Actualizar contexto de autenticación
      if (updateAuthContext && typeof updateAuthContext === 'function') {
        updateAuthContext(freshData);
        console.log('✅ Contexto de autenticación actualizado');
      }

      // 3. Recargar perfil si se proporciona la función
      if (loadProfileFunction && typeof loadProfileFunction === 'function') {
        await loadProfileFunction();
        console.log('✅ Perfil recargado');
      }

      // 4. Notificar a todos los listeners
      this.notifySyncListeners(freshData);

      console.log('✅ Sincronización completada exitosamente');
    } catch (error) {
      console.error('❌ Error durante sincronización:', error);
      throw error;
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * 🔄 Sincronización rápida (solo datos del usuario)
   */
  async quickSync(updateAuthContext) {
    try {
      const freshData = await this.getFreshUserData();
      
      if (updateAuthContext && typeof updateAuthContext === 'function') {
        updateAuthContext(freshData);
      }

      this.notifySyncListeners(freshData);
      return freshData;
    } catch (error) {
      console.error('❌ Error en sincronización rápida:', error);
      throw error;
    }
  }

  /**
   * 🔄 Sincronización completa del sistema
   */
  async fullSync(updateAuthContext, profileFunctions = []) {
    try {
      console.log('🔄 Iniciando sincronización completa del sistema...');

      // 1. Obtener datos frescos
      const freshData = await this.getFreshUserData();

      // 2. Actualizar contexto de autenticación
      if (updateAuthContext && typeof updateAuthContext === 'function') {
        updateAuthContext(freshData);
      }

      // 3. Recargar todos los perfiles
      const reloadPromises = profileFunctions.map(func => {
        if (typeof func === 'function') {
          return func();
        }
        return Promise.resolve();
      });

      await Promise.all(reloadPromises);

      // 4. Notificar cambios
      this.notifySyncListeners(freshData);

      console.log('✅ Sincronización completa del sistema terminada');
      return freshData;
    } catch (error) {
      console.error('❌ Error en sincronización completa:', error);
      throw error;
    }
  }

  /**
   * 🔄 Limpiar listeners
   */
  clearListeners() {
    this.syncListeners.clear();
    console.log('🧹 Listeners de sincronización limpiados');
  }

  /**
   * 🔄 Obtener estado de sincronización
   */
  getSyncStatus() {
    return {
      isSyncing: this.isSyncing,
      listenersCount: this.syncListeners.size,
    };
  }
}

// Crear instancia singleton
const dataSyncService = new DataSyncService();

export default dataSyncService;
