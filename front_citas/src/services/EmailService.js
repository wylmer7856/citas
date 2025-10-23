import AsyncStorage from '@react-native-async-storage/async-storage';

class EmailService {
  static EMAIL_CONFIG_KEY = 'email_config';
  static EMAIL_TEMPLATES_KEY = 'email_templates';

  /**
   * 📧 Obtener configuración de correos
   */
  static async getEmailConfig() {
    try {
      const config = await AsyncStorage.getItem(this.EMAIL_CONFIG_KEY);
      return config ? JSON.parse(config) : {
        enabled: false,
        smtp_host: '',
        smtp_port: 587,
        smtp_username: '',
        smtp_password: '',
        from_email: '',
        from_name: 'Sistema de Citas EPS',
      };
    } catch (error) {
      console.error('Error obteniendo configuración de correos:', error);
      return { enabled: false };
    }
  }

  /**
   * 💾 Actualizar configuración de correos
   */
  static async updateEmailConfig(config) {
    try {
      await AsyncStorage.setItem(this.EMAIL_CONFIG_KEY, JSON.stringify(config));
      
      // Sincronizar con backend
      await this.syncEmailConfigWithBackend(config);
      
      return config;
    } catch (error) {
      console.error('Error actualizando configuración de correos:', error);
      throw error;
    }
  }

  /**
   * 🔄 Sincronizar configuración con backend
   */
  static async syncEmailConfigWithBackend(config) {
    try {
      // Aquí harías la llamada al backend para sincronizar la configuración
      // await ApiService.post('/email/config', config);
      console.log('Configuración de correos sincronizada con backend:', config);
    } catch (error) {
      console.error('Error sincronizando configuración de correos:', error);
    }
  }

