// 📧 EJEMPLO DE CONFIGURACIÓN DEL BACKEND
// Archivo: backend/routes/emails.js

const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

// Configuración del servicio de correos
const transporter = nodemailer.createTransporter({
  service: 'gmail', // o tu proveedor de correo
  auth: {
    user: process.env.EMAIL_USER, // tu-email@gmail.com
    pass: process.env.EMAIL_PASS   // tu-contraseña-de-aplicación
  }
});

// Endpoint para enviar correos
router.post('/send', async (req, res) => {
  try {
    const { to, subject, template, data, priority } = req.body;
    
    // Plantillas de correo
    const templates = {
      cita_confirmation: `
        <h2>✅ Confirmación de Cita Médica</h2>
        <p>Hola ${data.pacienteNombre},</p>
        <p>Tu cita con <strong>${data.medicoNombre}</strong> ha sido confirmada:</p>
        <ul>
          <li><strong>Fecha:</strong> ${data.fecha}</li>
          <li><strong>Hora:</strong> ${data.hora}</li>
          <li><strong>Especialidad:</strong> ${data.especialidad}</li>
          <li><strong>Ubicación:</strong> ${data.ubicacion}</li>
        </ul>
        <p>Por favor llega 15 minutos antes de tu cita.</p>
        <p>¡Gracias por confiar en nosotros!</p>
      `,
      
      cita_reminder: `
        <h2>⏰ Recordatorio de Cita Médica</h2>
        <p>Hola ${data.pacienteNombre},</p>
        <p>Te recordamos que tienes una cita con <strong>${data.medicoNombre}</strong>:</p>
        <ul>
          <li><strong>Fecha:</strong> ${data.fecha}</li>
          <li><strong>Hora:</strong> ${data.hora}</li>
          <li><strong>Especialidad:</strong> ${data.especialidad}</li>
        </ul>
        <p>¡No olvides tu cita!</p>
      `,
      
      welcome: `
        <h2>👋 ¡Bienvenido a la Clínica!</h2>
        <p>Hola ${data.usuarioNombre},</p>
        <p>Te damos la bienvenida a nuestro sistema de citas médicas.</p>
        <p>Tu cuenta ha sido creada exitosamente como <strong>${data.tipoUsuario}</strong>.</p>
        ${data.passwordTemporal ? `<p><strong>Contraseña temporal:</strong> ${data.passwordTemporal}</p>` : ''}
        <p>Por favor cambia tu contraseña en tu primera sesión.</p>
      `
    };

    const mailOptions = {
      from: `"Sistema de Citas" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      html: templates[template] || templates.welcome
    };

    await transporter.sendMail(mailOptions);
    
    res.json({
      success: true,
      messageId: Date.now(),
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error enviando correo:', error);
    res.status(500).json({
      success: false,
      error: 'Error enviando correo'
    });
  }
});

module.exports = router;
