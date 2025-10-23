import { ApiService } from './ApiService';

// Servicios específicos para citas
export const CitasService = {
  // Cancelar cita (solo pacientes)
  cancelarCita: async (citaId) => {
    console.log('CitasService: Cancelando cita:', citaId);
    try {
      const response = await ApiService.post(`/Pcitas/${citaId}/cancelar`);
      console.log('CitasService: Cita cancelada exitosamente:', response);
      return response;
    } catch (error) {
      console.error('CitasService: Error cancelando cita:', error);
      throw error;
    }
  },

  // Obtener todas las citas con datos completos (solo para ADMIN)
  getAllCitas: async () => {
    console.log('CitasService: Obteniendo todas las citas con datos completos...');
    try {
      const response = await ApiService.get('/Acitas');
      console.log('CitasService: Respuesta completa:', response);
      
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
          fecha: cita.fecha || 'N/A',
          hora: cita.hora || 'N/A',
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
      
      console.log('CitasService: Citas completas procesadas:', citasCompletas);
      return citasCompletas;
    } catch (error) {
      console.error('CitasService: Error obteniendo citas:', error);
      throw error;
    }
  },

  // Eliminar cita (solo para ADMIN)
  deleteCita: async (id) => {
    return await ApiService.delete(`/Acitas/${id}`);
  },

  // Obtener citas del médico autenticado
  getCitasMedico: async () => {
    return await ApiService.get('/Mcitas');
  },

  // Confirmar cita del médico (PENDIENTE → CONFIRMADA)
  confirmarCitaMedico: async (id) => {
    return await ApiService.put(`/Mcitas/${id}`, { estado: "CONFIRMADA" });
  },

  // Obtener citas del paciente autenticado
  getCitasPaciente: async () => {
    return await ApiService.get('/Pcitas');
  },

  // Crear nueva cita del paciente
  createCitaPaciente: async (data) => {
    return await ApiService.post('/Pcitas', data);
  },

  // Actualizar cita del paciente
  updateCitaPaciente: async (id, data) => {
    return await ApiService.put(`/Pcitas/${id}`, data);
  },

  // Eliminar cita del paciente
  deleteCitaPaciente: async (id) => {
    return await ApiService.delete(`/Pcitas/${id}`);
  },

  // Cancelar cita del paciente
  cancelarCitaPaciente: async (id) => {
    return await ApiService.put(`/Pcitas/${id}`, { estado: 'CANCELADA' });
  }
};
