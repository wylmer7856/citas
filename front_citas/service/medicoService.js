import { ApiService } from './ApiService';

// Servicios específicos para médicos
export const MedicoService = {
  // Obtener todos los médicos (para admin)
  getMedicos: async () => {
    return await ApiService.get('/medicos');
  },

  // Eliminar médico (solo admin)
  deleteMedico: async (id) => {
    return await ApiService.delete(`/medicos/${id}`);
  },

  // Obtener médico por ID
  getMedicoById: async (id) => {
    return await ApiService.get(`/medicos/${id}`);
  },

  // Actualizar médico
  updateMedico: async (id, data) => {
    console.log('MedicoService: Actualizando médico con ID:', id, 'Data:', data);
    try {
      // Intentar con el endpoint específico del médico
      const response = await ApiService.put(`/medicos/${id}`, data);
      console.log('MedicoService: Médico actualizado exitosamente:', response);
      return response;
    } catch (error) {
      console.error('MedicoService: Error actualizando médico:', error);
      // Si falla, intentar con el endpoint del usuario autenticado
      try {
        const response = await ApiService.put('/me', data);
        console.log('MedicoService: Perfil actualizado via /me:', response);
        return response;
      } catch (secondError) {
        console.error('MedicoService: Error en segundo intento:', secondError);
        throw secondError;
      }
    }
  },

  // Obtener horarios del médico autenticado
  getHorariosMedico: async () => {
    return await ApiService.get('/horarios');
  },

  // Crear horario para médico autenticado
  createHorario: async (data) => {
    return await ApiService.post('/horarios', data);
  },

  // Eliminar horario del médico autenticado
  deleteHorario: async (id) => {
    return await ApiService.delete(`/horarios/${id}`);
  },

  // Obtener citas del médico autenticado con datos completos
  getCitasMedico: async () => {
    console.log('MedicoService: Obteniendo citas del médico...');
    try {
      const response = await ApiService.get('/Mcitas');
      console.log('MedicoService: Respuesta recibida:', response);
      
      // Procesar citas para incluir datos completos
      let citas = [];
      if (Array.isArray(response)) {
        citas = response;
      } else if (response && Array.isArray(response.data)) {
        citas = response.data;
      } else if (response && Array.isArray(response.citas)) {
        citas = response.citas;
      }
      
      // Enriquecer cada cita con datos completos
      const citasCompletas = citas.map(cita => {
        const citaCompleta = {
          ...cita,
          // Información básica de la cita
          id: cita.id || 'N/A',
          fecha: cita.fecha || cita.fecha_hora?.split('T')[0] || 'N/A',
          hora: cita.hora || cita.fecha_hora?.split('T')[1]?.slice(0, 5) || 'N/A',
          fecha_hora: cita.fecha_hora || `${cita.fecha || ''}T${cita.hora || ''}:00`,
          motivo: cita.motivo || 'Sin motivo especificado',
          estado: cita.estado || 'N/A',
          created_at: cita.created_at || 'N/A',
          updated_at: cita.updated_at || 'N/A',
          
          // Información del paciente
          paciente_nombre: cita.paciente?.user?.name || cita.paciente?.name || 'Paciente no encontrado',
          paciente_email: cita.paciente?.user?.email || cita.paciente?.email || 'N/A',
          paciente_telefono: cita.paciente?.telefono || 'N/A',
          paciente_fecha_nacimiento: cita.paciente?.fecha_nacimiento || 'N/A',
          paciente_id: cita.paciente?.id || 'N/A',
          
          // Información del médico
          medico_nombre: cita.medico?.user?.name || cita.medico?.name || 'Médico no encontrado',
          medico_email: cita.medico?.user?.email || cita.medico?.email || 'N/A',
          medico_especialidad: cita.medico?.especialidad || 'N/A',
          medico_id: cita.medico?.id || 'N/A',
          
          // Datos adicionales para mostrar
          fecha_cita_formateada: cita.fecha ? new Date(cita.fecha).toLocaleDateString('es-ES') : 'N/A',
          hora_cita_formateada: cita.hora || 'N/A',
          fecha_creacion: cita.created_at ? new Date(cita.created_at).toLocaleDateString('es-ES') : 'N/A',
          fecha_actualizacion: cita.updated_at ? new Date(cita.updated_at).toLocaleDateString('es-ES') : 'N/A',
          
          // Información de contacto completa
          contacto_paciente: `${cita.paciente?.telefono || 'N/A'} - ${cita.paciente?.user?.email || 'N/A'}`,
          contacto_medico: `${cita.medico?.user?.email || 'N/A'}`,
          
          // Estado visual
          estado_color: cita.estado === 'PENDIENTE' ? 'warning' : 
                        cita.estado === 'CONFIRMADA' ? 'primary' : 
                        cita.estado === 'COMPLETADA' ? 'success' : 
                        cita.estado === 'CANCELADA' ? 'error' : 'secondary',
        };
        
        console.log(`Cita ${cita.id} procesada:`, citaCompleta);
        return citaCompleta;
      });
      
      console.log('MedicoService: Citas completas procesadas:', citasCompletas);
      return citasCompletas;
    } catch (error) {
      console.error('MedicoService: Error obteniendo citas:', error);
      throw error;
    }
  },

  // Obtener médicos disponibles (para pacientes)
  getMedicosDisponibles: async () => {
    return await ApiService.get('/medicos-disponibles');
  },

  // Obtener horarios disponibles de un médico específico (para pacientes)
  getHorariosDisponibles: async (medicoId, params = {}) => {
    const queryParams = new URLSearchParams();
    if (params.fecha) {
      queryParams.append('fecha', params.fecha);
    }
    
    const url = `/medicos/${medicoId}/horarios-disponibles${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
    console.log('MedicoService: Obteniendo horarios disponibles:', url);
    
    try {
      const response = await ApiService.get(url);
      console.log('MedicoService: Horarios obtenidos:', response);
      return response;
    } catch (error) {
      console.error('MedicoService: Error obteniendo horarios:', error);
      throw error;
    }
  },

  // Confirmar cita del médico (PENDIENTE → CONFIRMADA)
  confirmarCita: async (id) => {
    console.log('MedicoService: Confirmando cita con ID:', id);
    try {
      const response = await ApiService.put(`/Mcitas/${id}`, { estado: "CONFIRMADA" });
      console.log('MedicoService: Cita confirmada exitosamente:', response);
      return response;
    } catch (error) {
      console.error('MedicoService: Error confirmando cita:', error);
      throw error;
    }
  },

  // Cancelar cita del médico (PENDIENTE → CANCELADA)
  cancelarCita: async (id) => {
    console.log('MedicoService: Cancelando cita con ID:', id);
    try {
      const response = await ApiService.put(`/Mcitas/${id}`, { estado: "CANCELADA" });
      console.log('MedicoService: Cita cancelada exitosamente:', response);
      return response;
    } catch (error) {
      console.error('MedicoService: Error cancelando cita:', error);
      throw error;
    }
  }
};
