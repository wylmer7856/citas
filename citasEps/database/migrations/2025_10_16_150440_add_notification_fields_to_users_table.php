<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Campos para notificaciones push
            $table->string('device_token')->nullable();
            
            // Configuración de notificaciones del usuario
            $table->json('notification_settings')->nullable();
            
            // Campos para recuperación de contraseña
            $table->string('password_recovery_code', 6)->nullable();
            $table->timestamp('password_recovery_expires_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'device_token',
                'notification_settings',
                'password_recovery_code',
                'password_recovery_expires_at'
            ]);
        });
    }
};