import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNotifications } from '../../src/context/NotificationContext';
import { AuthContext } from '../../src/context/AuthContext';
import { colors } from '../../src/theme/colors';
import { UsuariosService } from '../../service/usuariosService';
import { MedicoService } from '../../service/medicoService';
import { PacienteService } from '../../service/pacienteService';
import { CitasService } from '../../service/citasService';
import { logout } from '../../service/auth';

const { width } = Dimensions.get('window');

const AdminDashboard = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMedicos: 0,
    totalPacientes: 0,
    totalCitas: 0,
    citasHoy: 0,
    citasPendientes: 0,
  });
  const { showSuccess, showError } = useNotifications();
  const { logout: logoutUser } = useContext(AuthContext);

  const loadStats = async () => {
    try {
      setLoading(true);
      
      // Cargar estadísticas del sistema con datos completos
      const [usuarios, medicos, pacientes, citas] = await Promise.all([
        UsuariosService.getUsuarios(),
        MedicoService.getMedicos(),
        PacienteService.getPacientes(),
        CitasService.getAllCitas(),
      ]);

      console.log('Dashboard: Datos cargados:', { usuarios, medicos, pacientes, citas });

      const now = new Date();
      const hoy = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const citasHoy = citas.filter(cita => cita.fecha === hoy).length;
      const citasPendientes = citas.filter(cita => cita.estado === 'PENDIENTE').length;

      setStats({
        totalUsers: usuarios.length,
        totalMedicos: medicos.length,
        totalPacientes: pacientes.length,
        totalCitas: citas.length,
        citasHoy,
        citasPendientes,
      });
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      showError('Error', 'No se pudieron cargar las estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              logoutUser();
              showSuccess('Sesión Cerrada', 'Has cerrado sesión correctamente');
            } catch (error) {
              console.error('Error al cerrar sesión:', error);
              showError('Error', 'No se pudo cerrar la sesión');
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    loadStats();
  }, []);

  const adminActions = [
    {
      title: 'Gestión de Usuarios',
      subtitle: 'Administrar todos los usuarios del sistema',
      icon: '👥',
      color: colors.admin,
      screen: 'UsuariosScreen',
      gradient: ['#7c3aed', '#6d28d9'],
    },
    {
      title: 'Gestión de Médicos',
      subtitle: 'Administrar médicos y especialidades',
      icon: '👨‍⚕️',
      color: colors.medico,
      screen: 'MedicosScreen',
      gradient: ['#2563eb', '#1d4ed8'],
    },
    {
      title: 'Gestión de Pacientes',
      subtitle: 'Administrar pacientes y sus datos',
      icon: '👤',
      color: colors.paciente,
      screen: 'PacientesScreen',
      gradient: ['#059669', '#047857'],
    },
    {
      title: 'Gestión de Citas',
      subtitle: 'Administrar todas las citas del sistema',
      icon: '📅',
      color: colors.primary,
      screen: 'CitasScreen',
      gradient: colors.gradientPrimary,
    },
    {
      title: 'Registrar Usuario',
      subtitle: 'Crear nuevos usuarios del sistema',
      icon: '👥',
      color: colors.admin,
      screen: 'RegisterUserScreen',
      gradient: ['#7c3aed', '#6d28d9'],
    },
    {
      title: 'Reportes del Sistema',
      subtitle: 'Estadísticas y análisis',
      icon: '📊',
      color: colors.warning,
      screen: 'ReportesScreen',
      gradient: ['#d97706', '#b45309'],
    },
  ];

  const handleActionPress = (screen) => {
    navigation.navigate(screen);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.admin} />
      
      {/* Header Admin */}
      <LinearGradient
        colors={['#7c3aed', '#6d28d9']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Panel de Administración</Text>
            <Text style={styles.headerSubtitle}>Control total del sistema médico</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.refreshButton}
              onPress={onRefresh}
            >
              <Text style={styles.refreshIcon}>🔄</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Text style={styles.logoutIcon}>🚪</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Estadísticas del Sistema */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>📊</Text>
            <Text style={styles.sectionTitle}>Estadísticas del Sistema</Text>
          </View>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.totalUsers}</Text>
              <Text style={styles.statLabel}>Total Usuarios</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.totalMedicos}</Text>
              <Text style={styles.statLabel}>Médicos</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.totalPacientes}</Text>
              <Text style={styles.statLabel}>Pacientes</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.totalCitas}</Text>
              <Text style={styles.statLabel}>Total Citas</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.citasHoy}</Text>
              <Text style={styles.statLabel}>Citas Hoy</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{stats.citasPendientes}</Text>
              <Text style={styles.statLabel}>Pendientes</Text>
            </View>
          </View>
        </View>

        {/* Acciones de Administración */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>🎛️</Text>
            <Text style={styles.sectionTitle}>Control del Sistema</Text>
          </View>
          
          <View style={styles.actionsGrid}>
            {adminActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={styles.actionCard}
                onPress={() => handleActionPress(action.screen)}
              >
                <LinearGradient
                  colors={action.gradient}
                  style={styles.actionGradient}
                >
                  <Text style={styles.actionIcon}>{action.icon}</Text>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Información del Sistema */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>ℹ️</Text>
            <Text style={styles.sectionTitle}>Información del Sistema</Text>
          </View>
          
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Versión del Sistema</Text>
              <Text style={styles.infoValue}>v2.0.0</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Última Actualización</Text>
              <Text style={styles.infoValue}>{new Date().toLocaleDateString('es-ES')}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Estado del Sistema</Text>
              <View style={styles.statusContainer}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Operativo</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Base de Datos</Text>
              <Text style={styles.infoValue}>Conectada</Text>
            </View>
          </View>
        </View>

        {/* Acciones Rápidas */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>⚡</Text>
            <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
          </View>
          
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('RegisterUserScreen')}
            >
              <Text style={styles.quickActionIcon}>👨‍💼</Text>
              <Text style={styles.quickActionText}>Nuevo Usuario</Text>
            </TouchableOpacity>
            
            
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('CitasScreen')}
            >
              <Text style={styles.quickActionIcon}>📅</Text>
              <Text style={styles.quickActionText}>Ver Citas</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.quickActionButton}
              onPress={() => navigation.navigate('ReportesScreen')}
            >
              <Text style={styles.quickActionIcon}>📊</Text>
              <Text style={styles.quickActionText}>Reportes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    paddingTop: StatusBar.currentHeight || 0,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 28,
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
  refreshButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  logoutButton: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  logoutIcon: {
    fontSize: 20,
    color: colors.textWhite,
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
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 72) / 2,
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.admin,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: (width - 72) / 2,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionGradient: {
    padding: 20,
    alignItems: 'center',
    minHeight: 120,
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textWhite,
    textAlign: 'center',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 12,
    color: colors.textWhite,
    opacity: 0.9,
    textAlign: 'center',
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  infoLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    color: colors.success,
    fontWeight: '600',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    width: (width - 96) / 4,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default AdminDashboard;