  /**
   * 📧 Enviar correo de bienvenida
   */
  static async sendWelcomeEmail({ usuarioEmail, usuarioNombre, tipoUsuario }) {
    try {
      const template = await this.getEmailTemplate('welcome');
      
      const emailData = {
        to: usuarioEmail,
        subject: `¡Bienvenido/a al Sistema de Citas EPS!`,
        template: 'welcome',
        data: {
          usuarioNombre,
          tipoUsuario,
          fechaRegistro: new Date().toLocaleDateString('es-ES'),
          sistemaNombre: 'Sistema de Citas EPS',
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de bienvenida enviado a:', usuarioEmail);
    } catch (error) {
      console.error('Error enviando correo de bienvenida:', error);
      throw error;
    }
  }

  /**
   * 📅 Enviar confirmación de cita creada
   */
  static async sendCitaCreatedEmail({ pacienteEmail, pacienteNombre, medicoNombre, fechaHora, motivo }) {
    try {
      const emailData = {
        to: pacienteEmail,
        subject: `Confirmación de Cita Solicitada - ${medicoNombre}`,
        template: 'cita_created',
        data: {
          pacienteNombre,
          medicoNombre,
          fechaHora: new Date(fechaHora).toLocaleString('es-ES'),
          motivo: motivo || 'No especificado',
          estado: 'PENDIENTE',
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de cita creada enviado a:', pacienteEmail);
    } catch (error) {
      console.error('Error enviando correo de cita creada:', error);
      throw error;
    }
  }

  /**
   * ✅ Enviar confirmación de cita aceptada
   */
  static async sendCitaAcceptedEmail({ pacienteEmail, pacienteNombre, medicoNombre, fechaHora, motivo }) {
    try {
      const emailData = {
        to: pacienteEmail,
        subject: `✅ Cita Confirmada - ${medicoNombre}`,
        template: 'cita_accepted',
        data: {
          pacienteNombre,
          medicoNombre,
          fechaHora: new Date(fechaHora).toLocaleString('es-ES'),
          motivo: motivo || 'No especificado',
          estado: 'CONFIRMADA',
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de cita aceptada enviado a:', pacienteEmail);
    } catch (error) {
      console.error('Error enviando correo de cita aceptada:', error);
      throw error;
    }
  }

  /**
   * ❌ Enviar notificación de cita rechazada
   */
  static async sendCitaRejectedEmail({ pacienteEmail, pacienteNombre, medicoNombre, fechaHora, motivoRechazo }) {
    try {
      const emailData = {
        to: pacienteEmail,
        subject: `❌ Cita Rechazada - ${medicoNombre}`,
        template: 'cita_rejected',
        data: {
          pacienteNombre,
          medicoNombre,
          fechaHora: new Date(fechaHora).toLocaleString('es-ES'),
          motivoRechazo: motivoRechazo || 'No especificado',
          estado: 'RECHAZADA',
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de cita rechazada enviado a:', pacienteEmail);
    } catch (error) {
      console.error('Error enviando correo de cita rechazada:', error);
      throw error;
    }
  }

  /**
   * 🔄 Enviar notificación de cita modificada
   */
  static async sendCitaModifiedEmail({ pacienteEmail, pacienteNombre, medicoNombre, fechaHoraAnterior, fechaHoraNueva, motivo }) {
    try {
      const emailData = {
        to: pacienteEmail,
        subject: `🔄 Cita Modificada - ${medicoNombre}`,
        template: 'cita_modified',
        data: {
          pacienteNombre,
          medicoNombre,
          fechaHoraAnterior: new Date(fechaHoraAnterior).toLocaleString('es-ES'),
          fechaHoraNueva: new Date(fechaHoraNueva).toLocaleString('es-ES'),
          motivo: motivo || 'No especificado',
          estado: 'MODIFICADA',
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de cita modificada enviado a:', pacienteEmail);
    } catch (error) {
      console.error('Error enviando correo de cita modificada:', error);
      throw error;
    }
  }

  /**
   * 🗑️ Enviar notificación de cita cancelada
   */
  static async sendCitaCancelledEmail({ pacienteEmail, pacienteNombre, medicoNombre, fechaHora, motivoCancelacion }) {
    try {
      const emailData = {
        to: pacienteEmail,
        subject: `🗑️ Cita Cancelada - ${medicoNombre}`,
        template: 'cita_cancelled',
        data: {
          pacienteNombre,
          medicoNombre,
          fechaHora: new Date(fechaHora).toLocaleString('es-ES'),
          motivoCancelacion: motivoCancelacion || 'No especificado',
          estado: 'CANCELADA',
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de cita cancelada enviado a:', pacienteEmail);
    } catch (error) {
      console.error('Error enviando correo de cita cancelada:', error);
      throw error;
    }
  }

  /**
   * ⏰ Enviar recordatorio de cita
   */
  static async sendCitaReminderEmail({ pacienteEmail, pacienteNombre, medicoNombre, fechaHora, motivo }) {
    try {
      const emailData = {
        to: pacienteEmail,
        subject: `⏰ Recordatorio de Cita - ${medicoNombre}`,
        template: 'cita_reminder',
        data: {
          pacienteNombre,
          medicoNombre,
          fechaHora: new Date(fechaHora).toLocaleString('es-ES'),
          motivo: motivo || 'No especificado',
          diasRestantes: this.calculateDaysUntilCita(fechaHora),
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de recordatorio enviado a:', pacienteEmail);
    } catch (error) {
      console.error('Error enviando correo de recordatorio:', error);
      throw error;
    }
  }

  /**
   * 🔐 Enviar código de recuperación de contraseña
   */
  static async sendPasswordRecoveryEmail({ usuarioEmail, usuarioNombre, codigoRecuperacion }) {
    try {
      const emailData = {
        to: usuarioEmail,
        subject: `🔐 Código de Recuperación de Contraseña`,
        template: 'password_recovery',
        data: {
          usuarioNombre,
          codigoRecuperacion,
          fechaExpiracion: new Date(Date.now() + 15 * 60 * 1000).toLocaleString('es-ES'), // 15 minutos
          sistemaNombre: 'Sistema de Citas EPS',
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de recuperación enviado a:', usuarioEmail);
    } catch (error) {
      console.error('Error enviando correo de recuperación:', error);
      throw error;
    }
  }

  /**
   * 📊 Enviar resumen mensual
   */
  static async sendMonthlySummaryEmail({ usuarioEmail, usuarioNombre, tipoUsuario, resumenData }) {
    try {
      const emailData = {
        to: usuarioEmail,
        subject: `📊 Resumen Mensual - ${new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}`,
        template: 'monthly_summary',
        data: {
          usuarioNombre,
          tipoUsuario,
          mes: new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
          ...resumenData,
        }
      };

      await this.sendEmail(emailData);
      console.log('Correo de resumen mensual enviado a:', usuarioEmail);
    } catch (error) {
      console.error('Error enviando correo de resumen mensual:', error);
      throw error;
    }
  }

  /**
   * 📧 Método principal para enviar correos
   */
  static async sendEmail({ to, subject, template, data }) {
    try {
      const config = await this.getEmailConfig();
      
      if (!config.enabled) {
        throw new Error('El servicio de correos está desactivado');
      }

      // Aquí harías la llamada al backend para enviar el correo
      // await ApiService.post('/email/send', {
      //   to,
      //   subject,
      //   template,
      //   data,
      //   config
      // });

      console.log('Correo enviado:', { to, subject, template });
      return true;
    } catch (error) {
      console.error('Error enviando correo:', error);
      throw error;
    }
  }

  /**
   * 📄 Obtener plantilla de correo
   */
  static async getEmailTemplate(templateName) {
    try {
      const templates = await AsyncStorage.getItem(this.EMAIL_TEMPLATES_KEY);
      const parsedTemplates = templates ? JSON.parse(templates) : {};
      
      return parsedTemplates[templateName] || this.getDefaultTemplate(templateName);
    } catch (error) {
      console.error('Error obteniendo plantilla:', error);
      return this.getDefaultTemplate(templateName);
    }
  }

  /**
   * 📄 Obtener plantilla por defecto
   */
  static getDefaultTemplate(templateName) {
    const templates = {
      welcome: {
        subject: '¡Bienvenido/a al Sistema de Citas EPS!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #007AFF;">¡Bienvenido/a {{usuarioNombre}}!</h2>
            <p>Te damos la bienvenida al Sistema de Citas EPS.</p>
            <p><strong>Tipo de usuario:</strong> {{tipoUsuario}}</p>
            <p><strong>Fecha de registro:</strong> {{fechaRegistro}}</p>
            <p>Ya puedes comenzar a usar el sistema para gestionar tus citas médicas.</p>
            <hr>
            <p style="color: #666; font-size: 12px;">Este es un correo automático del {{sistemaNombre}}</p>
          </div>
        `
      },
      cita_created: {
        subject: 'Confirmación de Cita Solicitada',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #007AFF;">📅 Cita Solicitada</h2>
            <p>Hola {{pacienteNombre}},</p>
            <p>Has solicitado una cita médica con los siguientes detalles:</p>
            <ul>
              <li><strong>Médico:</strong> {{medicoNombre}}</li>
              <li><strong>Fecha y hora:</strong> {{fechaHora}}</li>
              <li><strong>Motivo:</strong> {{motivo}}</li>
              <li><strong>Estado:</strong> {{estado}}</li>
            </ul>
            <p>Te notificaremos cuando el médico confirme o rechace tu cita.</p>
            <hr>
            <p style="color: #666; font-size: 12px;">Sistema de Citas EPS</p>
          </div>
        `
      },
      cita_accepted: {
        subject: '✅ Cita Confirmada',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #34C759;">✅ Cita Confirmada</h2>
            <p>Hola {{pacienteNombre}},</p>
            <p>¡Excelente noticia! Tu cita médica ha sido confirmada:</p>
            <ul>
              <li><strong>Médico:</strong> {{medicoNombre}}</li>
              <li><strong>Fecha y hora:</strong> {{fechaHora}}</li>
              <li><strong>Motivo:</strong> {{motivo}}</li>
              <li><strong>Estado:</strong> {{estado}}</li>
            </ul>
            <p>Te recordaremos la cita 24 horas antes.</p>
            <hr>
            <p style="color: #666; font-size: 12px;">Sistema de Citas EPS</p>
          </div>
        `
      },
      cita_rejected: {
        subject: '❌ Cita Rechazada',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #FF3B30;">❌ Cita Rechazada</h2>
            <p>Hola {{pacienteNombre}},</p>
            <p>Lamentamos informarte que tu cita médica ha sido rechazada:</p>
            <ul>
              <li><strong>Médico:</strong> {{medicoNombre}}</li>
              <li><strong>Fecha solicitada:</strong> {{fechaHora}}</li>
              <li><strong>Motivo de rechazo:</strong> {{motivoRechazo}}</li>
              <li><strong>Estado:</strong> {{estado}}</li>
            </ul>
            <p>Puedes solicitar una nueva cita con otro horario disponible.</p>
            <hr>
            <p style="color: #666; font-size: 12px;">Sistema de Citas EPS</p>
          </div>
        `
      },
      password_recovery: {
        subject: '🔐 Código de Recuperación de Contraseña',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #007AFF;">🔐 Recuperación de Contraseña</h2>
            <p>Hola {{usuarioNombre}},</p>
            <p>Has solicitado recuperar tu contraseña. Usa el siguiente código:</p>
            <div style="background-color: #f0f0f0; padding: 20px; text-align: center; margin: 20px 0;">
              <h1 style="color: #007AFF; font-size: 32px; margin: 0;">{{codigoRecuperacion}}</h1>
            </div>
            <p><strong>Este código expira en:</strong> {{fechaExpiracion}}</p>
            <p style="color: #FF3B30;"><strong>Importante:</strong> No compartas este código con nadie.</p>
            <hr>
            <p style="color: #666; font-size: 12px;">{{sistemaNombre}}</p>
          </div>
        `
      }
    };

    return templates[templateName] || templates.welcome;
  }

  /**
   * 📅 Calcular días hasta la cita
   */
  static calculateDaysUntilCita(fechaHora) {
    const fechaCita = new Date(fechaHora);
    const ahora = new Date();
    const diferencia = fechaCita.getTime() - ahora.getTime();
    const dias = Math.ceil(diferencia / (1000 * 60 * 60 * 24));
    return dias;
  }

  /**
   * 🧪 Probar envío de correo
   */
  static async testEmail({ usuarioEmail, usuarioNombre }) {
    try {
      await this.sendWelcomeEmail({
        usuarioEmail,
        usuarioNombre,
        tipoUsuario: 'usuario de prueba'
      });
      return true;
    } catch (error) {
      console.error('Error probando correo:', error);
      throw error;
    }
  }
}

export { EmailService };