<?php

namespace App\Http\Controllers;

use App\Models\Paciente;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PacienteController extends Controller
{
    public function index()
    {
        if (Auth::user()->role !== 'ADMIN') {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        return response()->json(
            Paciente::with('user:id,name,email')->orderBy('id','desc')->get()
        );
    }

    public function store(Request $request)
    {
        if (Auth::user()->role !== 'ADMIN') {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        $validated = $request->validate([
            'user_id'          => 'required|exists:users,id|unique:pacientes,user_id',
            'fecha_nacimiento' => 'required|date',
            'telefono'         => 'required|string|max:20',
        ]);

        $paciente = Paciente::create($validated);
        return response()->json($paciente, 201);
    }

    public function show($id)
    {
        $paciente = Paciente::with('user:id,name,email')->findOrFail($id);
        $user     = Auth::user();

        if (!in_array($user->role, ['ADMIN','PACIENTE']) && $user->id !== $paciente->user_id) {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        return response()->json($paciente);
    }

    public function update(Request $request, $id)
    {
        $paciente = Paciente::findOrFail($id);
        $user     = Auth::user();

        if (!in_array($user->role, ['ADMIN','PACIENTE']) && $user->id !== $paciente->user_id) {
            return response()->json(['error' => 'No autorizado'], 403);
        }

        $validated = $request->validate([
            'fecha_nacimiento' => 'sometimes|date',
            'telefono'         => 'sometimes|string|max:20',
        ]);

        $paciente->update($validated);
        return response()->json($paciente->fresh());
    }

    public function destroy($id)
    {
        if (Auth::user()->role !== 'ADMIN') {
            return response()->json(['error' => 'No autorizado'], 403);
    }

        Paciente::findOrFail($id)->delete();
        return response()->json(['message' => 'Paciente eliminado']);
    }
}