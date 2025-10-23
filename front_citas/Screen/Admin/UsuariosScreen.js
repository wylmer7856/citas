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
import { UsuariosService } from '../../service/usuariosService';
import { useNotifications } from '../../src/context/NotificationContext';
import { colors } from '../../src/theme/colors';

const UsuariosScreen = ({ navigation }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showSuccess, showError } = useNotifications();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      console.log('Cargando usuarios...');
      
      const response = await UsuariosService.getUsuarios();
      console.log('Respuesta del servicio:', response);
      
      // Manejar diferentes formatos de respuesta
      let usuarios = [];
      if (Array.isArray(response)) {
        usuarios = response;
      } else if (response && Array.isArray(response.usuarios)) {
        usuarios = response.usuarios;
      } else if (response && Array.isArray(response.data)) {
        usuarios = response.data;
      } else if (response && response.data && Array.isArray(response.data)) {
        usuarios = response.data;
      }
      
      console.log('Usuarios procesados:', usuarios);
      setUsers(usuarios || []);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      showError('Error', 'No se pudieron cargar los usuarios.');
      setUsers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const handleDelete = (id, userName) => {
    Alert.alert(
      'Confirmar Eliminación',
      `¿Estás seguro de que quieres eliminar al usuario "${userName}"?\n\nEsta acción eliminará:\n• El usuario de la tabla users\n• Los registros relacionados (médico/paciente)\n• Todas las citas asociadas\n\nEsta acción NO se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          onPress: async () => {
            try {
              console.log('Eliminando usuario con ID:', id);
              await UsuariosService.deleteUsuario(id);
              showSuccess('Usuario Eliminado', 'El usuario y todos sus datos relacionados han sido eliminados correctamente.');
              loadUsers();
            } catch (error) {
              console.error('Error al eliminar usuario:', error);
              let errorMessage = 'No se pudo eliminar el usuario';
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

  const renderUserItem = ({ item }) => {
    if (!item || !item.id) {
      return null;
    }
    
    const getRoleIcon = (role) => {
      switch (role) {
        case 'ADMIN': return '👑';
        case 'MEDICO': return '👨‍⚕️';
        case 'PACIENTE': return '👤';
        default: return '❓';
      }
    };
    
    const getRoleColor = (role) => {
      switch (role) {
        case 'ADMIN': return colors.admin;
        case 'MEDICO': return colors.medico;
        case 'PACIENTE': return colors.paciente;
        default: return colors.textSecondary;
      }
    };
    
    return (
      <View style={styles.userCard}>
        {/* Header con información básica */}
        <View style={styles.userHeader}>
          <Text style={styles.userIcon}>{getRoleIcon(item.role)}</Text>
          <View style={styles.userInfoContainer}>
            <Text style={styles.userName}>{item.name}</Text>
            <Text style={styles.userEmail}>{item.email}</Text>
            <Text style={styles.userId}>ID: {item.id}</Text>
          </View>
          <View style={[styles.roleBadge, { backgroundColor: getRoleColor(item.role) }]}>
            <Text style={styles.roleText}>{item.role}</Text>
          </View>
        </View>
        
        {/* Información específica según el rol */}
        {item.role === 'MEDICO' && (
          <View style={styles.specificInfo}>
            <Text style={styles.sectionTitle}>📋 Información Médica</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Especialidad:</Text>
              <Text style={styles.infoValue}>{item.especialidad}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>ID Médico:</Text>
              <Text style={styles.infoValue}>{item.medico_id}</Text>
            </View>
          </View>
        )}
        
        {item.role === 'PACIENTE' && (
          <View style={styles.specificInfo}>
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
              <Text style={styles.infoLabel}>ID Paciente:</Text>
              <Text style={styles.infoValue}>{item.paciente_id}</Text>
            </View>
          </View>
        )}
        
        {/* Información del sistema */}
        <View style={styles.systemInfo}>
          <Text style={styles.sectionTitle}>⚙️ Información del Sistema</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Fecha de Registro:</Text>
            <Text style={styles.infoValue}>{item.fecha_registro}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Estado de Cuenta:</Text>
            <Text style={[styles.infoValue, { color: item.estado_cuenta === 'Verificada' ? colors.success : colors.warning }]}>
              {item.estado_cuenta}
            </Text>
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
            onPress={() => handleDelete(item.id, item.name)}
          >
            <Text style={styles.buttonText}>🗑️ Eliminar Usuario</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando usuarios...</Text>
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
          <Text style={styles.headerTitle}>Gestión de Usuarios</Text>
        </View>
      </LinearGradient>

      <FlatList
        data={users || []}
        keyExtractor={(item) => item?.id?.toString() || Math.random().toString()}
        renderItem={renderUserItem}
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
            <Text style={styles.emptyText}>No hay usuarios registrados</Text>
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
  userCard: {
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
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  userIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  userInfoContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  userId: {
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
  specificInfo: {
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

export default UsuariosScreen;