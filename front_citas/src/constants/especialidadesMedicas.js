/**
 * 🏥 ESPECIALIDADES MÉDICAS PREDEFINIDAS
 * Lista completa de especialidades médicas para el sistema de citas
 */

export const ESPECIALIDADES_MEDICAS = [
  // Especialidades Básicas
  { id: 'medicina_general', nombre: 'Medicina General', icono: '🩺' },
  { id: 'pediatria', nombre: 'Pediatría', icono: '👶' },
  { id: 'ginecologia', nombre: 'Ginecología', icono: '👩' },
  { id: 'obstetricia', nombre: 'Obstetricia', icono: '🤱' },
  
  // Especialidades Quirúrgicas
  { id: 'cirugia_general', nombre: 'Cirugía General', icono: '⚕️' },
  { id: 'cirugia_plastica', nombre: 'Cirugía Plástica', icono: '✨' },
  { id: 'cirugia_cardiovascular', nombre: 'Cirugía Cardiovascular', icono: '❤️' },
  { id: 'neurocirugia', nombre: 'Neurocirugía', icono: '🧠' },
  { id: 'ortopedia', nombre: 'Ortopedia', icono: '🦴' },
  { id: 'urologia', nombre: 'Urología', icono: '🔬' },
  
  // Especialidades Médicas
  { id: 'cardiologia', nombre: 'Cardiología', icono: '💓' },
  { id: 'neurologia', nombre: 'Neurología', icono: '🧠' },
  { id: 'psiquiatria', nombre: 'Psiquiatría', icono: '🧘' },
  { id: 'dermatologia', nombre: 'Dermatología', icono: '🌟' },
  { id: 'oftalmologia', nombre: 'Oftalmología', icono: '👁️' },
  { id: 'otorrinolaringologia', nombre: 'Otorrinolaringología', icono: '👂' },
  { id: 'endocrinologia', nombre: 'Endocrinología', icono: '🦋' },
  { id: 'gastroenterologia', nombre: 'Gastroenterología', icono: '🫀' },
  { id: 'nefrologia', nombre: 'Nefrología', icono: '🫘' },
  { id: 'neumologia', nombre: 'Neumología', icono: '🫁' },
  { id: 'reumatologia', nombre: 'Reumatología', icono: '🦴' },
  { id: 'hematologia', nombre: 'Hematología', icono: '🩸' },
  { id: 'oncologia', nombre: 'Oncología', icono: '🎗️' },
  
  // Especialidades de Emergencia
  { id: 'medicina_emergencia', nombre: 'Medicina de Emergencia', icono: '🚨' },
  { id: 'anestesiologia', nombre: 'Anestesiología', icono: '😴' },
  
  // Especialidades de Diagnóstico
  { id: 'radiologia', nombre: 'Radiología', icono: '📷' },
  { id: 'medicina_nuclear', nombre: 'Medicina Nuclear', icono: '⚛️' },
  { id: 'patologia', nombre: 'Patología', icono: '🔬' },
  { id: 'medicina_laboratorio', nombre: 'Medicina de Laboratorio', icono: '🧪' },
  
  // Especialidades de Rehabilitación
  { id: 'medicina_fisica', nombre: 'Medicina Física y Rehabilitación', icono: '🏃' },
  { id: 'terapia_ocupacional', nombre: 'Terapia Ocupacional', icono: '🤲' },
  { id: 'fonoaudiologia', nombre: 'Fonoaudiología', icono: '🗣️' },
  
  // Especialidades de Salud Mental
  { id: 'psicologia_clinica', nombre: 'Psicología Clínica', icono: '🧠' },
  { id: 'psicologia_educativa', nombre: 'Psicología Educativa', icono: '📚' },
  
  // Especialidades de Nutrición
  { id: 'nutricion_clinica', nombre: 'Nutrición Clínica', icono: '🥗' },
  { id: 'nutricion_deportiva', nombre: 'Nutrición Deportiva', icono: '🏃‍♂️' },
  
  // Especialidades de Deporte
  { id: 'medicina_deportiva', nombre: 'Medicina Deportiva', icono: '⚽' },
  
  // Especialidades de Geriatría
  { id: 'geriatria', nombre: 'Geriatría', icono: '👴' },
  
  // Especialidades de Medicina Preventiva
  { id: 'medicina_preventiva', nombre: 'Medicina Preventiva', icono: '🛡️' },
  { id: 'salud_publica', nombre: 'Salud Pública', icono: '🏥' },
  
  // Especialidades de Medicina Interna
  { id: 'medicina_interna', nombre: 'Medicina Interna', icono: '🩺' },
  
  // Especialidades de Medicina Familiar
  { id: 'medicina_familiar', nombre: 'Medicina Familiar', icono: '👨‍👩‍👧‍👦' },
  
  // Especialidades de Medicina del Trabajo
  { id: 'medicina_trabajo', nombre: 'Medicina del Trabajo', icono: '👷' },
  
  // Especialidades de Medicina Legal
  { id: 'medicina_legal', nombre: 'Medicina Legal', icono: '⚖️' },
  
  // Especialidades de Medicina Estética
  { id: 'medicina_estetica', nombre: 'Medicina Estética', icono: '💄' },
  
  // Especialidades de Medicina Alternativa
  { id: 'acupuntura', nombre: 'Acupuntura', icono: '🪡' },
  { id: 'homeopatia', nombre: 'Homeopatía', icono: '🌿' },
  { id: 'medicina_china', nombre: 'Medicina China Tradicional', icono: '🐉' },
];

/**
 * 🔍 Obtener especialidad por ID
 */
export const getEspecialidadById = (id) => {
  return ESPECIALIDADES_MEDICAS.find(esp => esp.id === id);
};

/**
 * 🔍 Obtener especialidad por nombre
 */
export const getEspecialidadByNombre = (nombre) => {
  return ESPECIALIDADES_MEDICAS.find(esp => esp.nombre === nombre);
};

/**
 * 📋 Obtener todas las especialidades
 */
export const getAllEspecialidades = () => {
  return ESPECIALIDADES_MEDICAS;
};

/**
 * 🔍 Buscar especialidades por término
 */
export const buscarEspecialidades = (termino) => {
  const terminoLower = termino.toLowerCase();
  return ESPECIALIDADES_MEDICAS.filter(esp => 
    esp.nombre.toLowerCase().includes(terminoLower) ||
    esp.id.toLowerCase().includes(terminoLower)
  );
};

/**
 * 📊 Obtener especialidades más comunes
 */
export const getEspecialidadesComunes = () => {
  return [
    'medicina_general',
    'pediatria',
    'ginecologia',
    'cardiologia',
    'dermatologia',
    'oftalmologia',
    'psiquiatria',
    'ortopedia',
    'neurologia',
    'gastroenterologia'
  ].map(id => getEspecialidadById(id)).filter(Boolean);
};

export default ESPECIALIDADES_MEDICAS;


