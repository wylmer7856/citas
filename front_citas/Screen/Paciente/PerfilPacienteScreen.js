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
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { getMe, updateMe } from "../../service/auth";
import { PacienteService } from "../../service/pacienteService";
import Header from "../../src/components/Header";
import { AuthContext } from "../../src/context/AuthContext";
import { useNotifications } from "../../src/context/NotificationContext";
import DateOfBirthPicker from "../../src/components/DateOfBirthPicker";
import { colors } from "../../src/theme/colors";
import NotificationService from "../../src/services/NotificationService";
import AsyncStorage from '@react-native-async-storage/async-storage';
// import useSimpleAutoUpdateProfile from "../../src/hooks/useSimpleAutoUpdateProfile";

const { width } = Dimensions.get('window');

const PerfilPacienteScreen = ({ navigation }) => {
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const { user, login } = useContext(AuthContext);
  const { showSuccess, showError, showInfo } = useNotifications();

  const loadPerfil = useCallback(async () => {
    try {
      setLoading(true);
      
      // Obtener datos del usuario
      const userData = await getMe();
      console.log('Datos del usuario:', userData);
      console.log('Campos disponibles:', Object.keys(userData));
      
      // Los datos del paciente ya vienen en el objeto usuario
      const pacienteData = userData.paciente || {};
      console.log('Datos del paciente desde /me:', pacienteData);
      
      // Combinar datos
      const perfilData = {
        ...userData,
        telefono: pacienteData.telefono || '',
        fecha_nacimiento: pacienteData.fecha_nacimiento || '',
        paciente_id: pacienteData.id || null,
      };
      
      console.log('Datos del perfil final:', perfilData);
      
      setPerfil(perfilData);
      setEditData({
        name: perfilData.name || '',
        email: perfilData.email || '',
        telefono: perfilData.telefono || '',
        fecha_nacimiento: perfilData.fecha_nacimiento || '',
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
      telefono: perfil.telefono || '',
      fecha_nacimiento: perfil.fecha_nacimiento || '',
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Actualizar datos del usuario (name, email)
      const userUpdateData = {
        name: editData.name,
        email: editData.email,
      };
      
      console.log('Actualizando datos del usuario:', userUpdateData);
      await updateMe(userUpdateData);
      
      // Actualizar datos del paciente (telefono, fecha_nacimiento)
      const pacienteUpdateData = {
        telefono: editData.telefono,
        fecha_nacimiento: editData.fecha_nacimiento,
      };
      
      console.log('Actualizando datos del paciente:', pacienteUpdateData);
      
      try {
        if (perfil.paciente_id) {
          // Actualizar paciente existente usando el ID que ya tenemos
          await PacienteService.updatePaciente(perfil.paciente_id, pacienteUpdateData);
          console.log('Paciente actualizado exitosamente con ID:', perfil.paciente_id);
        } else {
          // Crear nuevo paciente
          const nuevoPaciente = {
            user_id: perfil.id,
            ...pacienteUpdateData,
          };
          await PacienteService.createPaciente(nuevoPaciente);
          console.log('Paciente creado exitosamente');
        }
      } catch (error) {
        console.log('Error actualizando datos del paciente:', error.message);
        // Continuar aunque falle la actualización del paciente
      }
      
      // Recargar perfil
      await loadPerfil();
      
      setEditing(false);
      
      // Enviar notificación de perfil actualizado
      try {
        const cambios = [];
        if (editData.name !== perfil.name) cambios.push('Nombre');
        if (editData.email !== perfil.email) cambios.push('Email');
        if (editData.telefono !== perfil.telefono) cambios.push('Teléfono');
        if (editData.fecha_nacimiento !== perfil.fecha_nacimiento) cambios.push('Fecha de nacimiento');
        
        if (cambios.length > 0) {
          await NotificationService.notifyProfileUpdate(
            editData.name || perfil.name,
            cambios
          );
        }
      } catch (notificationError) {
        console.log('Error enviando notificación de perfil actualizado:', notificationError);
        // No mostrar error al usuario, solo log
      }
      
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
        console.log('Contexto de autenticación actualizado con datos frescos');
      } catch (authError) {
        console.log('Error actualizando contexto de autenticación:', authError);
      }
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      showError('Error', 'No se pudo actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const handleFechaNacimientoSelect = (date) => {
    setEditData({ ...editData, fecha_nacimiento: date });
    setShowDatePicker(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
  };

  const calculateAge = (dateString) => {
    if (!dateString) return '';
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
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
      <StatusBar barStyle="light-content" backgroundColor={colors.paciente} />
      
      {/* Header con gradiente médico */}
      <LinearGradient
        colors={colors.gradientSecondary}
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
            <Text style={styles.headerSubtitle}>Información personal del paciente</Text>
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
            <Text style={styles.sectionIcon}>👤</Text>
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

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Teléfono</Text>
              {editing ? (
                <TextInput
                  style={styles.input}
                  value={editData.telefono}
                  onChangeText={(text) => setEditData({ ...editData, telefono: text })}
                  placeholder="Ingresa tu teléfono"
                  placeholderTextColor={colors.textLight}
                  keyboardType="phone-pad"
                />
              ) : (
                <Text style={styles.inputValue}>{perfil?.telefono || 'No especificado'}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Fecha de Nacimiento</Text>
              {editing ? (
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.dateButtonText}>
                    {editData.fecha_nacimiento ? formatDate(editData.fecha_nacimiento) : 'Seleccionar fecha'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.dateInfo}>
                  <Text style={styles.inputValue}>
                    {perfil?.fecha_nacimiento ? formatDate(perfil.fecha_nacimiento) : 'No especificado'}
                  </Text>
                  {perfil?.fecha_nacimiento && (
                    <Text style={styles.ageText}>
                      {calculateAge(perfil.fecha_nacimiento)} años
                    </Text>
                  )}
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Información médica */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>🏥</Text>
            <Text style={styles.sectionTitle}>Información Médica</Text>
          </View>
          
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>ID de Paciente</Text>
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

        {/* Botón de guardar */}
        {editing && (
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient
              colors={colors.gradientSecondary}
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

      {/* Date Picker Modal */}
      <DateOfBirthPicker
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onSelectDate={handleFechaNacimientoSelect}
        selectedDate={editData.fecha_nacimiento}
      />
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
  dateButton: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  dateButtonText: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  dateInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  ageText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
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
  saveButton: {
    marginTop: 24,
    marginBottom: 32,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.secondary,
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
});

export default PerfilPacienteScreen;