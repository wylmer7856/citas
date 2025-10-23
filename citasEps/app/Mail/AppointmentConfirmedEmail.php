<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AppointmentConfirmedEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $paciente_nombre;
    public $medico_nombre;
    public $fecha;
    public $hora;
    public $motivo;
    public $estado;

    /**
     * Create a new message instance.
     */
    public function __construct(array $details)
    {
        $this->paciente_nombre = $details['paciente_nombre'] ?? 'Paciente';
        $this->medico_nombre = $details['medico_nombre'] ?? 'Dr. Médico';
        $this->fecha = $details['fecha'] ?? 'No especificada';
        $this->hora = $details['hora'] ?? 'No especificada';
        $this->motivo = $details['motivo'] ?? 'Consulta general';
        $this->estado = 'CONFIRMADA';
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '✅ Cita Médica Confirmada - SaludPlus EPS',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.appointment-confirmed-professional',
            with: [
                'paciente_nombre' => $this->paciente_nombre,
                'medico_nombre' => $this->medico_nombre,
                'fecha' => $this->fecha,
                'hora' => $this->hora,
                'motivo' => $this->motivo,
                'estado' => $this->estado
            ]
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}


