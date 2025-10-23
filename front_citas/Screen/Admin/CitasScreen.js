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
import { CitasService } from '../../service/citasService';
import { useNotifications } from '../../src/context/NotificationContext';
import { colors } from '../../src/theme/colors';
import NotificationService from '../../src/services/NotificationService';

const CitasScreen = ({ navigation }) => {
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showSuccess, showError } = useNotifications();

  useEffect(() => {
    loadCitas();
  }, []);

  const loadCitas = async () => {
    try {
      setLoading(true);
      console.log('Cargando citas...');
      
      const response = await CitasService.getAllCitas();
      console.log('Respuesta del servicio:', response);
      
      // Manejar diferentes formatos de respuesta
      let citasData = [];
      if (Array.isArray(response)) {
        citasData = response;
      } else if (response && Array.isArray(response.citas)) {
        citasData = response.citas;
      } else if (response && Array.isArray(response.data)) {
        citasData = response.data;
      }
      
      console.log('Citas procesadas:', citasData);
      setCitas(citasData || []);
    } catch (error) {
      console.error('Error al cargar citas:', error);
      showError('Error', 'No se pudieron cargar las citas.');
      setCitas([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCitas();
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Confirmar Eliminación',
      '¿Estás seguro de que quieres eliminar esta cita?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          onPress: async () => {
            try {
              // Encontrar la cita antes de eliminarla para enviar notificación
              const citaAEliminar = citas.find(c => c.id === id);
              
              await CitasService.deleteCita(id);
              
              // Enviar notificación de cita eliminada por admin
              if (citaAEliminar) {
                try {
                  await NotificationService.notifyAdmin(
                    'Cita Eliminada',
                    `La cita del ${citaAEliminar.fecha_cita_formateada} con ${citaAEliminar.paciente_nombre} ha sido eliminada del sistema`,
                    'Administrador'
                  );
                } catch (notificationError) {
                  console.log('Error enviando notificación de cita eliminada:', notificationError);
                }
              }
              
              showSuccess('Éxito', 'Cita eliminada correctamente.');
              loadCitas();
            } catch (error) {
              console.error('Error al eliminar cita:', error);
              showError('Error', `No se pudo eliminar la cita: ${error.message}`);
            }
          },
          style: 'destructive',
        },
      ],
      { cancelable: true }
    );
  };

  const getStatusColor = (estado) => {
    switch (estado?.toUpperCase()) {
      case 'PENDIENTE':
        return colors.warning;
      case 'CONFIRMADA':
        return colors.primary;
      case 'COMPLETADA':
        return colors.success;
      case 'CANCELADA':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const renderCitaItem = ({ item }) => {
    if (!item || !item.id) {
      return null;
    }
    
    return (
      <View style={styles.citaCard}>
        {/* Header con información básica */}
        <View style={styles.citaHeader}>
          <Text style={styles.citaTitle}>Cita #{item.id}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.estado) }]}>
            <Text style={styles.statusText}>{item.estado}</Text>
          </View>
        </View>
        
        {/* Información de la cita */}
        <View style={styles.citaInfo}>
          <Text style={styles.sectionTitle}>📅 Información de la Cita</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Fecha:</Text>
            <Text style={styles.infoValue}>{item.fecha_cita_formateada}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Hora:</Text>
            <Text style={styles.infoValue}>{item.hora_cita_formateada}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Motivo:</Text>
            <Text style={styles.infoValue}>{item.motivo}</Text>
          </View>
        </View>
        
        {/* Información del paciente */}
        <View style={styles.pacienteInfo}>
          <Text style={styles.sectionTitle}>👤 Información del Paciente</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nombre:</Text>
            <Text style={styles.infoValue}>{item.paciente_nombre}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{item.paciente_email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Teléfono:</Text>
            <Text style={styles.infoValue}>{item.paciente_telefono}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Fecha de Nacimiento:</Text>
            <Text style={styles.infoValue}>{item.paciente_fecha_nacimiento}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ID Paciente:</Text>
            <Text style={styles.infoValue}>{item.paciente_id}</Text>
          </View>
        </View>
        
        {/* Información del médico */}
        <View style={styles.medicoInfo}>
          <Text style={styles.sectionTitle}>👨‍⚕️ Información del Médico</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nombre:</Text>
            <Text style={styles.infoValue}>{item.medico_nombre}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{item.medico_email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Especialidad:</Text>
            <Text style={styles.infoValue}>{item.medico_especialidad}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>ID Médico:</Text>
            <Text style={styles.infoValue}>{item.medico_id}</Text>
          </View>
        </View>
        
        {/* Información del sistema */}
        <View style={styles.systemInfo}>
          <Text style={styles.sectionTitle}>⚙️ Información del Sistema</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Fecha de Creación:</Text>
            <Text style={styles.infoValue}>{item.fecha_creacion}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Última Actualización:</Text>
            <Text style={styles.infoValue}>{item.fecha_actualizacion}</Text>
          </View>
        </View>
        
        {/* Acciones */}
        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={() => handleDelete(item.id)}
          >
            <Text style={styles.buttonText}>🗑️ Eliminar Cita</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando citas...</Text>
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
          <Text style={styles.headerTitle}>Gestión de Citas</Text>
        </View>
      </LinearGradient>

      <FlatList
        data={citas || []}
        keyExtractor={(item) => item?.id?.toString() || Math.random().toString()}
        renderItem={renderCitaItem}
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
            <Text style={styles.emptyText}>No hay citas registradas</Text>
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
  citaCard: {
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
  citaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  citaTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textWhite,
  },
  citaInfo: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  pacienteInfo: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.paciente,
  },
  medicoInfo: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.medico,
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
    marginTop: 10,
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

export default CitasScreen;