import React, { useEffect, useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StatusBar,
  Dimensions,
  Modal,
  FlatList,
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { getMe, updateMe } from "../../service/auth";
import { MedicoService } from "../../service/medicoService";
import Header from "../../src/components/Header";
import { AuthContext } from "../../src/context/AuthContext";
import { useNotifications } from "../../src/context/NotificationContext";
import { colors } from "../../src/theme/colors";
import { ESPECIALIDADES_MEDICAS, getEspecialidadByNombre } from "../../src/constants/especialidadesMedicas";
import NotificationService from "../../src/services/NotificationService";
import AsyncStorage from '@react-native-async-storage/async-storage';
// import useSimpleAutoUpdateProfile from "../../src/hooks/useSimpleAutoUpdateProfile";

const { width } = Dimensions.get('window');

const PerfilMedicoScreen = ({ navigation }) => {
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [showEspecialidadModal, setShowEspecialidadModal] = useState(false);
  const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState(null);
  const { user, login } = useContext(AuthContext);
  const { showSuccess, showError, showInfo } = useNotifications();

  const loadPerfil = useCallback(async () => {
    try {
      setLoading(true);
      console.log('Cargando perfil del médico...');
      
      const userData = await getMe();
      console.log('Datos del usuario:', userData);
      
      // Obtener datos específicos del médico
      let medicoData = {};
      if (userData.medico) {
        medicoData = userData.medico;
      } else if (userData.id) {
        try {
          medicoData = await MedicoService.getMedicoById(userData.id);
        } catch (error) {
          console.log('No se encontraron datos específicos del médico');
        }
      }
      
      // Combinar datos del usuario y médico
      const perfilCompleto = {
        ...userData,
        ...medicoData,
        especialidad: medicoData.especialidad || userData.especialidad || '',
      };
      
      console.log('Perfil completo:', perfilCompleto);
      
      setPerfil(perfilCompleto);
      
      // Buscar la especialidad seleccionada
      const especialidadActual = getEspecialidadByNombre(perfilCompleto.especialidad);
      setEspecialidadSeleccionada(especialidadActual);
      
      setEditData({
        name: perfilCompleto.name || '',
        email: perfilCompleto.email || '',
        especialidad: perfilCompleto.especialidad || '',
      });
    } catch (error) {
      console.error('Error cargando perfil:', error);
      showError('Error', 'No se pudo cargar el perfil');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  // Hook para actualización automática de perfil - DESHABILITADO
  // const { syncAfterUpdate } = useSimpleAutoUpdateProfile(navigation);

  useEffect(() => {
    loadPerfil();
  }, []);

  // Remover el useEffect duplicado ya que useAutoUpdateProfile lo maneja

  const handleEdit = () => {
    setEditing(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setEditData({
      name: perfil.name || '',
      email: perfil.email || '',
      especialidad: perfil.especialidad || '',
    });
    // Restaurar especialidad seleccionada
    const especialidadActual = getEspecialidadByNombre(perfil.especialidad);
    setEspecialidadSeleccionada(especialidadActual);
  };

  const handleEspecialidadSelect = (especialidad) => {
    setEspecialidadSeleccionada(especialidad);
    setEditData({ ...editData, especialidad: especialidad.nombre });
    setShowEspecialidadModal(false);
  };

  const renderEspecialidadItem = ({ item }) => (
    <TouchableOpacity
      style={styles.especialidadItem}
      onPress={() => handleEspecialidadSelect(item)}
    >
      <Text style={styles.especialidadIcon}>{item.icono}</Text>
      <Text style={styles.especialidadNombre}>{item.nombre}</Text>
    </TouchableOpacity>
  );

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Actualizar datos del usuario (name, email)
      const userUpdateData = {
        name: editData.name,
        email: editData.email,
      };
      
      await updateMe(userUpdateData);
      
      // Actualizar datos específicos del médico (especialidad)
      const medicoUpdateData = {
        especialidad: editData.especialidad,
      };
      
      // Usar el ID del médico si está disponible, sino usar el ID del usuario
      const medicoId = perfil.medico?.id || perfil.id || user.id;
      await MedicoService.updateMedico(medicoId, medicoUpdateData);
      
      // Recargar perfil para obtener datos actualizados
      await loadPerfil();
      
      // Enviar notificación de perfil actualizado
      try {
        const cambios = [];
        if (editData.name !== perfil.name) cambios.push('Nombre');
        if (editData.email !== perfil.email) cambios.push('Email');
        if (editData.especialidad !== perfil.especialidad) cambios.push('Especialidad');

        if (cambios.length > 0) {
          await NotificationService.notifyProfileUpdate(
            editData.name || perfil.name,
            cambios
          );
        }
      } catch (notificationError) {
        console.log('Error enviando notificación de perfil actualizado:', notificationError);
      }
      
      setEditing(false);
      showSuccess('Perfil Actualizado', 'Los cambios se han guardado correctamente');
      
      // Actualizar contexto de autenticación con datos frescos
      try {
        const updatedUserData = await getMe();
        // Mantener el token existente y solo actualizar los datos del usuario
        const currentToken = await AsyncStorage.getItem('userToken');
        login({
          user: updatedUserData,
          token: currentToken
        });
        console.log('Contexto de autenticación médico actualizado con datos frescos');
      } catch (authError) {
        console.log('Error actualizando contexto de autenticación médico:', authError);
      }
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      showError('Error', 'No se pudo actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.medico} />
      
      {/* Header con gradiente médico */}
      <LinearGradient
        colors={colors.gradientPrimary}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Mi Perfil</Text>
            <Text style={styles.headerSubtitle}>Información profesional del médico</Text>
          </View>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={editing ? handleCancel : handleEdit}
          >
            <Text style={styles.editButtonText}>
              {editing ? 'Cancelar' : 'Editar'}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Información personal */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>👨‍⚕️</Text>
            <Text style={styles.sectionTitle}>Información Personal</Text>
          </View>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nombre Completo</Text>
              {editing ? (
                <TextInput
                  style={styles.input}
                  value={editData.name}
                  onChangeText={(text) => setEditData({ ...editData, name: text })}
                  placeholder="Ingresa tu nombre completo"
                  placeholderTextColor={colors.textLight}
                />
              ) : (
                <Text style={styles.inputValue}>{perfil?.name || 'No especificado'}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Correo Electrónico</Text>
              {editing ? (
                <TextInput
                  style={styles.input}
                  value={editData.email}
                  onChangeText={(text) => setEditData({ ...editData, email: text })}
                  placeholder="Ingresa tu email"
                  placeholderTextColor={colors.textLight}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              ) : (
                <Text style={styles.inputValue}>{perfil?.email || 'No especificado'}</Text>
              )}
            </View>

          </View>
        </View>

        {/* Información profesional */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>🏥</Text>
            <Text style={styles.sectionTitle}>Información Profesional</Text>
          </View>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Especialidad Médica</Text>
              {editing ? (
                <TouchableOpacity
                  style={styles.especialidadSelector}
                  onPress={() => setShowEspecialidadModal(true)}
                >
                  <View style={styles.especialidadSelectorContent}>
                    <Text style={styles.especialidadSelectorValue}>
                      {especialidadSeleccionada 
                        ? `${especialidadSeleccionada.icono} ${especialidadSeleccionada.nombre}`
                        : 'Selecciona una especialidad'
                      }
                    </Text>
                  </View>
                  <Text style={styles.especialidadSelectorArrow}>▼</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.inputValue}>
                  {especialidadSeleccionada 
                    ? `${especialidadSeleccionada.icono} ${especialidadSeleccionada.nombre}`
                    : perfil?.especialidad || 'No especificado'
                  }
                </Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>ID de Médico</Text>
              <Text style={styles.infoValue}>#{user?.id || 'N/A'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Estado</Text>
              <View style={styles.statusContainer}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Activo</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Fecha de Registro</Text>
              <Text style={styles.infoValue}>
                {perfil?.created_at ? formatDate(perfil.created_at) : 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* Estadísticas profesionales */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>📊</Text>
            <Text style={styles.sectionTitle}>Estadísticas Profesionales</Text>
          </View>
          
          <View style={styles.statsCard}>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>24</Text>
                <Text style={styles.statLabel}>Citas Hoy</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>156</Text>
                <Text style={styles.statLabel}>Pacientes</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>89%</Text>
                <Text style={styles.statLabel}>Satisfacción</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>5.0</Text>
                <Text style={styles.statLabel}>Calificación</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Botón de guardar */}
        {editing && (
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient
              colors={colors.gradientPrimary}
              style={styles.saveButtonGradient}
            >
              {saving ? (
                <ActivityIndicator color={colors.textWhite} />
              ) : (
                <Text style={styles.saveButtonText}>Guardar Cambios</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Modal de Selección de Especialidades */}
      <Modal
        visible={showEspecialidadModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Seleccionar Especialidad</Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowEspecialidadModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={ESPECIALIDADES_MEDICAS}
            keyExtractor={(item) => item.id}
            renderItem={renderEspecialidadItem}
            style={styles.especialidadesList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  header: {
    paddingTop: StatusBar.currentHeight || 0,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  backIcon: {
    fontSize: 20,
    color: colors.textWhite,
    fontWeight: '700',
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textWhite,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.textWhite,
    opacity: 0.9,
    fontWeight: '500',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textWhite,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  inputValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
    paddingVertical: 16,
  },
  readOnlyContainer: {
    paddingVertical: 16,
  },
  noteText: {
    fontSize: 14,
    color: colors.textLight,
    fontStyle: 'italic',
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  infoLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    color: colors.success,
    fontWeight: '600',
  },
  statsCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: (width - 96) / 2,
    alignItems: 'center',
    marginBottom: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  saveButton: {
    marginTop: 24,
    marginBottom: 32,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textWhite,
    letterSpacing: 0.5,
  },
  especialidadSelector: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  especialidadSelectorContent: {
    flex: 1,
  },
  especialidadSelectorValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  especialidadSelectorArrow: {
    fontSize: 16,
    color: colors.textSecondary,
    marginLeft: 10,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  modalCloseButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    color: colors.textWhite,
    fontSize: 16,
    fontWeight: 'bold',
  },
  especialidadesList: {
    flex: 1,
    padding: 20,
  },
  especialidadItem: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  especialidadIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  especialidadNombre: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
  },
});

export default PerfilMedicoScreen;