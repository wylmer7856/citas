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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNotifications } from '../../src/context/NotificationContext';
import { colors } from '../../src/theme/colors';
import { ApiService } from '../../service/ApiService';

const RegisterAdminScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'ADMIN',
  });
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError, showWarning } = useNotifications();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      showWarning('Campo Requerido', 'El nombre es obligatorio');
      return false;
    }
    
    if (!formData.email.trim()) {
      showWarning('Campo Requerido', 'El email es obligatorio');
      return false;
    }
    
    if (!formData.email.includes('@')) {
      showWarning('Email Inválido', 'Por favor ingresa un email válido');
      return false;
    }
    
    if (!formData.password) {
      showWarning('Campo Requerido', 'La contraseña es obligatoria');
      return false;
    }
    
    if (formData.password.length < 6) {
      showWarning('Contraseña Débil', 'La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      showWarning('Contraseñas No Coinciden', 'Las contraseñas no son iguales');
      return false;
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

      await ApiService.post('/register', userData);
      
      const roleLabels = {
        ADMIN: 'Administrador',
        MEDICO: 'Médico',
        PACIENTE: 'Paciente'
      };
      
      showSuccess('Usuario Creado', `El nuevo ${roleLabels[formData.role]} ha sido registrado exitosamente`);
      
      // Limpiar formulario
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'ADMIN',
      });
      
      // Regresar a la pantalla anterior
      navigation.goBack();
      
    } catch (error) {
      console.error('Error registrando administrador:', error);
      
      let errorMessage = 'No se pudo registrar el usuario';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      showError('Error de Registro', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.admin} />
      
      {/* Header */}
      <LinearGradient
        colors={['#7c3aed', '#6d28d9']}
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
            <Text style={styles.headerTitle}>Registrar Usuario</Text>
            <Text style={styles.headerSubtitle}>Crear nuevo usuario del sistema</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Información */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Text style={styles.infoIcon}>👥</Text>
            <Text style={styles.infoTitle}>Información Importante</Text>
          </View>
          <Text style={styles.infoText}>
            Selecciona el tipo de usuario que deseas crear. Cada rol tiene diferentes permisos y 
            funcionalidades dentro del sistema.
          </Text>
        </View>

        {/* Formulario */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Datos del Usuario</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tipo de Usuario *</Text>
            <View style={styles.roleSelector}>
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  formData.role === 'ADMIN' && styles.roleOptionSelected
                ]}
                onPress={() => handleInputChange('role', 'ADMIN')}
              >
                <Text style={[
                  styles.roleOptionText,
                  formData.role === 'ADMIN' && styles.roleOptionTextSelected
                ]}>👑 Administrador</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  formData.role === 'MEDICO' && styles.roleOptionSelected
                ]}
                onPress={() => handleInputChange('role', 'MEDICO')}
              >
                <Text style={[
                  styles.roleOptionText,
                  formData.role === 'MEDICO' && styles.roleOptionTextSelected
                ]}>👨‍⚕️ Médico</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  formData.role === 'PACIENTE' && styles.roleOptionSelected
                ]}
                onPress={() => handleInputChange('role', 'PACIENTE')}
              >
                <Text style={[
                  styles.roleOptionText,
                  formData.role === 'PACIENTE' && styles.roleOptionTextSelected
                ]}>👤 Paciente</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nombre Completo *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => handleInputChange('name', text)}
              placeholder="Ingresa el nombre completo"
              placeholderTextColor={colors.textLight}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Correo Electrónico *</Text>
            <TextInput
              style={styles.input}
              value={formData.email}
              onChangeText={(text) => handleInputChange('email', text)}
              placeholder="admin@clinica.com"
              placeholderTextColor={colors.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Contraseña *</Text>
            <TextInput
              style={styles.input}
              value={formData.password}
              onChangeText={(text) => handleInputChange('password', text)}
              placeholder="Mínimo 6 caracteres"
              placeholderTextColor={colors.textLight}
              secureTextEntry
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Confirmar Contraseña *</Text>
            <TextInput
              style={styles.input}
              value={formData.confirmPassword}
              onChangeText={(text) => handleInputChange('confirmPassword', text)}
              placeholder="Repite la contraseña"
              placeholderTextColor={colors.textLight}
              secureTextEntry
            />
          </View>
        </View>

        {/* Permisos */}
        <View style={styles.permissionsCard}>
          <Text style={styles.permissionsTitle}>
            Permisos del {formData.role === 'ADMIN' ? 'Administrador' : 
                        formData.role === 'MEDICO' ? 'Médico' : 'Paciente'}
          </Text>
          <View style={styles.permissionsList}>
            {formData.role === 'ADMIN' && (
              <>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Gestión completa de usuarios</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Administración de médicos</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Gestión de pacientes</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Control de citas</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Configuración del sistema</Text>
                </View>
              </>
            )}
            {formData.role === 'MEDICO' && (
              <>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Ver sus citas asignadas</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Confirmar citas pendientes</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Gestionar horarios de atención</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Actualizar perfil profesional</Text>
                </View>
              </>
            )}
            {formData.role === 'PACIENTE' && (
              <>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Agendar nuevas citas</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Ver historial de citas</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Cancelar citas pendientes</Text>
                </View>
                <View style={styles.permissionItem}>
                  <Text style={styles.permissionIcon}>✅</Text>
                  <Text style={styles.permissionText}>Actualizar perfil personal</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Botón de registro */}
        <TouchableOpacity
          style={styles.registerButton}
          onPress={handleRegister}
          disabled={loading}
        >
          <LinearGradient
            colors={['#7c3aed', '#6d28d9']}
            style={styles.registerButtonGradient}
          >
            {loading ? (
              <ActivityIndicator color={colors.textWhite} />
            ) : (
              <Text style={styles.registerButtonText}>Registrar Usuario</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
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
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginRight: 16,
  },
  backIcon: {
    fontSize: 20,
    color: colors.textWhite,
    fontWeight: '700',
  },
  headerInfo: {
    flex: 1,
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  infoCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  infoText: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 20,
    letterSpacing: -0.5,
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
  roleSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  roleOption: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleOptionSelected: {
    borderColor: colors.admin,
    backgroundColor: colors.admin + '10',
  },
  roleOptionText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  roleOptionTextSelected: {
    color: colors.admin,
    fontWeight: '700',
  },
  permissionsCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  permissionsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  permissionsList: {
    gap: 12,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  permissionIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  permissionText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  registerButton: {
    marginBottom: 32,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.admin,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  registerButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  registerButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textWhite,
    letterSpacing: 0.5,
  },
});

export default RegisterAdminScreen;
