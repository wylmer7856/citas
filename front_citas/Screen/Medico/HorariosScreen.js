import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { MedicoService } from "../../service/medicoService";
import { useNotifications } from "../../src/context/NotificationContext";
import { colors } from "../../src/theme/colors";
import NotificationService from "../../src/services/NotificationService";

export default function HorariosScreen({ navigation }) {
  const [horarios, setHorarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [nuevoHorario, setNuevoHorario] = useState({
    dia_semana: "LUNES",
    hora_inicio: "",
    hora_fin: "",
  });
  const { showSuccess, showError } = useNotifications();

  const diasSemana = [
    { key: "LUNES", label: "Lunes" },
    { key: "MARTES", label: "Martes" },
    { key: "MIERCOLES", label: "Miércoles" },
    { key: "JUEVES", label: "Jueves" },
    { key: "VIERNES", label: "Viernes" },
    { key: "SABADO", label: "Sábado" },
    { key: "DOMINGO", label: "Domingo" },
  ];

  const horasDisponibles = [
    "06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30",
    "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
    "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30",
    "22:00", "22:30", "23:00", "23:30"
  ];

  useEffect(() => {
    fetchHorarios();
  }, []);

  const fetchHorarios = async () => {
    try {
      setLoading(true);
      const res = await MedicoService.getHorariosMedico();
      setHorarios(res || []);
    } catch (e) {
      console.error(e);
      showError('Error', 'No se pudieron cargar los horarios');
    } finally {
      setLoading(false);
    }
  };

  const validar = () => {
    const { dia_semana, hora_inicio, hora_fin } = nuevoHorario;
    const validDia = diasSemana.some(dia => dia.key === dia_semana);
    
    if (!validDia) return "Día inválido";
    if (!hora_inicio) return "Selecciona una hora de inicio";
    if (!hora_fin) return "Selecciona una hora de fin";
    if (hora_inicio >= hora_fin)
      return "La hora de inicio debe ser menor a la de fin";
    return null;
  };

  const agregarHorario = async () => {
    const err = validar();
    if (err) {
      showError('Validación', err);
      return;
    }
    try {
      setSaving(true);
      await MedicoService.createHorario(nuevoHorario);
      
      // Enviar notificación de horario agregado
      try {
        await NotificationService.notifyAdmin(
          'Horario Agregado',
          `Se ha agregado un nuevo horario para ${getDiaLabel(nuevoHorario.dia_semana)} de ${nuevoHorario.hora_inicio} a ${nuevoHorario.hora_fin}`,
          'Dr. Médico Actual'
        );
      } catch (notificationError) {
        console.log('Error enviando notificación de horario agregado:', notificationError);
      }
      
      setNuevoHorario({ dia_semana: "LUNES", hora_inicio: "", hora_fin: "" });
      await fetchHorarios();
      showSuccess('Éxito', 'Horario agregado correctamente');
    } catch (e) {
      console.error(e);
      showError('Error', 'No se pudo crear el horario');
    } finally {
      setSaving(false);
    }
  };

  const eliminarHorario = async (id) => {
    Alert.alert(
      'Confirmar Eliminación',
      '¿Estás seguro de que quieres eliminar este horario?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              // Encontrar el horario antes de eliminarlo para enviar notificación
              const horarioAEliminar = horarios.find(h => h.id === id);
              
              await MedicoService.deleteHorario(id);
              
              // Enviar notificación de horario eliminado
              if (horarioAEliminar) {
                try {
                  await NotificationService.notifyAdmin(
                    'Horario Eliminado',
                    `Se ha eliminado el horario de ${getDiaLabel(horarioAEliminar.dia_semana)} de ${horarioAEliminar.hora_inicio} a ${horarioAEliminar.hora_fin}`,
                    'Dr. Médico Actual'
                  );
                } catch (notificationError) {
                  console.log('Error enviando notificación de horario eliminado:', notificationError);
                }
              }
              
              await fetchHorarios();
              showSuccess('Éxito', 'Horario eliminado correctamente');
            } catch (e) {
              console.error(e);
              showError('Error', 'No se pudo eliminar el horario');
            }
          },
        },
      ]
    );
  };

  const getDiaLabel = (key) => {
    const dia = diasSemana.find(d => d.key === key);
    return dia ? dia.label : key;
  };

  const renderHoraItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.horaButton,
        (nuevoHorario.hora_inicio === item || nuevoHorario.hora_fin === item) && styles.horaButtonSelected
      ]}
      onPress={() => {
        if (!nuevoHorario.hora_inicio) {
          setNuevoHorario({ ...nuevoHorario, hora_inicio: item });
        } else if (!nuevoHorario.hora_fin) {
          setNuevoHorario({ ...nuevoHorario, hora_fin: item });
        } else {
          // Resetear selección
          setNuevoHorario({ ...nuevoHorario, hora_inicio: item, hora_fin: "" });
        }
      }}
    >
      <Text style={[
        styles.horaButtonText,
        (nuevoHorario.hora_inicio === item || nuevoHorario.hora_fin === item) && styles.horaButtonTextSelected
      ]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={colors.medico} />
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando horarios...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.medico} />
      
      {/* Header con gradiente médico */}
      <LinearGradient
        colors={colors.gradientMedico}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Mis Horarios</Text>
            <Text style={styles.headerSubtitle}>Gestiona tu disponibilidad semanal</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Formulario para agregar horario */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>⏰</Text>
            <Text style={styles.sectionTitle}>Agregar Nuevo Horario</Text>
          </View>
          
          <View style={styles.card}>
            {/* Selector de día */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Día de la Semana</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.diasContainer}>
                {diasSemana.map((dia) => (
                  <TouchableOpacity
                    key={dia.key}
                    style={[
                      styles.diaButton,
                      nuevoHorario.dia_semana === dia.key && styles.diaButtonSelected
                    ]}
                    onPress={() => setNuevoHorario({ ...nuevoHorario, dia_semana: dia.key })}
                  >
                    <Text style={[
                      styles.diaButtonText,
                      nuevoHorario.dia_semana === dia.key && styles.diaButtonTextSelected
                    ]}>
                      {dia.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Selector de horas */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Seleccionar Horas</Text>
              <Text style={styles.instructionText}>
                Primero selecciona la hora de inicio, luego la hora de fin
              </Text>
              
              <View style={styles.horasContainer}>
                <FlatList
                  data={horasDisponibles}
                  renderItem={renderHoraItem}
                  keyExtractor={(item) => item}
                  numColumns={6}
                  scrollEnabled={false}
                  contentContainerStyle={styles.horasGrid}
                />
              </View>
              
              {/* Mostrar selección actual */}
              <View style={styles.seleccionContainer}>
                <View style={styles.seleccionItem}>
                  <Text style={styles.seleccionLabel}>Inicio:</Text>
                  <Text style={styles.seleccionValue}>
                    {nuevoHorario.hora_inicio || 'No seleccionada'}
                  </Text>
                </View>
                <View style={styles.seleccionItem}>
                  <Text style={styles.seleccionLabel}>Fin:</Text>
                  <Text style={styles.seleccionValue}>
                    {nuevoHorario.hora_fin || 'No seleccionada'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Botón agregar */}
            <TouchableOpacity
              style={[styles.addButton, saving && styles.disabledButton]}
              onPress={agregarHorario}
              disabled={saving}
            >
              <LinearGradient
                colors={colors.gradientMedico}
                style={styles.addButtonGradient}
              >
                {saving ? (
                  <ActivityIndicator color={colors.textWhite} />
                ) : (
                  <>
                    <Text style={styles.addButtonIcon}>➕</Text>
                    <Text style={styles.addButtonText}>Agregar Horario</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Lista de horarios existentes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>📅</Text>
            <Text style={styles.sectionTitle}>Horarios Configurados</Text>
          </View>
          
          {horarios.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📅</Text>
              <Text style={styles.emptyText}>No tienes horarios configurados</Text>
              <Text style={styles.emptySubtext}>Agrega tu primer horario usando el formulario de arriba</Text>
            </View>
          ) : (
            <FlatList
              data={horarios}
              keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
              renderItem={({ item }) => (
                <View style={styles.horarioCard}>
                  <View style={styles.horarioInfo}>
                    <Text style={styles.horarioDia}>{getDiaLabel(item.dia_semana)}</Text>
                    <Text style={styles.horarioHoras}>
                      {item.hora_inicio} - {item.hora_fin}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => eliminarHorario(item.id)}
                  >
                    <Text style={styles.deleteButtonText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              )}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  header: {
    paddingTop: StatusBar.currentHeight || 0,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  backIcon: {
    fontSize: 20,
    color: colors.textWhite,
    fontWeight: '700',
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textWhite,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: colors.textWhite,
    opacity: 0.9,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  diasContainer: {
    flexDirection: 'row',
  },
  diaButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginRight: 8,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
  },
  diaButtonSelected: {
    backgroundColor: colors.medico,
    borderColor: colors.medico,
  },
  diaButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  diaButtonTextSelected: {
    color: colors.textWhite,
  },
  horasContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  horasGrid: {
    justifyContent: 'space-between',
  },
  horaButton: {
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    margin: 2,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    minWidth: 50,
  },
  horaButtonSelected: {
    backgroundColor: colors.medico,
    borderColor: colors.medico,
  },
  horaButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  horaButtonTextSelected: {
    color: colors.textWhite,
  },
  seleccionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
  },
  seleccionItem: {
    alignItems: 'center',
  },
  seleccionLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  seleccionValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  addButton: {
    marginTop: 8,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.medico,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  disabledButton: {
    opacity: 0.6,
  },
  addButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textWhite,
    letterSpacing: 0.5,
  },
  emptyContainer: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  horarioCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  horarioInfo: {
    flex: 1,
  },
  horarioDia: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  horarioHoras: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.error + '20',
  },
  deleteButtonText: {
    fontSize: 16,
  },
});