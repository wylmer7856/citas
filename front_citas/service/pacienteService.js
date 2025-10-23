import { ApiService } from './ApiService';

/**
 * Servicios específicos para pacientes
 */
export const PacienteService = {
  /**
   * Obtener todos los pacientes (solo para ADMIN)
   * @returns {Promise<Array>} - Lista de pacientes con información de usuario
   */
  getPacientes: async () => {
    return await ApiService.get('/pacientes');
  },

  /**
   * Crear nuevo paciente (solo para ADMIN)
   * @param {Object} data - Datos del paciente
   * @returns {Promise<Object>} - Paciente creado
   */
  createPaciente: async (data) => {
    return await ApiService.post('/pacientes', data);
  },

  /**
   * Eliminar paciente (solo para ADMIN)
   * @param {number} id - ID del paciente
   * @returns {Promise<Object>} - Mensaje de confirmación
   */
  deletePaciente: async (id) => {
    return await ApiService.delete(`/pacientes/${id}`);
  },

  /**
   * Obtener paciente por ID
   * @param {number} id - ID del paciente
   * @returns {Promise<Object>} - Datos del paciente con información de usuario
   */
  getPacienteById: async (id) => {
    return await ApiService.get(`/Ppacientes/${id}`);
  },

  /**
   * Actualizar paciente por ID
   * @param {number} id - ID del paciente
   * @param {Object} data - Datos a actualizar
   * @returns {Promise<Object>} - Paciente actualizado
   */
  updatePaciente: async (id, data) => {
    return await ApiService.put(`/Ppacientes/${id}`, data);
  },

  /**
   * Obtener perfil del paciente autenticado
   * @returns {Promise<Object>} - Datos del paciente
   */
  getPerfil: async () => {
    return await ApiService.get('/me');
  },

  /**
   * Obtener citas del paciente autenticado
   * @returns {Promise<Array>} - Lista de citas
   */
  getCitas: async () => {
    return await ApiService.get('/Pcitas');
  },

  /**
   * Crear nueva cita
   * @param {Object} data - Datos de la cita { medico_id, fecha_hora, motivo? }
   * @returns {Promise<Object>} - Cita creada
   */
  createCita: async (data) => {
    return await ApiService.post('/Pcitas', data);
  },

  /**
   * Actualizar cita (cancelar si está PENDIENTE)
   * @param {number} id - ID de la cita
   * @param {Object} data - Datos a actualizar
   * @returns {Promise<Object>} - Cita actualizada
   */
  updateCita: async (id, data) => {
    return await ApiService.put(`/Pcitas/${id}`, data);
  },

  /**
   * Eliminar cita
   * @param {number} id - ID de la cita
   * @returns {Promise<Object>} - Respuesta del servidor
   */
  deleteCita: async (id) => {
    return await ApiService.delete(`/Pcitas/${id}`);
  },

  /**
   * Cancelar cita
   * @param {number} id - ID de la cita
   * @returns {Promise<Object>} - Cita cancelada
   */
  cancelarCita: async (id) => {
    return await ApiService.put(`/Pcitas/${id}`, { estado: 'CANCELADA' });
  },
  
  /**
   * Obtener médicos disponibles
   * @returns {Promise<Array>} - Lista de médicos disponibles
   */
  getMedicosDisponibles: async () => {
    return await ApiService.get('/medicos-disponibles');
  },

  /**
   * Obtener horarios disponibles de un médico específico
   * @param {number} medicoId - ID del médico
   * @param {string} fecha - Fecha en formato YYYY-MM-DD
   * @returns {Promise<Array>} - Lista de horarios disponibles
   */
  getHorariosDisponibles: async (medicoId, fecha) => {
    return await ApiService.get(`/medicos/${medicoId}/horarios-disponibles`);
  }
};
