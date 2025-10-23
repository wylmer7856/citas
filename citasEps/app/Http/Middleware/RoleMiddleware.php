<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Manejar una solicitud entrante.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): \Symfony\Component\HttpFoundation\Response  $next
     * @param  string  ...$roles  Lista de roles permitidos
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        // Si no está autenticado o su rol no está en la lista
        if (!$user || !in_array(strtoupper($user->role), $roles)) {
            return response()->json([
                'success' => false,
                'error' => 'No autorizado'
            ], 403);
        }


        return $next($request);
    }
}
