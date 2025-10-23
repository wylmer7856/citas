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
import { MedicoService } from '../../service/medicoService';
import { useNotifications } from '../../src/context/NotificationContext';
import { colors } from '../../src/theme/colors';

const MedicosScreen = ({ navigation }) => {
  const [medicos, setMedicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showSuccess, showError } = useNotifications();

  useEffect(() => {
    loadMedicos();
  }, []);

  const loadMedicos = async () => {
    try {
      setLoading(true);
      console.log('Cargando médicos...');
      
      const response = await MedicoService.getMedicos();
      console.log('Respuesta del servicio:', response);
      
      // Manejar diferentes formatos de respuesta
      let medicosData = [];
      if (Array.isArray(response)) {
        medicosData = response;
      } else if (response && Array.isArray(response.data)) {
        medicosData = response.data;
      } else if (response && Array.isArray(response.medicos)) {
        medicosData = response.medicos;
      }
      
      // Enriquecer cada médico con datos completos
      const medicosCompletos = medicosData.map(medico => {
        const medicoCompleto = {
          ...medico,
          // Información básica del médico
          id: medico.id || 'N/A',
          especialidad: medico.especialidad || 'Sin especialidad',
          created_at: medico.created_at || 'N/A',
          updated_at: medico.updated_at || 'N/A',
          
          // Información del usuario asociado
          user_id: medico.user_id || 'N/A',
          nombre: medico.user?.name || 'Nombre no disponible',
          email: medico.user?.email || 'Email no disponible',
          role: medico.user?.role || 'MEDICO',
          
          // Datos adicionales para mostrar
          fecha_registro: medico.created_at ? new Date(medico.created_at).toLocaleDateString('es-ES') : 'N/A',
          ultima_actividad: medico.updated_at ? new Date(medico.updated_at).toLocaleDateString('es-ES') : 'N/A',
          estado_cuenta: medico.user?.email_verified_at ? 'Verificada' : 'Pendiente',
          
          // Información específica del médico
          horario_atencion: 'Lunes a Viernes 8:00 AM - 6:00 PM',
        };
        
        console.log(`Médico ${medico.id} procesado:`, medicoCompleto);
        return medicoCompleto;
      });
      
      console.log('Médicos procesados:', medicosCompletos);
      setMedicos(medicosCompletos || []);
    } catch (error) {
      console.error('Error al cargar médicos:', error);
      showError('Error', 'No se pudieron cargar los médicos.');
      setMedicos([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadMedicos();
  };

  const handleDelete = (id, nombre) => {
    Alert.alert(
      'Confirmar Eliminación',
      `¿Estás seguro de que quieres eliminar al médico "${nombre}"?\n\nEsta acción eliminará:\n• El registro del médico\n• El usuario asociado\n• Todas las citas relacionadas\n\nEsta acción NO se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          onPress: async () => {
            try {
              console.log('Eliminando médico con ID:', id);
              await MedicoService.deleteMedico(id);
              showSuccess('Médico Eliminado', 'El médico y todos sus datos relacionados han sido eliminados correctamente.');
              loadMedicos();
            } catch (error) {
              console.error('Error al eliminar médico:', error);
              let errorMessage = 'No se pudo eliminar el médico';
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

  const renderMedicoItem = ({ item }) => {
    if (!item || !item.id) {
      return null;
    }
    
    return (
      <View style={styles.medicoCard}>
        {/* Header con información básica */}
        <View style={styles.medicoHeader}>
          <Text style={styles.medicoIcon}>👨‍⚕️</Text>
          <View style={styles.medicoInfoContainer}>
            <Text style={styles.medicoName}>{item.nombre}</Text>
            <Text style={styles.medicoEmail}>{item.email}</Text>
            <Text style={styles.medicoId}>ID: {item.id}</Text>
          </View>
          <View style={[styles.roleBadge, { backgroundColor: colors.medico }]}>
            <Text style={styles.roleText}>MÉDICO</Text>
          </View>
        </View>
        
        {/* Información médica específica */}
        <View style={styles.medicalInfo}>
          <Text style={styles.sectionTitle}>🏥 Información Médica</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Especialidad:</Text>
            <Text style={styles.infoValue}>{item.especialidad}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Horario de Atención:</Text>
            <Text style={styles.infoValue}>{item.horario_atencion}</Text>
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
            <Text style={styles.buttonText}>🗑️ Eliminar Médico</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando médicos...</Text>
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
          <Text style={styles.headerTitle}>Gestión de Médicos</Text>
        </View>
      </LinearGradient>

      <FlatList
        data={medicos || []}
        keyExtractor={(item) => item?.id?.toString() || Math.random().toString()}
        renderItem={renderMedicoItem}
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
            <Text style={styles.emptyText}>No hay médicos registrados</Text>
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
  medicoCard: {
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
  medicoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  medicoIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  medicoInfoContainer: {
    flex: 1,
  },
  medicoName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  medicoEmail: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  medicoId: {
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

export default MedicosScreen;