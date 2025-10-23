import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNotifications } from '../../src/context/NotificationContext';
import { colors } from '../../src/theme/colors';
import { ApiService } from '../../service/ApiService';
import { ESPECIALIDADES_MEDICAS, getEspecialidadById } from '../../src/constants/especialidadesMedicas';
import NotificationService from '../../src/services/NotificationService';

const RegisterUserScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'PACIENTE',
    especialidad: '',
    fecha_nacimiento: '',
    telefono: '',
  });
  const [loading, setLoading] = useState(false);
  const [showEspecialidadModal, setShowEspecialidadModal] = useState(false);
  const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState(null);
  const { showSuccess, showError, showWarning } = useNotifications();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEspecialidadSelect = (especialidad) => {
    setEspecialidadSeleccionada(especialidad);
    setFormData(prev => ({ ...prev, especialidad: especialidad.nombre }));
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

  const validateForm = () => {
    if (!formData.name.trim()) {
      showWarning('Campo Requerido', 'El nombre es obligatorio');
      return false;
    }
    
    if (!formData.email.trim()) {
      showWarning('Campo Requerido', 'El email es obligatorio');
      return false;
    }
    
    if (!formData.password || formData.password.length < 6) {
      showWarning('Contraseña Inválida', 'La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    if (formData.role === 'MEDICO' && !formData.especialidad.trim()) {
      showWarning('Campo Requerido', 'La especialidad es obligatoria para médicos');
      return false;
    }

    if (formData.role === 'PACIENTE') {
      if (!formData.fecha_nacimiento.trim()) {
        showWarning('Campo Requerido', 'La fecha de nacimiento es obligatoria');
        return false;
      }
      if (!formData.telefono.trim()) {
        showWarning('Campo Requerido', 'El teléfono es obligatorio');
        return false;
      }
    }
    
    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      
      const userData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role: formData.role,
      };

      if (formData.role === 'MEDICO') {
        userData.especialidad = formData.especialidad.trim();
      }

      if (formData.role === 'PACIENTE') {
        userData.fecha_nacimiento = formData.fecha_nacimiento.trim();
        userData.telefono = formData.telefono.trim();
      }

      console.log('Registrando usuario:', userData);
      await ApiService.post('/register', userData);
      
      // Enviar notificación de usuario creado
      try {
        if (formData.role === 'MEDICO') {
          await NotificationService.notifyUserRegistration(
            formData.name.trim(),
            `Médico - ${formData.especialidad}`
          );
        } else if (formData.role === 'PACIENTE') {
          await NotificationService.notifyUserRegistration(
            formData.name.trim(),
            'Paciente'
          );
        } else {
          await NotificationService.notifyUserRegistration(
            formData.name.trim(),
            'Administrador'
          );
        }
      } catch (notificationError) {
        console.log('Error enviando notificación de registro:', notificationError);
      }
      
      showSuccess('Usuario Creado', 'El usuario ha sido registrado exitosamente');
      
      // Limpiar formulario
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'PACIENTE',
        especialidad: '',
        fecha_nacimiento: '',
        telefono: '',
      });
      setEspecialidadSeleccionada(null);
      
      navigation.navigate('Dashboard');
      
    } catch (error) {
      console.error('Error registrando usuario:', error);
      
      let errorMessage = 'No se pudo registrar el usuario';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const firstError = Object.values(errors)[0];
        errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
      }
      
      showError('Error de Registro', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.gradientAdmin[0]} />
      
      <LinearGradient
        colors={colors.gradientAdmin}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate('Dashboard')}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Registrar Usuario</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Datos Básicos */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Datos Básicos</Text>
          
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            placeholder="Nombre completo"
            placeholderTextColor={colors.placeholder}
          />

          <TextInput
            style={styles.input}
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            placeholder="Correo electrónico"
            placeholderTextColor={colors.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            value={formData.password}
            onChangeText={(value) => handleInputChange('password', value)}
            placeholder="Contraseña (mínimo 6 caracteres)"
            placeholderTextColor={colors.placeholder}
            secureTextEntry
          />
        </View>

        {/* Selección de Rol */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Rol del Usuario</Text>
          
          <View style={styles.roleContainer}>
            <TouchableOpacity
              style={[
                styles.roleButton,
                formData.role === 'PACIENTE' && styles.roleButtonSelected
              ]}
              onPress={() => handleInputChange('role', 'PACIENTE')}
            >
              <Text style={styles.roleIcon}>👤</Text>
              <Text style={[
                styles.roleText,
                formData.role === 'PACIENTE' && styles.roleTextSelected
              ]}>Paciente</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.roleButton,
                formData.role === 'MEDICO' && styles.roleButtonSelected
              ]}
              onPress={() => handleInputChange('role', 'MEDICO')}
            >
              <Text style={styles.roleIcon}>👨‍⚕️</Text>
              <Text style={[
                styles.roleText,
                formData.role === 'MEDICO' && styles.roleTextSelected
              ]}>Médico</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.roleButton,
                formData.role === 'ADMIN' && styles.roleButtonSelected
              ]}
              onPress={() => handleInputChange('role', 'ADMIN')}
            >
              <Text style={styles.roleIcon}>👑</Text>
              <Text style={[
                styles.roleText,
                formData.role === 'ADMIN' && styles.roleTextSelected
              ]}>Admin</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Campos Específicos */}
        {formData.role === 'MEDICO' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Información Médica</Text>
            
            <TouchableOpacity
              style={styles.especialidadSelector}
              onPress={() => setShowEspecialidadModal(true)}
            >
              <View style={styles.especialidadSelectorContent}>
                <Text style={styles.especialidadSelectorLabel}>Especialidad:</Text>
                <Text style={styles.especialidadSelectorValue}>
                  {especialidadSeleccionada 
                    ? `${especialidadSeleccionada.icono} ${especialidadSeleccionada.nombre}`
                    : 'Selecciona una especialidad'
                  }
                </Text>
              </View>
              <Text style={styles.especialidadSelectorArrow}>▼</Text>
            </TouchableOpacity>
          </View>
        )}

        {formData.role === 'PACIENTE' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Información Personal</Text>
            <TextInput
              style={styles.input}
              value={formData.fecha_nacimiento}
              onChangeText={(value) => handleInputChange('fecha_nacimiento', value)}
              placeholder="Fecha de nacimiento (YYYY-MM-DD)"
              placeholderTextColor={colors.placeholder}
            />
            <TextInput
              style={styles.input}
              value={formData.telefono}
              onChangeText={(value) => handleInputChange('telefono', value)}
              placeholder="Teléfono"
              placeholderTextColor={colors.placeholder}
              keyboardType="phone-pad"
            />
          </View>
        )}

        {/* Botones */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.registerButton, loading && styles.disabledButton]} 
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.textWhite} />
            ) : (
              <Text style={styles.registerButtonText}>Registrar Usuario</Text>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.cancelButton} 
            onPress={() => navigation.navigate('Dashboard')}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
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
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: StatusBar.currentHeight || 0,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  backIcon: {
    fontSize: 20,
    color: colors.textWhite,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textWhite,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
    marginBottom: 16,
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  roleButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  roleIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  roleText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  roleTextSelected: {
    color: colors.primary,
  },
  buttonContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  registerButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  registerButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textWhite,
  },
  cancelButton: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  cancelButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  especialidadSelector: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  especialidadSelectorContent: {
    flex: 1,
  },
  especialidadSelectorLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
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

export default RegisterUserScreen;