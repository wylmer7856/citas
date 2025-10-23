import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useNotifications } from '../src/context/NotificationContext';
import PasswordRecoveryService from '../service/passwordRecoveryService';
import NotificationService from '../src/services/NotificationService';

export default function RecuperarContrasenaScreen() {
  const navigation = useNavigation();
  const { showSuccess, showError, showInfo } = useNotifications();
  
  const [step, setStep] = useState(1); // 1: Email, 2: Código, 3: Nueva contraseña
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [codigoExpiracion, setCodigoExpiracion] = useState(null);
  const [tiempoRestante, setTiempoRestante] = useState(0);

  // Timer para el código de expiración
  useEffect(() => {
    let interval;
    if (codigoExpiracion && tiempoRestante > 0) {
      interval = setInterval(() => {
        setTiempoRestante(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [codigoExpiracion, tiempoRestante]);

  /**
   * 📧 Paso 1: Solicitar código de recuperación
   */
  const solicitarCodigoRecuperacion = async () => {
    try {
      if (!email.trim()) {
        showError('Error', 'Por favor ingresa tu correo electrónico');
        return;
      }

      if (!PasswordRecoveryService.isValidEmail(email)) {
        showError('Error', 'Por favor ingresa un correo electrónico válido');
        return;
      }

      setLoading(true);

      // Usar el servicio de recuperación de contraseña
      const data = await PasswordRecoveryService.sendRecoveryCode(email);

      if (data.success) {
        const expiracion = new Date(data.data.expires_at);
        setCodigoExpiracion(expiracion);
        setTiempoRestante(15 * 60); // 15 minutos en segundos
        setStep(2);
        
        // Enviar notificación de código de recuperación
        try {
          await NotificationService.notifyPasswordRecovery(
            email.split('@')[0], // Usar parte del email como nombre
            data.data.code || '123456' // Usar el código real si está disponible
          );
        } catch (notificationError) {
          console.log('Error enviando notificación de recuperación:', notificationError);
          // No mostrar error al usuario, solo log
        }
        
        showSuccess(
          'Código Enviado',
          'Se ha enviado un código de recuperación a tu correo electrónico'
        );
      } else {
        showError('Error', 'No se pudo enviar el código de recuperación');
      }

    } catch (error) {
      console.error('Error solicitando código:', error);
      showError('Error', error.message || 'Error interno del servidor');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🔢 Paso 2: Verificar código
   */
  const verificarCodigo = async () => {
    try {
      if (!codigo.trim()) {
        showError('Error', 'Por favor ingresa el código de verificación');
        return;
      }

      if (!PasswordRecoveryService.isValidCode(codigo)) {
        showError('Error', 'El código debe tener 6 dígitos');
        return;
      }

      setLoading(true);

      // Usar el servicio de recuperación de contraseña
      const data = await PasswordRecoveryService.verifyRecoveryCode(email, codigo);

      if (data.success) {
        setStep(3);
        showSuccess('Código Verificado', 'Código válido. Ahora puedes crear una nueva contraseña');
      } else {
        showError('Error', 'Código inválido o expirado');
      }

    } catch (error) {
      console.error('Error verificando código:', error);
      showError('Error', error.message || 'Error interno del servidor');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🔐 Paso 3: Actualizar contraseña
   */
  const actualizarContrasena = async () => {
    try {
      if (!nuevaContrasena.trim()) {
        showError('Error', 'Por favor ingresa una nueva contraseña');
        return;
      }

      const passwordValidation = PasswordRecoveryService.validatePassword(nuevaContrasena);
      if (!passwordValidation.isValid) {
        showError('Error', passwordValidation.message);
        return;
      }

      if (nuevaContrasena !== confirmarContrasena) {
        showError('Error', 'Las contraseñas no coinciden');
        return;
      }

      setLoading(true);

      // Usar el servicio de recuperación de contraseña
      const data = await PasswordRecoveryService.updatePasswordWithCode(
        email, 
        codigo, 
        nuevaContrasena, 
        confirmarContrasena
      );

      if (data.success) {
        showSuccess(
          'Contraseña Actualizada',
          'Tu contraseña ha sido actualizada correctamente. Ya puedes iniciar sesión.'
        );
        
        // Enviar notificación de cambio de contraseña
        try {
          await NotificationService.notifyPasswordChanged(
            email.split('@')[0], // Usar parte del email como nombre
            'Dispositivo Actual'
          );
        } catch (notificationError) {
          console.log('Error enviando notificación de cambio de contraseña:', notificationError);
          // No mostrar error al usuario, solo log
        }
        
        // Navegar al login después de un breve delay
        setTimeout(() => {
          navigation.navigate('Login');
        }, 2000);
      } else {
        showError('Error', 'No se pudo actualizar la contraseña');
      }

    } catch (error) {
      console.error('Error actualizando contraseña:', error);
      showError('Error', error.message || 'Error interno del servidor');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🔄 Reenviar código
   */
  const reenviarCodigo = async () => {
    try {
      setLoading(true);

      // Usar el servicio de recuperación de contraseña
      const data = await PasswordRecoveryService.sendRecoveryCode(email);

      if (data.success) {
        const expiracion = new Date(data.data.expires_at);
        setCodigoExpiracion(expiracion);
        setTiempoRestante(15 * 60);
        setCodigo(''); // Limpiar código anterior
        showSuccess('Código Reenviado', 'Se ha enviado un nuevo código a tu correo');
      } else {
        showError('Error', 'No se pudo reenviar el código');
      }

    } catch (error) {
      console.error('Error reenviando código:', error);
      showError('Error', error.message || 'Error interno del servidor');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 🔙 Volver al paso anterior
   */
  const volverPasoAnterior = () => {
    if (step > 1) {
      setStep(step - 1);
      if (step === 2) {
        setCodigo('');
        setCodigoExpiracion(null);
        setTiempoRestante(0);
      } else if (step === 3) {
        setNuevaContrasena('');
        setConfirmarContrasena('');
      }
    } else {
      navigation.goBack();
    }
  };

  /**
   * ⏰ Formatear tiempo restante
   */
  const formatTimeRemaining = (seconds) => {
    return PasswordRecoveryService.formatTime(seconds);
  };

  /**
   * 🔒 Renderizar paso 1: Email
   */
  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>🔐 Recuperar Contraseña</Text>
      <Text style={styles.stepDescription}>
        Ingresa tu correo electrónico para recibir un código de verificación
      </Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Correo Electrónico</Text>
        <TextInput
          style={styles.textInput}
          placeholder="tu@correo.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, loading && styles.buttonDisabled]}
        onPress={solicitarCodigoRecuperacion}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryButtonText}>Enviar Código</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => navigation.goBack()}
        disabled={loading}
      >
        <Text style={styles.secondaryButtonText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );

  /**
   * 🔢 Renderizar paso 2: Código
   */
  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>🔢 Verificar Código</Text>
      <Text style={styles.stepDescription}>
        Ingresa el código de 6 dígitos que enviamos a{'\n'}
        <Text style={styles.emailText}>{email}</Text>
      </Text>

      {tiempoRestante > 0 && (
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>
            ⏰ El código expira en: {formatTimeRemaining(tiempoRestante)}
          </Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Código de Verificación</Text>
        <TextInput
          style={styles.codeInput}
          placeholder="000000"
          value={codigo}
          onChangeText={setCodigo}
          keyboardType="number-pad"
          maxLength={6}
          editable={!loading}
        />
      </View>

      <TouchableOpacity
        style={[styles.primaryButton, loading && styles.buttonDisabled]}
        onPress={verificarCodigo}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryButtonText}>Verificar Código</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.linkButton}
        onPress={reenviarCodigo}
        disabled={loading || tiempoRestante > 0}
      >
        <Text style={[
          styles.linkButtonText,
          (loading || tiempoRestante > 0) && styles.linkButtonDisabled
        ]}>
          Reenviar Código
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={volverPasoAnterior}
        disabled={loading}
      >
        <Text style={styles.secondaryButtonText}>Volver</Text>
      </TouchableOpacity>
    </View>
  );

  /**
   * 🔐 Renderizar paso 3: Nueva contraseña
   */
  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>🔐 Nueva Contraseña</Text>
      <Text style={styles.stepDescription}>
        Crea una nueva contraseña segura para tu cuenta
      </Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Nueva Contraseña</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Mínimo 8 caracteres"
          value={nuevaContrasena}
          onChangeText={setNuevaContrasena}
          secureTextEntry
          autoCapitalize="none"
          editable={!loading}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Confirmar Contraseña</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Repite tu contraseña"
          value={confirmarContrasena}
          onChangeText={setConfirmarContrasena}
          secureTextEntry
          autoCapitalize="none"
          editable={!loading}
        />
      </View>

      <View style={styles.passwordRequirements}>
        <Text style={styles.requirementsTitle}>Requisitos de contraseña:</Text>
        <Text style={[
          styles.requirementText,
          nuevaContrasena.length >= 8 && styles.requirementMet
        ]}>
          ✓ Mínimo 8 caracteres
        </Text>
        <Text style={[
          styles.requirementText,
          nuevaContrasena === confirmarContrasena && confirmarContrasena.length > 0 && styles.requirementMet
        ]}>
          ✓ Las contraseñas coinciden
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.primaryButton,
          (loading || nuevaContrasena.length < 8 || nuevaContrasena !== confirmarContrasena) && styles.buttonDisabled
        ]}
        onPress={actualizarContrasena}
        disabled={loading || nuevaContrasena.length < 8 || nuevaContrasena !== confirmarContrasena}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryButtonText}>Actualizar Contraseña</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={volverPasoAnterior}
        disabled={loading}
      >
        <Text style={styles.secondaryButtonText}>Volver</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Recuperar Contraseña</Text>
            <View style={styles.progressContainer}>
              <View style={[styles.progressStep, step >= 1 && styles.progressStepActive]} />
              <View style={[styles.progressLine, step >= 2 && styles.progressLineActive]} />
              <View style={[styles.progressStep, step >= 2 && styles.progressStepActive]} />
              <View style={[styles.progressLine, step >= 3 && styles.progressLineActive]} />
              <View style={[styles.progressStep, step >= 3 && styles.progressStepActive]} />
            </View>
            <Text style={styles.progressText}>
              Paso {step} de 3
            </Text>
          </View>

          {/* Content */}
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressStep: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E5E5EA',
  },
  progressStepActive: {
    backgroundColor: '#007AFF',
  },
  progressLine: {
    width: 30,
    height: 2,
    backgroundColor: '#E5E5EA',
    marginHorizontal: 5,
  },
  progressLineActive: {
    backgroundColor: '#007AFF',
  },
  progressText: {
    fontSize: 14,
    color: '#8E8E93',
  },
  stepContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  emailText: {
    fontWeight: '500',
    color: '#007AFF',
  },
  timerContainer: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  timerText: {
    fontSize: 14,
    color: '#856404',
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  codeInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 24,
    textAlign: 'center',
    letterSpacing: 8,
    backgroundColor: '#FFFFFF',
  },
  passwordRequirements: {
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 4,
  },
  requirementMet: {
    color: '#34C759',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: '#8E8E93',
    fontSize: 16,
    fontWeight: '500',
  },
  linkButton: {
    backgroundColor: 'transparent',
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  linkButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
  linkButtonDisabled: {
    color: '#C7C7CC',
  },
  buttonDisabled: {
    backgroundColor: '#C7C7CC',
  },
});

