import PasswordRecoveryService from './service/passwordRecoveryService';

/**
 * 🧪 Pruebas de la funcionalidad de recuperación de contraseña
 * Este archivo contiene funciones de prueba para verificar que el servicio funciona correctamente
 */

// Función para probar la validación de email
export const testEmailValidation = () => {
  console.log('🧪 Probando validación de email...');
  
  const testEmails = [
    'test@example.com',      // ✅ Válido
    'user.name@domain.co.uk', // ✅ Válido
    'invalid-email',         // ❌ Inválido
    '@domain.com',           // ❌ Inválido
    'test@',                 // ❌ Inválido
  ];

  testEmails.forEach(email => {
    const isValid = PasswordRecoveryService.isValidEmail(email);
    console.log(`${email}: ${isValid ? '✅' : '❌'}`);
  });
};

// Función para probar la validación de código
export const testCodeValidation = () => {
  console.log('🧪 Probando validación de código...');
  
  const testCodes = [
    '123456',  // ✅ Válido
    '000000',  // ✅ Válido
    '12345',   // ❌ Inválido (5 dígitos)
    '1234567', // ❌ Inválido (7 dígitos)
    'abc123',  // ❌ Inválido (contiene letras)
    '',        // ❌ Inválido (vacío)
  ];

  testCodes.forEach(code => {
    const isValid = PasswordRecoveryService.isValidCode(code);
    console.log(`${code}: ${isValid ? '✅' : '❌'}`);
  });
};

// Función para probar la validación de contraseña
export const testPasswordValidation = () => {
  console.log('🧪 Probando validación de contraseña...');
  
  const testPasswords = [
    'Password123',     // ✅ Válido
    'MySecurePass1',    // ✅ Válido
    'password',        // ❌ Inválido (sin mayúscula ni número)
    'PASSWORD123',     // ❌ Inválido (sin minúscula)
    'Password',        // ❌ Inválido (sin número)
    'Pass1',           // ❌ Inválido (muy corto)
    '',                // ❌ Inválido (vacío)
  ];

  testPasswords.forEach(password => {
    const validation = PasswordRecoveryService.validatePassword(password);
    console.log(`${password}: ${validation.isValid ? '✅' : '❌'} - ${validation.message}`);
  });
};

// Función para probar el formateo de tiempo
export const testTimeFormatting = () => {
  console.log('🧪 Probando formateo de tiempo...');
  
  const testTimes = [
    0,      // 0:00
    30,     // 0:30
    60,     // 1:00
    90,     // 1:30
    3661,   // 61:01
    900,    // 15:00
  ];

  testTimes.forEach(seconds => {
    const formatted = PasswordRecoveryService.formatTime(seconds);
    console.log(`${seconds} segundos: ${formatted}`);
  });
};

// Función para probar el cálculo de tiempo restante
export const testTimeRemaining = () => {
  console.log('🧪 Probando cálculo de tiempo restante...');
  
  const now = new Date();
  const testDates = [
    new Date(now.getTime() + 5 * 60 * 1000),    // 5 minutos en el futuro
    new Date(now.getTime() + 15 * 60 * 1000),   // 15 minutos en el futuro
    new Date(now.getTime() - 5 * 60 * 1000),    // 5 minutos en el pasado
    new Date(now.getTime() + 2 * 60 * 60 * 1000), // 2 horas en el futuro
  ];

  testDates.forEach(date => {
    const remaining = PasswordRecoveryService.calculateTimeRemaining(date);
    console.log(`${date.toLocaleString()}: ${remaining} segundos restantes`);
  });
};

// Función principal para ejecutar todas las pruebas
export const runAllTests = () => {
  console.log('🚀 Iniciando pruebas del servicio de recuperación de contraseña...\n');
  
  testEmailValidation();
  console.log('');
  
  testCodeValidation();
  console.log('');
  
  testPasswordValidation();
  console.log('');
  
  testTimeFormatting();
  console.log('');
  
  testTimeRemaining();
  console.log('');
  
  console.log('✅ Todas las pruebas completadas');
};

// Exportar funciones individuales para uso en desarrollo
export default {
  testEmailValidation,
  testCodeValidation,
  testPasswordValidation,
  testTimeFormatting,
  testTimeRemaining,
  runAllTests,
};



