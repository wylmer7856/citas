import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  ActivityIndicator, 
  StyleSheet, 
  TouchableOpacity, 
  Alert, 
  RefreshControl, 
  StatusBar 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PacienteService } from '../../service/pacienteService';
import { useNotifications } from '../../src/context/NotificationContext';
import { colors } from '../../src/theme/colors';

const PacientesScreen = ({ navigation }) => {
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showSuccess, showError } = useNotifications();

  useEffect(() => {
    loadPacientes();
  }, []);

  const loadPacientes = async () => {
    try {
      setLoading(true);
      console.log('Cargando pacientes...');
      
      const response = await PacienteService.getPacientes();
      console.log('Respuesta del servicio:', response);
      
      // Manejar diferentes formatos de respuesta
      let pacientesData = [];
      if (Array.isArray(response)) {
        pacientesData = response;
      } else if (response && Array.isArray(response.data)) {
        pacientesData = response.data;
      } else if (response && Array.isArray(response.pacientes)) {
        pacientesData = response.pacientes;
      }
      
      // Enriquecer cada paciente con datos completos
      const pacientesCompletos = pacientesData.map(paciente => {
        const pacienteCompleto = {
          ...paciente,
          // Información básica del paciente
          id: paciente.id || 'N/A',
          telefono: paciente.telefono || 'Sin teléfono',
          fecha_nacimiento: paciente.fecha_nacimiento || 'Sin fecha',
          created_at: paciente.created_at || 'N/A',
          updated_at: paciente.updated_at || 'N/A',
          
          // Información del usuario asociado
          user_id: paciente.user_id || 'N/A',
          nombre: paciente.user?.name || 'Nombre no disponible',
          email: paciente.user?.email || 'Email no disponible',
          role: paciente.user?.role || 'PACIENTE',
          
          // Datos adicionales para mostrar
          fecha_registro: paciente.created_at ? new Date(paciente.created_at).toLocaleDateString('es-ES') : 'N/A',
          ultima_actividad: paciente.updated_at ? new Date(paciente.updated_at).toLocaleDateString('es-ES') : 'N/A',
          estado_cuenta: paciente.user?.email_verified_at ? 'Verificada' : 'Pendiente',
          
          // Información específica del paciente
          edad: paciente.fecha_nacimiento ? 
            Math.floor((new Date() - new Date(paciente.fecha_nacimiento)) / (365.25 * 24 * 60 * 60 * 1000)) : 'N/A',
          tipo_sangre: 'No especificado',
          alergias: 'Ninguna registrada',
          medicamentos: 'Ninguno registrado',
          contacto_emergencia: 'No especificado',
        };
        
        console.log(`Paciente ${paciente.id} procesado:`, pacienteCompleto);
        return pacienteCompleto;
      });
      
      console.log('Pacientes procesados:', pacientesCompletos);
      setPacientes(pacientesCompletos || []);
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
      showError('Error', 'No se pudieron cargar los pacientes.');
      setPacientes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPacientes();
  };

  const handleDelete = (id, nombre) => {
    Alert.alert(
      'Confirmar Eliminación',
      `¿Estás seguro de que quieres eliminar al paciente "${nombre}"?\n\nEsta acción eliminará:\n• El registro del paciente\n• El usuario asociado\n• Todas las citas relacionadas\n\nEsta acción NO se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          onPress: async () => {
            try {
              console.log('Eliminando paciente con ID:', id);
              await PacienteService.deletePaciente(id);
              showSuccess('Paciente Eliminado', 'El paciente y todos sus datos relacionados han sido eliminados correctamente.');
              loadPacientes();
            } catch (error) {
              console.error('Error al eliminar paciente:', error);
              let errorMessage = 'No se pudo eliminar el paciente';
              if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
              } else if (error.message) {
                errorMessage = error.message;
              }
              showError('Error', errorMessage);
            }
          },
          style: 'destructive',
        },
      ],
      { cancelable: true }
    );
  };

  const renderPacienteItem = ({ item }) => {
    if (!item || !item.id) {
      return null;
    }
    
    return (
      <View style={styles.pacienteCard}>
        {/* Header con información básica */}
        <View style={styles.pacienteHeader}>
          <Text style={styles.pacienteIcon}>👤</Text>
          <View style={styles.pacienteInfoContainer}>
            <Text style={styles.pacienteName}>{item.nombre}</Text>
            <Text style={styles.pacienteEmail}>{item.email}</Text>
            <Text style={styles.pacienteId}>ID: {item.id}</Text>
          </View>
          <View style={[styles.roleBadge, { backgroundColor: colors.paciente }]}>
            <Text style={styles.roleText}>PACIENTE</Text>
          </View>
        </View>
        
        {/* Información personal específica */}
        <View style={styles.personalInfo}>
          <Text style={styles.sectionTitle}>👤 Información Personal</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Teléfono:</Text>
            <Text style={styles.infoValue}>{item.telefono}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Fecha de Nacimiento:</Text>
            <Text style={styles.infoValue}>{item.fecha_nacimiento}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Edad:</Text>
            <Text style={styles.infoValue}>{item.edad} años</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tipo de Sangre:</Text>
            <Text style={styles.infoValue}>{item.tipo_sangre}</Text>
          </View>
        </View>
        
        {/* Información médica */}
        <View style={styles.medicalInfo}>
          <Text style={styles.sectionTitle}>🏥 Información Médica</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Alergias:</Text>
            <Text style={styles.infoValue}>{item.alergias}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Medicamentos:</Text>
            <Text style={styles.infoValue}>{item.medicamentos}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Contacto de Emergencia:</Text>
            <Text style={styles.infoValue}>{item.contacto_emergencia}</Text>
          </View>
        </View>
        
        {/* Información del usuario */}
        <View style={styles.userInfo}>
          <Text style={styles.sectionTitle}>👤 Información del Usuario</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ID Usuario:</Text>
            <Text style={styles.infoValue}>{item.user_id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Estado de Cuenta:</Text>
            <Text style={[styles.infoValue, { color: item.estado_cuenta === 'Verificada' ? colors.success : colors.warning }]}>
              {item.estado_cuenta}
            </Text>
          </View>
        </View>
        
        {/* Información del sistema */}
        <View style={styles.systemInfo}>
          <Text style={styles.sectionTitle}>⚙️ Información del Sistema</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Fecha de Registro:</Text>
            <Text style={styles.infoValue}>{item.fecha_registro}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Última Actividad:</Text>
            <Text style={styles.infoValue}>{item.ultima_actividad}</Text>
          </View>
        </View>
        
        {/* Acciones */}
        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={() => handleDelete(item.id, item.nombre)}
          >
            <Text style={styles.buttonText}>🗑️ Eliminar Paciente</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando pacientes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.gradientAdmin[0]} />
      
      <LinearGradient
        colors={colors.gradientAdmin}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate('Dashboard')}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Gestión de Pacientes</Text>
        </View>
      </LinearGradient>

      <FlatList
        data={pacientes || []}
        keyExtractor={(item) => item?.id?.toString() || Math.random().toString()}
        renderItem={renderPacienteItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay pacientes registrados</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: colors.textSecondary,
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
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textWhite,
    letterSpacing: -0.5,
  },
  listContent: {
    padding: 20,
  },
  pacienteCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pacienteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  pacienteIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  pacienteInfoContainer: {
    flex: 1,
  },
  pacienteName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  pacienteEmail: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  pacienteId: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textWhite,
  },
  personalInfo: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.paciente,
  },
  medicalInfo: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.medico,
  },
  userInfo: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  systemInfo: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  deleteButton: {
    backgroundColor: colors.error,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
  buttonText: {
    color: colors.textWhite,
    fontWeight: '600',
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default PacientesScreen;