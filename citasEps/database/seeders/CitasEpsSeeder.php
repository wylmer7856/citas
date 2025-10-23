<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Medico;
use App\Models\Paciente;
use App\Models\Horario;
use App\Models\Cita;
use Illuminate\Support\Facades\Hash;

class CitasEpsSeeder extends Seeder
{
    public function run(): void
    {
        // Crear usuario ADMIN
        $admin = User::create([
            'name' => 'Administrador Sistema',
            'email' => 'admin@citaseps.com',
            'password' => Hash::make('password123'),
            'role' => 'ADMIN',
        ]);

        // Crear médicos
        $medico1 = User::create([
            'name' => 'Dr. Juan Pérez',
            'email' => 'juan.perez@citaseps.com',
            'password' => Hash::make('password123'),
            'role' => 'MEDICO',
        ]);

        $medico1Profile = Medico::create([
            'user_id' => $medico1->id,
            'especialidad' => 'Medicina General',
        ]);

        $medico2 = User::create([
            'name' => 'Dra. María García',
            'email' => 'maria.garcia@citaseps.com',
            'password' => Hash::make('password123'),
            'role' => 'MEDICO',
        ]);

        $medico2Profile = Medico::create([
            'user_id' => $medico2->id,
            'especialidad' => 'Cardiología',
        ]);

        $medico3 = User::create([
            'name' => 'Dr. Carlos López',
            'email' => 'carlos.lopez@citaseps.com',
            'password' => Hash::make('password123'),
            'role' => 'MEDICO',
        ]);

        $medico3Profile = Medico::create([
            'user_id' => $medico3->id,
            'especialidad' => 'Pediatría',
        ]);

        // Crear pacientes
        $paciente1 = User::create([
            'name' => 'Ana Rodríguez',
            'email' => 'ana.rodriguez@citaseps.com',
            'password' => Hash::make('password123'),
            'role' => 'PACIENTE',
        ]);

        $paciente1Profile = Paciente::create([
            'user_id' => $paciente1->id,
            'fecha_nacimiento' => '1985-03-15',
            'telefono' => '3001234567',
        ]);

        $paciente2 = User::create([
            'name' => 'Luis Martínez',
            'email' => 'luis.martinez@citaseps.com',
            'password' => Hash::make('password123'),
            'role' => 'PACIENTE',
        ]);

        $paciente2Profile = Paciente::create([
            'user_id' => $paciente2->id,
            'fecha_nacimiento' => '1990-07-22',
            'telefono' => '3007654321',
        ]);

        $paciente3 = User::create([
            'name' => 'Sofia Herrera',
            'email' => 'sofia.herrera@citaseps.com',
            'password' => Hash::make('password123'),
            'role' => 'PACIENTE',
        ]);

        $paciente3Profile = Paciente::create([
            'user_id' => $paciente3->id,
            'fecha_nacimiento' => '1992-11-08',
            'telefono' => '3009876543',
        ]);

        // Crear horarios para los médicos
        $diasSemana = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO'];
        
        // Horarios para Dr. Juan Pérez (Medicina General)
        foreach ($diasSemana as $dia) {
            Horario::create([
                'medico_id' => $medico1Profile->id,
                'dia_semana' => $dia,
                'hora_inicio' => '08:00',
                'hora_fin' => '12:00',
            ]);
            
            Horario::create([
                'medico_id' => $medico1Profile->id,
                'dia_semana' => $dia,
                'hora_inicio' => '14:00',
                'hora_fin' => '18:00',
            ]);
        }

        // Horarios para Dra. María García (Cardiología)
        foreach (['LUNES', 'MIERCOLES', 'VIERNES'] as $dia) {
            Horario::create([
                'medico_id' => $medico2Profile->id,
                'dia_semana' => $dia,
                'hora_inicio' => '09:00',
                'hora_fin' => '13:00',
            ]);
            
            Horario::create([
                'medico_id' => $medico2Profile->id,
                'dia_semana' => $dia,
                'hora_inicio' => '15:00',
                'hora_fin' => '17:00',
            ]);
        }

        // Horarios para Dr. Carlos López (Pediatría)
        foreach (['MARTES', 'JUEVES', 'SABADO'] as $dia) {
            Horario::create([
                'medico_id' => $medico3Profile->id,
                'dia_semana' => $dia,
                'hora_inicio' => '08:30',
                'hora_fin' => '12:30',
            ]);
            
            Horario::create([
                'medico_id' => $medico3Profile->id,
                'dia_semana' => $dia,
                'hora_inicio' => '14:30',
                'hora_fin' => '16:30',
            ]);
        }

        // Crear algunas citas de ejemplo
        $fechaFutura1 = now()->addDays(2)->setTime(9, 0);
        $fechaFutura2 = now()->addDays(3)->setTime(10, 30);
        $fechaFutura3 = now()->addDays(5)->setTime(14, 0);

        Cita::create([
            'medico_id' => $medico1Profile->id,
            'paciente_id' => $paciente1Profile->id,
            'fecha_hora' => $fechaFutura1,
            'estado' => 'PENDIENTE',
            'motivo' => 'Consulta general de rutina',
        ]);

        Cita::create([
            'medico_id' => $medico2Profile->id,
            'paciente_id' => $paciente2Profile->id,
            'fecha_hora' => $fechaFutura2,
            'estado' => 'CONFIRMADA',
            'motivo' => 'Revisión cardiológica',
        ]);

        Cita::create([
            'medico_id' => $medico3Profile->id,
            'paciente_id' => $paciente3Profile->id,
            'fecha_hora' => $fechaFutura3,
            'estado' => 'PENDIENTE',
            'motivo' => 'Control pediátrico',
        ]);

        $this->command->info('Datos de prueba creados exitosamente:');
        $this->command->info('- 1 Administrador');
        $this->command->info('- 3 Médicos con horarios');
        $this->command->info('- 3 Pacientes');
        $this->command->info('- 3 Citas de ejemplo');
        $this->command->info('');
        $this->command->info('Credenciales de acceso:');
        $this->command->info('Admin: admin@citaseps.com / password123');
        $this->command->info('Médico: juan.perez@citaseps.com / password123');
        $this->command->info('Paciente: ana.rodriguez@citaseps.com / password123');
    }
}
