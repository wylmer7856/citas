<?php

// Script de prueba para verificar configuración de correo
require_once 'vendor/autoload.php';

use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Config;

// Cargar configuración de Laravel
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "=== VERIFICACIÓN DE CONFIGURACIÓN DE CORREO ===\n\n";

// Mostrar configuración actual
echo "MAIL_MAILER: " . Config::get('mail.default') . "\n";
echo "MAIL_HOST: " . Config::get('mail.mailers.smtp.host') . "\n";
echo "MAIL_PORT: " . Config::get('mail.mailers.smtp.port') . "\n";
echo "MAIL_USERNAME: " . Config::get('mail.mailers.smtp.username') . "\n";
echo "MAIL_ENCRYPTION: " . Config::get('mail.mailers.smtp.encryption') . "\n";
echo "MAIL_FROM_ADDRESS: " . Config::get('mail.from.address') . "\n";
echo "MAIL_FROM_NAME: " . Config::get('mail.from.name') . "\n\n";

// Probar envío de correo
echo "=== PROBANDO ENVÍO DE CORREO ===\n";

try {
    Mail::raw('Este es un correo de prueba del Sistema de Citas EPS', function ($message) {
        $message->to('elel98606@gmail.com')
                ->subject('Prueba de Correo - Sistema de Citas EPS');
    });
    
    echo "✅ Correo enviado exitosamente!\n";
    echo "Revisa tu bandeja de entrada y la carpeta 'Enviados' en Gmail.\n";
    
} catch (Exception $e) {
    echo "❌ Error enviando correo: " . $e->getMessage() . "\n";
    echo "Verifica la configuración SMTP en el archivo .env\n";
}

echo "\n=== FIN DE PRUEBA ===\n";
