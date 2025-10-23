<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Mail;

Route::get('/', function () {
    return view('welcome');
});

// Ruta de prueba para correo
Route::get('/test-email', function () {
    try {
        Mail::raw('Este es un correo de prueba del Sistema de Citas EPS', function ($message) {
            $message->to('elel98606@gmail.com')
                    ->subject('Prueba de Correo - Sistema de Citas EPS');
        });
        
        return response()->json([
            'success' => true,
            'message' => 'Correo enviado exitosamente! Revisa tu bandeja de entrada.'
        ]);
        
    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Error enviando correo: ' . $e->getMessage()
        ]);
    }
});
