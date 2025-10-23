<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Código de Recuperación de Contraseña</title>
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
        
        .code-container {
            background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
            border: 2px dashed #6c757d;
            border-radius: 12px;
            padding: 30px;
            text-align: center;
            margin: 30px 0;
        }
        
        .code-label {
            font-size: 14px;
            color: #6c757d;
            margin-bottom: 15px;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .code {
            font-size: 36px;
            font-weight: 700;
            color: #2c3e50;
            letter-spacing: 8px;
            font-family: 'Courier New', monospace;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            display: inline-block;
            min-width: 200px;
        }
        
        .expiration-info {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 20px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .expiration-title {
            font-size: 16px;
            font-weight: 600;
            color: #856404;
            margin-bottom: 8px;
        }
        
        .expiration-text {
            font-size: 14px;
            color: #856404;
        }
        
        .security-warning {
            background-color: #f8d7da;
            border-left: 4px solid #dc3545;
            padding: 20px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .security-title {
            font-size: 16px;
            font-weight: 600;
            color: #721c24;
            margin-bottom: 8px;
        }
        
        .security-text {
            font-size: 14px;
            color: #721c24;
        }
        
        .instructions {
            background-color: #d1ecf1;
            border-left: 4px solid #17a2b8;
            padding: 20px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
        }
        
        .instructions-title {
            font-size: 16px;
            font-weight: 600;
            color: #0c5460;
            margin-bottom: 12px;
        }
        
        .instructions-list {
            list-style: none;
            padding: 0;
        }
        
        .instructions-list li {
            font-size: 14px;
            color: #0c5460;
            margin-bottom: 8px;
            padding-left: 20px;
            position: relative;
        }
        
        .instructions-list li:before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #17a2b8;
            font-weight: bold;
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
            color: #667eea;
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
            
            .code {
                font-size: 28px;
                letter-spacing: 4px;
                min-width: 160px;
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
        </div>
        
        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hola {{usuario_nombre}},
            </div>
            
            <div class="main-message">
                Has solicitado recuperar tu contraseña. Para continuar con el proceso, utiliza el siguiente código de verificación:
            </div>
            
            <!-- Code Container -->
            <div class="code-container">
                <div class="code-label">Tu código de recuperación</div>
                <div class="code">{{codigo_recuperacion}}</div>
            </div>
            
            <!-- Expiration Info -->
            <div class="expiration-info">
                <div class="expiration-title">⏰ Tiempo de expiración</div>
                <div class="expiration-text">
                    Este código expirará en <strong>{{fecha_expiracion}}</strong>. 
                    Si no lo usas en este tiempo, deberás solicitar uno nuevo.
                </div>
            </div>
            
            <!-- Instructions -->
            <div class="instructions">
                <div class="instructions-title">📋 Instrucciones para usar el código:</div>
                <ul class="instructions-list">
                    <li>Ingresa este código en la aplicación móvil</li>
                    <li>El código debe ingresarse exactamente como aparece</li>
                    <li>No compartas este código con nadie</li>
                    <li>Si no solicitaste este código, ignora este correo</li>
                </ul>
            </div>
            
            <!-- Security Warning -->
            <div class="security-warning">
                <div class="security-title">🔒 Información de seguridad</div>
                <div class="security-text">
                    Por tu seguridad, nunca compartas este código con otras personas. 
                    El equipo de SaludPlus EPS nunca te pedirá este código por teléfono o correo.
                </div>
            </div>
            
            <div class="divider"></div>
            
            <div style="font-size: 14px; color: #6c757d; text-align: center;">
                Si tienes problemas para acceder a tu cuenta, contacta a nuestro equipo de soporte.
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <div class="footer-text">
                Este es un correo automático del sistema de SaludPlus EPS.<br>
                Por favor, no respondas a este mensaje.
            </div>
            
            <div class="footer-links">
                <a href="#" class="footer-link">Soporte</a>
                <a href="#" class="footer-link">Política de Privacidad</a>
                <a href="#" class="footer-link">Términos de Uso</a>
            </div>
            
            <div style="margin-top: 20px; font-size: 12px; color: #adb5bd;">
                © {{date('Y')}} SaludPlus EPS. Todos los derechos reservados.
            </div>
        </div>
    </div>
</body>
</html>


