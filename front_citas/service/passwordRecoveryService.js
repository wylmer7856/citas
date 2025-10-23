import { getApiUrl } from './conexion';

/**
 * 🔐 Servicio de Recuperación de Contraseña
 * Maneja todas las operaciones relacionadas con la recuperación de contraseña
 */
class PasswordRecoveryService {
  
  /**
   * 📧 Enviar código de recuperación
   * @param {string} email - Email del usuario
   * @returns {Promise<Object>} Respuesta del servidor
   */
  static async sendRecoveryCode(email) {
    try {
      console.log('Enviando código de recuperación para:', email);
      
      const response = await fetch(getApiUrl('/password-recovery/send-code'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error enviando código de recuperación');
      }

      console.log('Código de recuperación enviado exitosamente');
      return data;
      
    } catch (error) {
      console.error('Error enviando código de recuperación:', error);
      throw error;
    }
  }

  /**
   * 🔢 Verificar código de recuperación
   * @param {string} email - Email del usuario
   * @param {string} code - Código de 6 dígitos
   * @returns {Promise<Object>} Respuesta del servidor
   */
  static async verifyRecoveryCode(email, code) {
    try {
      console.log('Verificando código de recuperación:', { email, code });
      
      const response = await fetch(getApiUrl('/password-recovery/verify-code'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ 
          email: email.trim(), 
          code: code.trim() 
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error verificando código');
      }

      console.log('Código verificado exitosamente');
      return data;
      
    } catch (error) {
      console.error('Error verificando código:', error);
      throw error;
    }
  }

  /**
   * 🔐 Actualizar contraseña con código
   * @param {string} email - Email del usuario
   * @param {string} code - Código de 6 dígitos
   * @param {string} newPassword - Nueva contraseña
   * @param {string} confirmPassword - Confirmación de contraseña
   * @returns {Promise<Object>} Respuesta del servidor
   */
  static async updatePasswordWithCode(email, code, newPassword, confirmPassword) {
    try {
      console.log('Actualizando contraseña con código');
      
      const response = await fetch(getApiUrl('/password-recovery/update-password'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim(),
          new_password: newPassword,
          new_password_confirmation: confirmPassword
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error actualizando contraseña');
      }

      console.log('Contraseña actualizada exitosamente');
      return data;
      
    } catch (error) {
      console.error('Error actualizando contraseña:', error);
      throw error;
    }
  }

  /**
   * ✅ Validar formato de email
   * @param {string} email - Email a validar
   * @returns {boolean} True si es válido
   */
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * ✅ Validar formato de código
   * @param {string} code - Código a validar
   * @returns {boolean} True si es válido
   */
  static isValidCode(code) {
    return /^\d{6}$/.test(code);
  }

  /**
   * ✅ Validar contraseña
   * @param {string} password - Contraseña a validar
   * @returns {Object} { isValid: boolean, message: string }
   */
  static validatePassword(password) {
    if (!password || password.length < 8) {
      return {
        isValid: false,
        message: 'La contraseña debe tener al menos 8 caracteres'
      };
    }

    if (!/(?=.*[a-z])/.test(password)) {
      return {
        isValid: false,
        message: 'La contraseña debe contener al menos una letra minúscula'
      };
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      return {
        isValid: false,
        message: 'La contraseña debe contener al menos una letra mayúscula'
      };
    }

    if (!/(?=.*\d)/.test(password)) {
      return {
        isValid: false,
        message: 'La contraseña debe contener al menos un número'
      };
    }

    return {
      isValid: true,
      message: 'Contraseña válida'
    };
  }

  /**
   * ⏰ Calcular tiempo restante para expiración
   * @param {Date} expirationDate - Fecha de expiración
   * @returns {number} Segundos restantes
   */
  static calculateTimeRemaining(expirationDate) {
    const now = new Date();
    const expiration = new Date(expirationDate);
    const diffInSeconds = Math.floor((expiration - now) / 1000);
    return Math.max(0, diffInSeconds);
  }

  /**
   * 📱 Formatear tiempo en formato legible
   * @param {number} seconds - Segundos a formatear
   * @returns {string} Tiempo formateado (ej: "5:30")
   */
  static formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
}

export default PasswordRecoveryService;



