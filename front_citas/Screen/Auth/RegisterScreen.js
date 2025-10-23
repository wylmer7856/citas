import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  StyleSheet, 
  ScrollView, 
  StatusBar,
  Dimensions,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { register } from '../../service/auth';
import useAuth from '../../src/hooks/useAuth';
import NotificationService from '../../src/services/NotificationService';

const { width } = Dimensions.get('window');

export default function Register({ navigation }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'PACIENTE',
    fecha_nacimiento: '',
    telefono: ''
  });
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleChange = (key, value) => setForm({ ...form, [key]: value });

  // 🔧 FUNCIÓN PARA MANEJAR FECHA DE NACIMIENTO DINÁMICA
  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      // Formatear fecha como YYYY-MM-DD
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      
      setForm({ ...form, fecha_nacimiento: formattedDate });
    }
  };

  // 🔧 FUNCIÓN PARA CALCULAR EDAD
  const calculateAge = (birthDate) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  const handleRegister = async () => {
    const { name, email, password, fecha_nacimiento, telefono } = form;

    // Validaciones básicas
    if (!name || !email || !password) {
      return Alert.alert('Campos incompletos', 'Nombre, correo y contraseña son obligatorios');
    }

    if (!fecha_nacimiento || !telefono) {
      return Alert.alert('Datos faltantes', 'Fecha de nacimiento y teléfono son obligatorios');
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Alert.alert('Email inválido', 'Por favor ingresa un email válido');
    }

    // Validar contraseña
    if (password.length < 6) {
      return Alert.alert('Contraseña débil', 'La contraseña debe tener al menos 6 caracteres');
    }

    // Validar formato de fecha
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(fecha_nacimiento)) {
      return Alert.alert('Fecha inválida', 'La fecha debe estar en formato YYYY-MM-DD');
    }

    try {
      setLoading(true);
      console.log('Iniciando registro con:', { email, role: 'PACIENTE' });

      const userData = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        role: 'PACIENTE',
        fecha_nacimiento: fecha_nacimiento,
        telefono: telefono.trim()
      };

      const response = await register(userData);
      console.log('Registro exitoso:', response);

      // Enviar notificación de registro exitoso
      try {
        await NotificationService.notifyUserRegistration(
          name.trim(),
          'Paciente'
        );
      } catch (notificationError) {
        console.log('Error enviando notificación de registro:', notificationError);
        // No mostrar error al usuario, solo log
      }

      Alert.alert('✅ Registro exitoso', 'Tu cuenta ha sido creada correctamente', [
        { text: 'Ir al login', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (error) {
      console.error('Error en registro:', error);

      let errorMessage = 'No se pudo completar el registro';

      if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        const firstError = Object.values(errors)[0];
        errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
      }

      Alert.alert('Error de Registro', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#2E7D32" />
            </TouchableOpacity>
            
            <View style={styles.logoContainer}>
              <View style={styles.logoIcon}>
                <Ionicons name="medical" size={24} color="#2E7D32" />
              </View>
              <Text style={styles.logoText}>SaludPlus EPS</Text>
            </View>
          </View>

          {/* Main Content */}
          <View style={styles.mainContent}>
            <View style={styles.titleSection}>
              <Text style={styles.title}>Crear Cuenta</Text>
              <Text style={styles.subtitle}>
                Únete a nuestra plataforma de salud digital
              </Text>
            </View>

            <View style={styles.formContainer}>
              {/* Personal Information */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Información Personal</Text>
                
                <View style={styles.inputGroup}>
                  <View style={styles.inputContainer}>
                    <Ionicons name="person-outline" size={20} color="#2E7D32" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Nombre completo"
                      value={form.name}
                      onChangeText={(v) => handleChange('name', v)}
                      style={styles.input}
                      placeholderTextColor="#9E9E9E"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.inputContainer}>
                    <Ionicons name="mail-outline" size={20} color="#2E7D32" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Correo electrónico"
                      value={form.email}
                      onChangeText={(v) => handleChange('email', v)}
                      style={styles.input}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholderTextColor="#9E9E9E"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed-outline" size={20} color="#2E7D32" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Contraseña"
                      value={form.password}
                      onChangeText={(v) => handleChange('password', v)}
                      style={styles.input}
                      secureTextEntry
                      placeholderTextColor="#9E9E9E"
                    />
                  </View>
                </View>
              </View>

              {/* Patient Information */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Datos del Paciente</Text>
                
                <View style={styles.inputGroup}>
                  <TouchableOpacity 
                    style={styles.inputContainer}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Ionicons name="calendar-outline" size={20} color="#2E7D32" style={styles.inputIcon} />
                    <Text style={[styles.input, form.fecha_nacimiento ? styles.inputText : styles.inputPlaceholder]}>
                      {form.fecha_nacimiento ? 
                        `${form.fecha_nacimiento} (${calculateAge(form.fecha_nacimiento)} años)` : 
                        'Seleccionar fecha de nacimiento'
                      }
                    </Text>
                    <Ionicons name="chevron-down" size={16} color="#9E9E9E" />
                  </TouchableOpacity>
                  <Text style={styles.helpText}>
                    {form.fecha_nacimiento ? 
                      `Edad calculada: ${calculateAge(form.fecha_nacimiento)} años` : 
                      'Toca para seleccionar tu fecha de nacimiento'
                    }
                  </Text>
                </View>

                {/* Date Picker Modal */}
                {showDatePicker && (
                  <DateTimePicker
                    value={form.fecha_nacimiento ? new Date(form.fecha_nacimiento) : new Date(2000, 0, 1)}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                    minimumDate={new Date(1900, 0, 1)}
                  />
                )}

                <View style={styles.inputGroup}>
                  <View style={styles.inputContainer}>
                    <Ionicons name="call-outline" size={20} color="#2E7D32" style={styles.inputIcon} />
                    <TextInput
                      placeholder="Número de teléfono"
                      value={form.telefono}
                      onChangeText={(v) => handleChange('telefono', v)}
                      style={styles.input}
                      keyboardType="phone-pad"
                      placeholderTextColor="#9E9E9E"
                    />
                  </View>
                </View>
              </View>

              {/* Register Button */}
              <TouchableOpacity 
                style={[styles.registerButton, loading && styles.registerButtonDisabled]} 
                onPress={handleRegister}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <Ionicons name="person-add" size={20} color="#ffffff" />
                    <Text style={styles.registerButtonText}>Crear Cuenta</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              ¿Ya tienes una cuenta?
              <Text
                style={styles.loginLink}
                onPress={() => navigation.navigate('Login')}
              > Iniciar sesión</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2E7D32',
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
  },
  formContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 16,
    minHeight: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  inputText: {
    color: '#1A1A1A',
    fontWeight: '500',
  },
  inputPlaceholder: {
    color: '#9E9E9E',
    fontWeight: '400',
  },
  helpText: {
    fontSize: 12,
    color: '#666666',
    marginTop: 6,
    fontStyle: 'italic',
  },
  registerButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#2E7D32',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  registerButtonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  loginLink: {
    color: '#2E7D32',
    fontWeight: '600',
  },
});