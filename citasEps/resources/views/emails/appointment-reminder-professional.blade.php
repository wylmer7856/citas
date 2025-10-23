<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Recordatorio de Cita Médica</title>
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
            background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
            position: relative;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            animation: pulse 3s ease-in-out infinite;
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 0.5; }
            50% { transform: scale(1.1); opacity: 0.8; }
        }
        
        .logo {
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            position: relative;
            z-index: 1;
        }
        
        .logo-icon {
            font-size: 32px;
            animation: bounce 2s infinite;
        }
        
        @keyframes bounce {
            0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
            40% { transform: translateY(-10px); }
            60% { transform: translateY(-5px); }
        }
        
        .header-subtitle {
            font-size: 16px;
            opacity: 0.9;
            font-weight: 400;
            position: relative;
            z-index: 1;
        }
        
        .reminder-badge {
            background-color: rgba(255, 255, 255, 0.2);
            border-radius: 20px;
            padding: 8px 20px;
            display: inline-block;
            margin-top: 15px;
            font-size: 14px;
            font-weight: 600;
            position: relative;
            z-index: 1;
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
            background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
            border-radius: 15px;
            padding: 30px;
            margin: 30px 0;
            border-left: 5px solid #ff9800;
            position: relative;
            overflow: hidden;
        }
        
        .appointment-card::before {
            content: '⏰';
            position: absolute;
            top: 20px;
            right: 20px;
            font-size: 40px;
            opacity: 0.3;
        }
        
        .appointment-title {
            font-size: 22px;
            font-weight: 700;
            color: #e65100;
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
            border-bottom: 1px solid rgba(230, 81, 0, 0.1);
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
            color: #bf360c;
            min-width: 120px;
        }
        
        .detail-value {
            color: #e65100;
            font-weight: 500;
        }
        
        .countdown-section {
            background: linear-gradient(135deg, #ff5722 0%, #d84315 100%);
            color: white;
            border-radius: 15px;
            padding: 25px;
            margin: 30px 0;
            text-align: center;
        }
        
        .countdown-title {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 15px;
        }
        
        .countdown-timer {
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 10px;
            font-family: 'Courier New', monospace;
        }
        
        .countdown-subtitle {
            font-size: 14px;
            opacity: 0.9;
        }
        
        .preparation-section {
            background-color: #e8f5e8;
            border-left: 4px solid #4caf50;
            padding: 25px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .preparation-title {
            font-size: 18px;
            font-weight: 600;
            color: #2e7d32;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .preparation-list {
            list-style: none;
            padding: 0;
        }
        
        .preparation-list li {
            font-size: 14px;
            color: #2e7d32;
            margin-bottom: 10px;
            padding-left: 25px;
            position: relative;
        }
        
        .preparation-list li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #4caf50;
            font-weight: bold;
            font-size: 16px;
        }
        
        .location-section {
            background-color: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 25px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .location-title {
            font-size: 16px;
            font-weight: 600;
            color: #0d47a1;
            margin-bottom: 12px;
        }
        
        .location-text {
            font-size: 14px;
            color: #0d47a1;
            line-height: 1.5;
        }
        
        .action-buttons {
            display: flex;
            gap: 15px;
            margin: 30px 0;
            flex-wrap: wrap;
        }
        
        .action-button {
            flex: 1;
            min-width: 120px;
            padding: 15px 20px;
            border-radius: 8px;
            text-decoration: none;
            text-align: center;
            font-weight: 600;
            font-size: 14px;
            transition: all 0.3s ease;
        }
        
        .button-primary {
            background-color: #2196f3;
            color: white;
        }
        
        .button-secondary {
            background-color: #ff9800;
            color: white;
        }
        
        .button-danger {
            background-color: #f44336;
            color: white;
        }
        
        .action-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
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
            color: #ff9800;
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
            
            .action-buttons {
                flex-direction: column;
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
            <div class="reminder-badge">⏰ Recordatorio de Cita</div>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hola {{paciente_nombre}},
            </div>
            
            <div class="main-message">
                Te recordamos que tienes una cita médica programada. Asegúrate de estar preparado 
                para tu consulta y no olvides traer los documentos necesarios.
            </div>
            
            <!-- Appointment Card -->
            <div class="appointment-card">
                <div class="appointment-title">📅 Tu Próxima Cita</div>
                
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
                        <span class="detail-icon">⏱️</span>
                        <span class="detail-label">Tiempo restante:</span>
                        <span class="detail-value">{{dias_restantes}} días</span>
                    </div>
                </div>
            </div>
            
            <!-- Countdown Section -->
            <div class="countdown-section">
                <div class="countdown-title">⏰ Tiempo Restante</div>
                <div class="countdown-timer">{{dias_restantes}} DÍAS</div>
                <div class="countdown-subtitle">Tu cita está próxima</div>
            </div>
            
            <!-- Preparation Section -->
            <div class="preparation-section">
                <div class="preparation-title">
                    <span>📋</span>
                    <span>Preparación para tu Cita</span>
                </div>
                <ul class="preparation-list">
                    <li>Llega 15 minutos antes de tu hora programada</li>
                    <li>Trae tu documento de identidad y carné de la EPS</li>
                    <li>Si tienes estudios médicos previos, tráelos contigo</li>
                    <li>Prepara una lista de medicamentos que estés tomando</li>
                    <li>Anota cualquier síntoma o preocupación que tengas</li>
                    <li>Usa mascarilla si es requerido por el protocolo</li>
                </ul>
            </div>
            
            <!-- Location Section -->
            <div class="location-section">
                <div class="location-title">📍 Ubicación del Consultorio</div>
                <div class="location-text">
                    {{ubicacion_consultorio}}<br>
                    Si necesitas ayuda para llegar, puedes contactar al consultorio 
                    o usar nuestra aplicación móvil para obtener direcciones.
                </div>
            </div>
            
            <!-- Action Buttons -->
            <div class="action-buttons">
                <a href="#" class="action-button button-primary">Ver en App</a>
                <a href="#" class="action-button button-secondary">Reprogramar</a>
                <a href="#" class="action-button button-danger">Cancelar</a>
            </div>
            
            <div class="divider"></div>
            
            <div style="font-size: 14px; color: #6c757d; text-align: center;">
                Si tienes alguna pregunta o necesitas reprogramar tu cita, 
                no dudes en contactarnos. ¡Te esperamos!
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
                <a href="#" class="footer-link">Contacto</a>
                <a href="#" class="footer-link">Soporte</a>
            </div>
            
            <div style="margin-top: 20px; font-size: 12px; color: #adb5bd;">
                © {{date('Y')}} SaludPlus EPS. Todos los derechos reservados.
            </div>
        </div>
    </div>
</body>
</html>



