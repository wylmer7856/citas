<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\MedicoController;
use App\Http\Controllers\PacienteController;
use App\Http\Controllers\HorarioController;
use App\Http\Controllers\CitaController;
use App\Http\Controllers\NotificationController;

/*
|--------------------------------------------------------------------------
| RUTAS PÚBLICAS
|--------------------------------------------------------------------------
*/
Route::get('/test', function () {
    return response()->json([
        'success' => true,
        'message' => 'API funcionando correctamente',
        'timestamp' => now(),
        'database' => 'MySQL - citasepsll'
    ]);
});

Route::post('/register', [UserController::class, 'register']);
Route::post('/login',    [UserController::class, 'login']);

// Recuperación de contraseña (público)
Route::post('/password-recovery/send-code', [NotificationController::class, 'sendPasswordRecoveryCode']);
Route::post('/password-recovery/verify-code', [NotificationController::class, 'verifyRecoveryCode']);
Route::post('/password-recovery/update-password', [NotificationController::class, 'updatePasswordWithCode']);

/*
|--------------------------------------------------------------------------
| RUTAS PROTEGIDAS (auth:sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    /*
    |----------------------------------------------------------------------
    | COMÚN (usuario autenticado, cualquier rol)
    |----------------------------------------------------------------------
    */
    Route::post('/logout', [UserController::class, 'logout']);
    Route::get('/me',      [UserController::class, 'me']);
    Route::put('/me',      [UserController::class, 'update']);

    // Notificaciones y correos
    Route::prefix('notifications')->group(function () {
        Route::get('/settings', [NotificationController::class, 'getNotificationSettings']);
        Route::put('/settings', [NotificationController::class, 'updateNotificationSettings']);
        Route::post('/send-push', [NotificationController::class, 'sendPushNotification']);
        Route::post('/send-email', [NotificationController::class, 'sendEmail']);
        
        // Notificaciones específicas de citas
        Route::post('/cita-created', [NotificationController::class, 'notifyCitaCreated']);
        Route::post('/cita-accepted', [NotificationController::class, 'notifyCitaAccepted']);
        Route::post('/cita-rejected', [NotificationController::class, 'notifyCitaRejected']);
        Route::post('/cita-modified', [NotificationController::class, 'notifyCitaModified']);
        Route::post('/cita-cancelled', [NotificationController::class, 'notifyCitaCancelled']);
    });

    /*
    |----------------------------------------------------------------------
    | ADMIN
    |----------------------------------------------------------------------
    */
    Route::middleware('role:ADMIN')->group(function () {
        // Usuarios
        Route::get('/usuarios',        [UserController::class, 'index']);
        Route::delete('/usuarios/{id}',[UserController::class, 'destroy']);

        // Médicos (catálogo completo + gestión)
        Route::get('/medicos',         [MedicoController::class, 'index']);
        Route::delete('/medicos/{id}', [MedicoController::class, 'destroy']);

        // Pacientes (catálogo + gestión)
        Route::get('/pacientes',         [PacienteController::class, 'index']);
        Route::delete('/pacientes/{id}', [PacienteController::class, 'destroy']);

        // Citas (administración)
        Route::get('/Acitas',          [CitaController::class, 'index']);
        Route::delete('/Acitas/{id}',  [CitaController::class, 'destroy']);
    });

    /*
    |----------------------------------------------------------------------
    | MÉDICO
    |----------------------------------------------------------------------
    */
    Route::middleware('role:MEDICO')->group(function () {
        // Perfil propio de médico
        Route::get('/medicos/{id}',    [MedicoController::class, 'show']);
        Route::put('/medicos/{id}',    [MedicoController::class, 'update']);

        // Horarios (propios o todos si admin, ya controlado en controller)
        Route::get('/horarios',        [HorarioController::class, 'index']);
        Route::post('/horarios',       [HorarioController::class, 'store']);
        Route::delete('/horarios/{id}',[HorarioController::class, 'destroy']);

        // Citas del médico
        Route::get('/Mcitas',          [CitaController::class, 'index']);
        Route::put('/Mcitas/{id}',     [CitaController::class, 'update']); // confirmar PENDIENTE → CONFIRMADA
    });

    /*
    |----------------------------------------------------------------------
    | PACIENTE
    |----------------------------------------------------------------------
    */
    Route::middleware('role:PACIENTE')->group(function () {
        // Perfil de paciente
        Route::get('/Ppacientes/{id}', [PacienteController::class, 'show']);
        Route::put('/Ppacientes/{id}', [PacienteController::class, 'update']);

        // Médicos visibles para agendar (selector)
        Route::get('/medicos-disponibles', [MedicoController::class, 'disponibles']);
        Route::get('/medicos/{id}/horarios-disponibles', [HorarioController::class, 'horariosDisponibles']);

        // Citas del paciente
        Route::get('/Pcitas',          [CitaController::class, 'index']);
        Route::post('/Pcitas',         [CitaController::class, 'store']);   // { medico_id, fecha_hora, motivo? }
        Route::put('/Pcitas/{id}',     [CitaController::class, 'update']);  // cancelar si está PENDIENTE
        Route::post('/Pcitas/{id}/cancelar', [CitaController::class, 'cancelarCita']); // cancelar cita por paciente
        Route::delete('/Pcitas/{id}',  [CitaController::class, 'destroy']);
    });
});