<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cita Médica Confirmada</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f8f9fa;
        }
        
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }
        
        .header {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
        }
        
        .logo {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        }
        
        .logo-icon {
            font-size: 32px;
        }
        
        .header-subtitle {
            font-size: 16px;
            opacity: 0.9;
            font-weight: 400;
        }
        
        .success-badge {
            background-color: rgba(255, 255, 255, 0.2);
            border-radius: 20px;
            padding: 8px 20px;
            display: inline-block;
            margin-top: 15px;
            font-size: 14px;
            font-weight: 600;
        }
        
        .content {
            padding: 40px 30px;
        }
        
        .greeting {
            font-size: 18px;
            color: #2c3e50;
            margin-bottom: 20px;
            font-weight: 500;
        }
        
        .main-message {
            font-size: 16px;
            color: #555;
            margin-bottom: 30px;
            line-height: 1.6;
        }
        
        .appointment-card {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            border-radius: 12px;
            padding: 30px;
            margin: 30px 0;
            border-left: 4px solid #28a745;
        }
        
        .appointment-title {
            font-size: 20px;
            font-weight: 700;
            color: #2c3e50;
            margin-bottom: 20px;
            text-align: center;
        }
        
        .appointment-details {
            display: grid;
            gap: 15px;
        }
        
        .detail-row {
            display: flex;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid #e9ecef;
        }
        
        .detail-row:last-child {
            border-bottom: none;
        }
        
        .detail-icon {
            font-size: 20px;
            margin-right: 15px;
            width: 30px;
            text-align: center;
        }
        
        .detail-label {
            font-weight: 600;
            color: #495057;
            min-width: 120px;
        }
        
        .detail-value {
            color: #2c3e50;
            font-weight: 500;
        }
        
        .status-badge {
            background-color: #28a745;
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .reminder-section {
            background-color: #d4edda;
            border-left: 4px solid #28a745;
            padding: 25px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .reminder-title {
            font-size: 18px;
            font-weight: 600;
            color: #155724;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .reminder-list {
            list-style: none;
            padding: 0;
        }
        
        .reminder-list li {
            font-size: 14px;
            color: #155724;
            margin-bottom: 10px;
            padding-left: 25px;
            position: relative;
        }
        
        .reminder-list li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #28a745;
            font-weight: bold;
            font-size: 16px;
        }
        
        .contact-info {
            background-color: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 25px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .contact-title {
            font-size: 16px;
            font-weight: 600;
            color: #0d47a1;
            margin-bottom: 12px;
        }
        
        .contact-text {
            font-size: 14px;
            color: #0d47a1;
            line-height: 1.5;
        }
        
        .footer {
            background-color: #f8f9fa;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e9ecef;
        }
        
        .footer-text {
            font-size: 14px;
            color: #6c757d;
            margin-bottom: 15px;
        }
        
        .footer-links {
            margin-top: 20px;
        }
        
        .footer-link {
            color: #28a745;
            text-decoration: none;
            font-size: 14px;
            margin: 0 15px;
            font-weight: 500;
        }
        
        .footer-link:hover {
            text-decoration: underline;
        }
        
        .divider {
            height: 1px;
            background: linear-gradient(90deg, transparent, #e9ecef, transparent);
            margin: 20px 0;
        }
        
        @media (max-width: 600px) {
            .email-container {
                margin: 0;
                border-radius: 0;
            }
            
            .header, .content, .footer {
                padding: 20px;
            }
            
            .appointment-card {
                padding: 20px;
            }
            
            .detail-row {
                flex-direction: column;
                align-items: flex-start;
                gap: 5px;
            }
            
            .detail-label {
                min-width: auto;
            }
            
            .logo {
                font-size: 24px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <div class="logo">
                <span class="logo-icon">🏥</span>
                <span>SaludPlus EPS</span>
            </div>
            <div class="header-subtitle">Sistema de Gestión Médica</div>
            <div class="success-badge">✅ Cita Confirmada</div>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hola {{paciente_nombre}},
            </div>
            
            <div class="main-message">
                ¡Excelente noticia! Tu cita médica ha sido <strong>confirmada</strong> exitosamente. 
                A continuación encontrarás todos los detalles de tu próxima consulta.
            </div>
            
            <!-- Appointment Card -->
            <div class="appointment-card">
                <div class="appointment-title">📅 Detalles de tu Cita</div>
                
                <div class="appointment-details">
                    <div class="detail-row">
                        <span class="detail-icon">👨‍⚕️</span>
                        <span class="detail-label">Médico:</span>
                        <span class="detail-value">{{medico_nombre}}</span>
                    </div>
                    
                    <div class="detail-row">
                        <span class="detail-icon">📅</span>
                        <span class="detail-label">Fecha:</span>
                        <span class="detail-value">{{fecha}}</span>
                    </div>
                    
                    <div class="detail-row">
                        <span class="detail-icon">🕐</span>
                        <span class="detail-label">Hora:</span>
                        <span class="detail-value">{{hora}}</span>
                    </div>
                    
                    <div class="detail-row">
                        <span class="detail-icon">📝</span>
                        <span class="detail-label">Motivo:</span>
                        <span class="detail-value">{{motivo}}</span>
                    </div>
                    
                    <div class="detail-row">
                        <span class="detail-icon">📊</span>
                        <span class="detail-label">Estado:</span>
                        <span class="detail-value">
                            <span class="status-badge">{{estado}}</span>
                        </span>
                    </div>
                </div>
            </div>
            
            <!-- Reminder Section -->
            <div class="reminder-section">
                <div class="reminder-title">
                    <span>📋</span>
                    <span>Recordatorios Importantes</span>
                </div>
                <ul class="reminder-list">
                    <li>Llega 15 minutos antes de tu cita para completar el registro</li>
                    <li>Trae tu documento de identidad y carné de la EPS</li>
                    <li>Si tienes estudios médicos previos, tráelos contigo</li>
                    <li>Si presentas síntomas de enfermedad, informa al personal médico</li>
                    <li>Usa mascarilla durante tu visita (si es requerido)</li>
                </ul>
            </div>
            
            <!-- Contact Info -->
            <div class="contact-info">
                <div class="contact-title">📞 Información de Contacto</div>
                <div class="contact-text">
                    Si necesitas reprogramar o cancelar tu cita, puedes hacerlo a través de nuestra aplicación móvil 
                    o contactando directamente con el consultorio. Te recordaremos tu cita 24 horas antes.
                </div>
            </div>
            
            <div class="divider"></div>
            
            <div style="font-size: 14px; color: #6c757d; text-align: center;">
                Te esperamos en tu próxima consulta. ¡Que tengas un excelente día!
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <div class="footer-text">
                Este es un correo automático del sistema de SaludPlus EPS.<br>
                Por favor, no respondas a este mensaje.
            </div>
            
            <div class="footer-links">
                <a href="#" class="footer-link">Reprogramar Cita</a>
                <a href="#" class="footer-link">Cancelar Cita</a>
                <a href="#" class="footer-link">Soporte</a>
            </div>
            
            <div style="margin-top: 20px; font-size: 12px; color: #adb5bd;">
                © {{date('Y')}} SaludPlus EPS. Todos los derechos reservados.
            </div>
        </div>
    </div>
</body>
</html>


