<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cita Médica Cancelada</title>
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
            background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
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
        
        .cancel-badge {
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
            border-left: 4px solid #dc3545;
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
            background-color: #dc3545;
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .reschedule-section {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 25px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .reschedule-title {
            font-size: 18px;
            font-weight: 600;
            color: #856404;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .reschedule-text {
            font-size: 14px;
            color: #856404;
            line-height: 1.5;
            margin-bottom: 15px;
        }
        
        .reschedule-button {
            display: inline-block;
            background-color: #ffc107;
            color: #856404;
            padding: 12px 24px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            font-size: 14px;
            transition: background-color 0.3s;
        }
        
        .reschedule-button:hover {
            background-color: #e0a800;
        }
        
        .alternative-section {
            background-color: #d1ecf1;
            border-left: 4px solid #17a2b8;
            padding: 25px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .alternative-title {
            font-size: 16px;
            font-weight: 600;
            color: #0c5460;
            margin-bottom: 12px;
        }
        
        .alternative-text {
            font-size: 14px;
            color: #0c5460;
            line-height: 1.5;
        }
        
        .contact-info {
            background-color: #e2e3e5;
            border-left: 4px solid #6c757d;
            padding: 25px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .contact-title {
            font-size: 16px;
            font-weight: 600;
            color: #495057;
            margin-bottom: 12px;
        }
        
        .contact-text {
            font-size: 14px;
            color: #495057;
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
            color: #dc3545;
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
            <div class="cancel-badge">❌ Cita Cancelada</div>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hola {{paciente_nombre}},
            </div>
            
            <div class="main-message">
                Lamentamos informarte que tu cita médica ha sido <strong>cancelada</strong>. 
                A continuación encontrarás los detalles de la cita que fue cancelada.
            </div>
            
            <!-- Appointment Card -->
            <div class="appointment-card">
                <div class="appointment-title">📅 Detalles de la Cita Cancelada</div>
                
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
            
            <!-- Reschedule Section -->
            <div class="reschedule-section">
                <div class="reschedule-title">
                    <span>🔄</span>
                    <span>¿Necesitas reagendar?</span>
                </div>
                <div class="reschedule-text">
                    No te preocupes, puedes agendar una nueva cita cuando lo desees. 
                    Te recomendamos hacerlo lo antes posible para asegurar tu lugar.
                </div>
                <a href="#" class="reschedule-button">Agendar Nueva Cita</a>
            </div>
            
            <!-- Alternative Section -->
            <div class="alternative-section">
                <div class="alternative-title">💡 Alternativas disponibles</div>
                <div class="alternative-text">
                    Si necesitas atención médica urgente, puedes:
                    <br>• Contactar con el servicio de urgencias
                    <br>• Solicitar una consulta virtual
                    <br>• Agendar con otro médico disponible
                </div>
            </div>
            
            <!-- Contact Info -->
            <div class="contact-info">
                <div class="contact-title">📞 Información de Contacto</div>
                <div class="contact-text">
                    Si tienes preguntas sobre esta cancelación o necesitas ayuda para reagendar, 
                    puedes contactar con nuestro equipo de atención al cliente.
                </div>
            </div>
            
            <div class="divider"></div>
            
            <div style="font-size: 14px; color: #6c757d; text-align: center;">
                Esperamos poder atenderte pronto en una nueva cita.
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <div class="footer-text">
                Este es un correo automático del sistema de SaludPlus EPS.<br>
                Por favor, no respondas a este mensaje.
            </div>
            
            <div class="footer-links">
                <a href="#" class="footer-link">Agendar Nueva Cita</a>
                <a href="#" class="footer-link">Consultar Disponibilidad</a>
                <a href="#" class="footer-link">Soporte</a>
            </div>
            
            <div style="margin-top: 20px; font-size: 12px; color: #adb5bd;">
                © {{date('Y')}} SaludPlus EPS. Todos los derechos reservados.
            </div>
        </div>
    </div>
</body>
</html>


