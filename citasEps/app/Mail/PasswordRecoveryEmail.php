<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordRecoveryEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $user;
    public $codigoRecuperacion;
    public $fechaExpiracion;

    /**
     * Create a new message instance.
     */
    public function __construct(User $user, string $codigoRecuperacion)
    {
        $this->user = $user;
        $this->codigoRecuperacion = $codigoRecuperacion;
        $this->fechaExpiracion = now()->addMinutes(15)->format('d/m/Y H:i');
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: '🔐 Código de Recuperación de Contraseña - SaludPlus EPS',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.password-recovery-professional',
            with: [
                'usuario_nombre' => $this->user->name,
                'codigo_recuperacion' => $this->codigoRecuperacion,
                'fecha_expiracion' => $this->fechaExpiracion,
                'sistema_nombre' => 'SaludPlus EPS'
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


