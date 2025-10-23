import { ApiService } from './ApiService';

// Servicios específicos para usuarios (solo para ADMIN)
export const UsuariosService = {
  // Obtener todos los usuarios con datos completos (solo para ADMIN)
  getUsuarios: async () => {
    console.log('UsuariosService: Obteniendo usuarios con datos completos...');
    try {
      const response = await ApiService.get('/usuarios');
      console.log('UsuariosService: Respuesta completa:', response);
      
      // Procesar usuarios para incluir datos completos
      let usuarios = [];
      if (Array.isArray(response)) {
        usuarios = response;
      } else if (response && Array.isArray(response.data)) {
        usuarios = response.data;
      } else if (response && Array.isArray(response.usuarios)) {
        usuarios = response.usuarios;
      }
      
      // Enriquecer cada usuario con datos completos
      const usuariosCompletos = usuarios.map(usuario => {
        const usuarioCompleto = {
          ...usuario,
          // Información básica del usuario
          id: usuario.id || 'N/A',
          name: usuario.name || 'Sin nombre',
          email: usuario.email || 'Sin email',
          role: usuario.role || 'Sin rol',
          created_at: usuario.created_at || 'N/A',
          updated_at: usuario.updated_at || 'N/A',
          
          // Información específica según el rol
          especialidad: usuario.especialidad || (usuario.medico?.especialidad) || 'N/A',
          telefono: usuario.telefono || (usuario.paciente?.telefono) || 'N/A',
          fecha_nacimiento: usuario.fecha_nacimiento || (usuario.paciente?.fecha_nacimiento) || 'N/A',
          
          // Información de relaciones
          medico_id: usuario.medico?.id || 'N/A',
          paciente_id: usuario.paciente?.id || 'N/A',
          
          // Datos adicionales para mostrar
          fecha_registro: usuario.created_at ? new Date(usuario.created_at).toLocaleDateString('es-ES') : 'N/A',
          estado_cuenta: usuario.email_verified_at ? 'Verificada' : 'Pendiente',
          ultima_actividad: usuario.updated_at ? new Date(usuario.updated_at).toLocaleDateString('es-ES') : 'N/A',
        };
        
        console.log(`Usuario ${usuario.id} procesado:`, usuarioCompleto);
        return usuarioCompleto;
      });
      
      console.log('UsuariosService: Usuarios completos procesados:', usuariosCompletos);
      return usuariosCompletos;
    } catch (error) {
      console.error('UsuariosService: Error obteniendo usuarios:', error);
      throw error;
    }
  },

  // Eliminar usuario (solo para ADMIN)
  deleteUsuario: async (id) => {
    console.log('UsuariosService: Eliminando usuario con ID:', id);
    try {
      const response = await ApiService.delete(`/usuarios/${id}`);
      console.log('UsuariosService: Usuario eliminado exitosamente:', response);
      return response;
    } catch (error) {
      console.error('UsuariosService: Error eliminando usuario:', error);
      throw error;
    }
  },

  // Obtener perfil del usuario autenticado
  getPerfil: async () => {
    return await ApiService.get('/me');
  },

  // Actualizar perfil del usuario autenticado
  updatePerfil: async (data) => {
    return await ApiService.put('/me', data);
  }
};









