<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Medico;
use App\Models\Paciente;
use App\Services\EmailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;

class UserController extends Controller
{
    protected $emailService;

    public function __construct(EmailService $emailService)
    {
        $this->emailService = $emailService;
    }

    public function register(Request $request)
    {
        $rules = [
            'name'     => 'required|string|max:100',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role'     => 'required|in:ADMIN,MEDICO,PACIENTE',
        ];

        if ($request->role === 'MEDICO') {
            $rules['especialidad'] = 'required|string|max:255';
        }

        if ($request->role === 'PACIENTE') {
            $rules['fecha_nacimiento'] = 'required|date';
            $rules['telefono']         = 'required|string|max:20';
        }

        $validated = $request->validate($rules);

        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => bcrypt($validated['password']),
            'role'     => $validated['role'],
        ]);

        if ($user->role === 'MEDICO') {
            Medico::create([
                'user_id'      => $user->id,
                'especialidad' => $validated['especialidad'],
            ]);
        }

        if ($user->role === 'PACIENTE') {
            Paciente::create([
                'user_id'          => $user->id,
                'fecha_nacimiento' => $validated['fecha_nacimiento'],
                'telefono'         => $validated['telefono'],
            ]);
        }

        $user->load(['medico', 'paciente']);

        // 🎉 Enviar correo de bienvenida
        try {
            $this->emailService->sendWelcomeEmail($user, $user->role);
            Log::info("Correo de bienvenida enviado", [
                'user_id' => $user->id,
                'email' => $user->email,
                'role' => $user->role
            ]);
        } catch (\Exception $e) {
            Log::error("Error enviando correo de bienvenida: " . $e->getMessage());
        }

        // 🔔 Enviar notificación de bienvenida estilo WhatsApp
        try {
            $this->notificationService->notifyWelcome($user);
            Log::info("Notificación de bienvenida enviada", [
                'user_id' => $user->id,
                'role' => $user->role
            ]);
        } catch (\Exception $e) {
            Log::error("Error enviando notificación de bienvenida: " . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'message' => 'Usuario registrado correctamente',
            'user'    => $user,
            'token'   => $user->createToken('api')->plainTextToken,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'error' => 'Credenciales inválidas'
            ], 401);
        }

        $user->tokens()->delete();
        $user->load(['medico', 'paciente']); // útil para el front

        return response()->json([
            'success' => true,
            'message' => 'Login exitoso',
            'user'  => $user,
            'token' => $user->createToken('api')->plainTextToken,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();
        return response()->json(['message' => 'Sesión cerrada']);
    }

    public function me()
    {
        $user = Auth::user()->load(['medico', 'paciente']);
        return response()->json($user);
    }

    public function update(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'name'     => 'sometimes|string|max:100',
            'email'    => 'sometimes|email|unique:users,email,' . $user->id,
            'password' => 'sometimes|string|min:6',
        ]);

        if (isset($validated['password'])) {
            $validated['password'] = bcrypt($validated['password']);
        }

        $user->update($validated);

        return response()->json(['user' => $user->fresh()]);
    }

    public function destroy($id)
    {
        $user   = Auth::user();
        $target = User::findOrFail($id);

        if ($user->role !== 'ADMIN' && $user->id !== $target->id) {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        $target->delete();
        return response()->json(['message' => 'Usuario eliminado']);
    }

    public function index()
    {
        if (Auth::user()->role !== 'ADMIN') {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        return response()->json(
            User::with(['medico', 'paciente'])->orderBy('id','desc')->get()
        );
    }
}