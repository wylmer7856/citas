<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Actualización de Cita Médica</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background-color: #ffffff;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #3498db;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #3498db;
            margin-bottom: 10px;
        }
        .title {
            font-size: 20px;
            color: #2c3e50;
            margin: 0;
        }
        .appointment-details {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding: 8px 0;
            border-bottom: 1px solid #e9ecef;
        }
        .detail-label {
            font-weight: bold;
            color: #495057;
        }
        .detail-value {
            color: #6c757d;
        }
        .status-badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .status-confirmada {
            background-color: #d4edda;
            color: #155724;
        }
        .status-cancelada {
            background-color: #f8d7da;
            color: #721c24;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e9ecef;
            color: #6c757d;
            font-size: 14px;
        }
        .status-message {
            background-color: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 15px;
            margin: 20px 0;
        }
        .status-confirmada-message {
            background-color: #d4edda;
            border-left: 4px solid #28a745;
        }
        .status-cancelada-message {
            background-color: #f8d7da;
            border-left: 4px solid #dc3545;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🏥 Sistema EPS</div>
            <h1 class="title">Actualización de Cita Médica</h1>
        </div>

        <p>Estimado/a <strong>{{ $paciente_nombre }}</strong>,</p>

        @if($status === 'CONFIRMADA')
            <div class="status-message status-confirmada-message">
                <strong>✅ ¡Excelente noticia!</strong><br>
                Su cita médica ha sido <strong>CONFIRMADA</strong> por el Dr. {{ $medico_nombre }}.
            </div>
        @elseif($status === 'CANCELADA')
            <div class="status-message status-cancelada-message">
                <strong>❌ Cita Cancelada</strong><br>
                Su cita médica ha sido <strong>CANCELADA</strong>. Puede agendar una nueva cita cuando lo desee.
            </div>
        @endif

        <div class="appointment-details">
            <div class="detail-row">
                <span class="detail-label">👨‍⚕️ Médico:</span>
                <span class="detail-value">{{ $medico_nombre }}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">📅 Fecha:</span>
                <span class="detail-value">{{ $fecha }}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">🕐 Hora:</span>
                <span class="detail-value">{{ $hora }}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">📝 Motivo:</span>
                <span class="detail-value">{{ $motivo }}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">📊 Estado:</span>
                <span class="detail-value">
                    <span class="status-badge status-{{ strtolower($status) }}">
                        {{ $status }}
                    </span>
                </span>
            </div>
        </div>

        @if($status === 'CONFIRMADA')
            <div class="status-message">
                <strong>📋 Recordatorios para su cita:</strong>
                <ul>
                    <li>Por favor llegue 15 minutos antes de su cita</li>
                    <li>Traiga su documento de identidad</li>
                    <li>Si presenta síntomas de enfermedad, informe al personal médico</li>
                </ul>
            </div>
        @elseif($status === 'CANCELADA')
            <div class="status-message">
                <strong>🔄 ¿Necesita agendar una nueva cita?</strong>
                <p>Puede agendar una nueva cita a través de nuestra aplicación móvil o contactando directamente con el consultorio.</p>
            </div>
        @endif

        <p>Si tiene alguna pregunta, no dude en contactarnos.</p>

        <div class="footer">
            <p>Este es un mensaje automático del Sistema de Citas EPS</p>
            <p>© {{ date('Y') }} Sistema EPS - Todos los derechos reservados</p>
        </div>
    </div>
</body>
</html>




