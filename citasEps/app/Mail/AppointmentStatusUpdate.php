<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AppointmentStatusUpdate extends Mailable
{
    use Queueable, SerializesModels;

    public $status;
    public $details;

    /**
     * Create a new message instance.
     */
    public function __construct(string $status, array $details)
    {
        $this->status = $status;
        $this->details = $details;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $subject = match($this->status) {
            'CONFIRMADA' => 'Cita Confirmada - Sistema EPS',
            'CANCELADA' => 'Cita Cancelada - Sistema EPS',
            default => 'Actualización de Cita - Sistema EPS'
        };

        return new Envelope(
            subject: $subject,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.appointment-status-update',
            with: [
                'status' => $this->status,
                'medico_nombre' => $this->details['medico_nombre'] ?? 'Dr. Médico',
                'paciente_nombre' => $this->details['paciente_nombre'] ?? 'Paciente',
                'fecha' => $this->details['fecha'] ?? 'No especificada',
                'hora' => $this->details['hora'] ?? 'No especificada',
                'motivo' => $this->details['motivo'] ?? 'Consulta general'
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




