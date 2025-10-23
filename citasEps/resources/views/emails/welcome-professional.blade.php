<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>¡Bienvenido a SaludPlus EPS!</title>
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
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
            animation: float 6s ease-in-out infinite;
        }
        
        @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
        }
        
        .logo {
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            position: relative;
            z-index: 1;
        }
        
        .logo-icon {
            font-size: 40px;
            animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        .header-subtitle {
            font-size: 18px;
            opacity: 0.9;
            font-weight: 400;
            position: relative;
            z-index: 1;
        }
        
        .welcome-badge {
            background-color: rgba(255, 255, 255, 0.2);
            border-radius: 25px;
            padding: 12px 25px;
            display: inline-block;
            margin-top: 20px;
            font-size: 16px;
            font-weight: 600;
            position: relative;
            z-index: 1;
        }
        
        .content {
            padding: 40px 30px;
        }
        
        .greeting {
            font-size: 24px;
            color: #2c3e50;
            margin-bottom: 20px;
            font-weight: 600;
            text-align: center;
        }
        
        .main-message {
            font-size: 18px;
            color: #555;
            margin-bottom: 30px;
            line-height: 1.7;
            text-align: center;
        }
        
        .user-info-card {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            border-radius: 15px;
            padding: 30px;
            margin: 30px 0;
            border-left: 5px solid #667eea;
            text-align: center;
        }
        
        .user-type-badge {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 12px 25px;
            border-radius: 25px;
            font-size: 16px;
            font-weight: 600;
            display: inline-block;
            margin-bottom: 20px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .user-name {
            font-size: 22px;
            font-weight: 700;
            color: #2c3e50;
            margin-bottom: 10px;
        }
        
        .registration-date {
            font-size: 14px;
            color: #6c757d;
            font-style: italic;
        }
        
        .features-section {
            margin: 40px 0;
        }
        
        .features-title {
            font-size: 20px;
            font-weight: 700;
            color: #2c3e50;
            margin-bottom: 25px;
            text-align: center;
        }
        
        .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        
        .feature-card {
            background: white;
            border-radius: 12px;
            padding: 25px;
            text-align: center;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
            transition: transform 0.3s ease;
        }
        
        .feature-card:hover {
            transform: translateY(-5px);
        }
        
        .feature-icon {
            font-size: 40px;
            margin-bottom: 15px;
            display: block;
        }
        
        .feature-title {
            font-size: 16px;
            font-weight: 600;
            color: #2c3e50;
            margin-bottom: 10px;
        }
        
        .feature-description {
            font-size: 14px;
            color: #6c757d;
            line-height: 1.5;
        }
        
        .cta-section {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            border-radius: 15px;
            padding: 30px;
            margin: 40px 0;
            text-align: center;
            color: white;
        }
        
        .cta-title {
            font-size: 22px;
            font-weight: 700;
            margin-bottom: 15px;
        }
        
        .cta-description {
            font-size: 16px;
            margin-bottom: 25px;
            opacity: 0.9;
        }
        
        .cta-button {
            background-color: white;
            color: #28a745;
            padding: 15px 30px;
            border-radius: 25px;
            text-decoration: none;
            font-weight: 600;
            font-size: 16px;
            display: inline-block;
            transition: all 0.3s ease;
        }
        
        .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        }
        
        .security-section {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 25px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .security-title {
            font-size: 18px;
            font-weight: 600;
            color: #856404;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .security-text {
            font-size: 14px;
            color: #856404;
            line-height: 1.6;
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
            margin-bottom: 20px;
        }
        
        .footer-links {
            margin-top: 20px;
        }
        
        .footer-link {
            color: #667eea;
            text-decoration: none;
            font-size: 14px;
            margin: 0 15px;
            font-weight: 500;
        }
        
        .footer-link:hover {
            text-decoration: underline;
        }
        
        .social-links {
            margin-top: 20px;
        }
        
        .social-link {
            display: inline-block;
            margin: 0 10px;
            font-size: 24px;
            color: #667eea;
            text-decoration: none;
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
            
            .logo {
                font-size: 28px;
            }
            
            .features-grid {
                grid-template-columns: 1fr;
            }
            
            .greeting {
                font-size: 20px;
            }
            
            .main-message {
                font-size: 16px;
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
            <div class="header-subtitle">Sistema de Gestión Médica Inteligente</div>
            <div class="welcome-badge">🎉 ¡Bienvenido!</div>
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                ¡Hola {{usuario_nombre}}!
            </div>
            
            <div class="main-message">
                Nos complace darte la bienvenida a <strong>SaludPlus EPS</strong>, tu nueva plataforma de gestión médica. 
                Tu cuenta ha sido creada exitosamente y ya puedes comenzar a disfrutar de todos nuestros servicios.
            </div>
            
            <!-- User Info Card -->
            <div class="user-info-card">
                <div class="user-type-badge">{{tipo_usuario}}</div>
                <div class="user-name">{{usuario_nombre}}</div>
                <div class="registration-date">Registrado el {{fecha_registro}}</div>
            </div>
            
            <!-- Features Section -->
            <div class="features-section">
                <div class="features-title">🚀 ¿Qué puedes hacer con SaludPlus EPS?</div>
                
                <div class="features-grid">
                    <div class="feature-card">
                        <span class="feature-icon">📅</span>
                        <div class="feature-title">Agendar Citas</div>
                        <div class="feature-description">
                            Programa tus citas médicas de forma rápida y sencilla, 
                            eligiendo el médico y horario que mejor te convenga.
                        </div>
                    </div>
                    
                    <div class="feature-card">
                        <span class="feature-icon">📱</span>
                        <div class="feature-title">Notificaciones</div>
                        <div class="feature-description">
                            Recibe recordatorios de tus citas y actualizaciones 
                            importantes directamente en tu dispositivo móvil.
                        </div>
                    </div>
                    
                    <div class="feature-card">
                        <span class="feature-icon">📊</span>
                        <div class="feature-title">Historial Médico</div>
                        <div class="feature-description">
                            Accede a tu historial médico completo y mantén 
                            un registro de todas tus consultas y tratamientos.
                        </div>
                    </div>
                    
                    <div class="feature-card">
                        <span class="feature-icon">🔒</span>
                        <div class="feature-title">Seguridad</div>
                        <div class="feature-description">
                            Tus datos médicos están protegidos con los más altos 
                            estándares de seguridad y privacidad.
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- CTA Section -->
            <div class="cta-section">
                <div class="cta-title">🎯 ¡Comienza Ahora!</div>
                <div class="cta-description">
                    Descarga nuestra aplicación móvil y comienza a gestionar tu salud de manera inteligente.
                </div>
                <a href="#" class="cta-button">Descargar App</a>
            </div>
            
            <!-- Security Section -->
            <div class="security-section">
                <div class="security-title">
                    <span>🔐</span>
                    <span>Información de Seguridad</span>
                </div>
                <div class="security-text">
                    Tu cuenta está protegida con encriptación de grado bancario. 
                    Nunca compartas tu contraseña con nadie. Si tienes alguna duda sobre la seguridad 
                    de tu cuenta, contacta inmediatamente a nuestro equipo de soporte.
                </div>
            </div>
            
            <div class="divider"></div>
            
            <div style="font-size: 16px; color: #6c757d; text-align: center; font-style: italic;">
                "Tu salud es nuestra prioridad. Bienvenido a la familia SaludPlus EPS."
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <div class="footer-text">
                Este es un correo automático del sistema de SaludPlus EPS.<br>
                Por favor, no respondas a este mensaje.
            </div>
            
            <div class="footer-links">
                <a href="#" class="footer-link">Centro de Ayuda</a>
                <a href="#" class="footer-link">Política de Privacidad</a>
                <a href="#" class="footer-link">Términos de Uso</a>
                <a href="#" class="footer-link">Contacto</a>
            </div>
            
            <div class="social-links">
                <a href="#" class="social-link">📘</a>
                <a href="#" class="social-link">📷</a>
                <a href="#" class="social-link">🐦</a>
                <a href="#" class="social-link">💼</a>
            </div>
            
            <div style="margin-top: 20px; font-size: 12px; color: #adb5bd;">
                © {{date('Y')}} SaludPlus EPS. Todos los derechos reservados.<br>
                Calle 123 #45-67, Bogotá, Colombia | Tel: (601) 234-5678
            </div>
        </div>
    </div>
</body>
</html>



