import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import useAuth from '../../src/hooks/useAuth';
import { colors } from '../../src/theme/colors';

const { width, height } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const getRoleInfo = () => {
    switch (user?.role) {
      case 'ADMIN':
        return {
          title: 'Panel de Administración',
          subtitle: 'Gestiona usuarios, médicos y citas del sistema',
          icon: '👨‍💼',
          color: colors.admin,
          gradient: ['#7c3aed', '#6d28d9'],
        };
      case 'MEDICO':
        return {
          title: 'Panel Médico',
          subtitle: 'Gestiona tus citas, horarios y pacientes',
          icon: '👨‍⚕️',
          color: colors.medico,
          gradient: ['#2563eb', '#1d4ed8'],
        };
      case 'PACIENTE':
        return {
          title: 'Panel de Paciente',
          subtitle: 'Agenda y gestiona tus citas médicas',
          icon: '👤',
          color: colors.paciente,
          gradient: ['#059669', '#047857'],
        };
      default:
        return {
          title: 'Sistema Médico',
          subtitle: 'Bienvenido al sistema de citas',
          icon: '🏥',
          color: colors.primary,
          gradient: colors.gradientPrimary,
        };
    }
  };

  const roleInfo = getRoleInfo();

  const getQuickActions = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { title: 'Usuarios', icon: '👥', screen: 'UsuariosScreen', color: colors.admin },
          { title: 'Médicos', icon: '👨‍⚕️', screen: 'MedicosScreen', color: colors.medico },
          { title: 'Pacientes', icon: '👤', screen: 'PacientesScreen', color: colors.paciente },
          { title: 'Citas', icon: '📅', screen: 'CitasScreen', color: colors.primary },
        ];
      case 'MEDICO':
        return [
          { title: 'Mis Citas', icon: '📅', screen: 'CitasMedicoScreen', color: colors.primary },
          { title: 'Horarios', icon: '⏰', screen: 'HorariosScreen', color: colors.secondary },
          { title: 'Perfil', icon: '👤', screen: 'PerfilMedicoScreen', color: colors.info },
          { title: 'Dashboard', icon: '📊', screen: 'Dashboard', color: colors.warning },
        ];
      case 'PACIENTE':
        return [
          { title: 'Nueva Cita', icon: '➕', screen: 'NuevaCitaScreen', color: colors.success },
          { title: 'Mis Citas', icon: '📅', screen: 'CitasPacienteScreen', color: colors.primary },
          { title: 'Perfil', icon: '👤', screen: 'PerfilPacienteScreen', color: colors.info },
          { title: 'Dashboard', icon: '📊', screen: 'DashboardPaciente', color: colors.warning },
        ];
      default:
        return [];
    }
  };

  const quickActions = getQuickActions();

  const handleActionPress = (screen) => {
    navigation.navigate(screen);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={roleInfo.color} />
      
      {/* Header con gradiente médico */}
      <LinearGradient
        colors={roleInfo.gradient}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>🏥</Text>
            <Text style={styles.logoText}>CitasFT</Text>
          </View>
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>
              {currentTime.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </Text>
            <Text style={styles.dateText}>
              {currentTime.toLocaleDateString('es-ES', { 
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Text>
          </View>
        </View>

        <View style={styles.welcomeContainer}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.userName}>{user?.name || 'Usuario'}</Text>
          
          <View style={styles.roleContainer}>
            <Text style={styles.roleIcon}>{roleInfo.icon}</Text>
            <Text style={styles.roleTitle}>{roleInfo.title}</Text>
            <Text style={styles.roleSubtitle}>{roleInfo.subtitle}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Contenido principal */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Acciones rápidas */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
          <Text style={styles.sectionSubtitle}>Accede a las funciones principales</Text>
        </View>
        
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionCard}
              onPress={() => handleActionPress(action.screen)}
            >
              <View style={[styles.actionIconContainer, { backgroundColor: action.color + '20' }]}>
                <Text style={styles.actionIcon}>{action.icon}</Text>
              </View>
              <Text style={styles.actionTitle}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Estadísticas médicas */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Resumen del Sistema</Text>
          <Text style={styles.sectionSubtitle}>Estadísticas generales de la clínica</Text>
        </View>
        
        <View style={styles.statsContainer}>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: colors.primary + '20' }]}>
                <Text style={styles.statIcon}>📅</Text>
              </View>
              <Text style={styles.statNumber}>24</Text>
              <Text style={styles.statLabel}>Citas Hoy</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: colors.medico + '20' }]}>
                <Text style={styles.statIcon}>👨‍⚕️</Text>
              </View>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Médicos</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: colors.paciente + '20' }]}>
                <Text style={styles.statIcon}>👤</Text>
              </View>
              <Text style={styles.statNumber}>156</Text>
              <Text style={styles.statLabel}>Pacientes</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: colors.success + '20' }]}>
                <Text style={styles.statIcon}>✅</Text>
              </View>
              <Text style={styles.statNumber}>89%</Text>
              <Text style={styles.statLabel}>Completadas</Text>
            </View>
          </View>
        </View>

        {/* Información médica adicional */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Text style={styles.infoIcon}>💡</Text>
            <Text style={styles.infoTitle}>Información Importante</Text>
          </View>
          <Text style={styles.infoText}>
            Para emergencias médicas, contacta directamente con el servicio de urgencias.
          </Text>
        </View>

        {/* Botón de cerrar sesión */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LinearGradient
            colors={colors.gradientAccent}
            style={styles.logoutGradient}
          >
            <Text style={styles.logoutIcon}>🚪</Text>
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: StatusBar.currentHeight || 0,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    fontSize: 28,
    marginRight: 8,
  },
  logoText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textWhite,
    letterSpacing: -0.5,
  },
  timeContainer: {
    alignItems: 'flex-end',
  },
  timeText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textWhite,
    marginBottom: 2,
  },
  dateText: {
    fontSize: 14,
    color: colors.textWhite,
    opacity: 0.9,
    fontWeight: '500',
  },
  welcomeContainer: {
    alignItems: 'center',
  },
  greeting: {
    fontSize: 20,
    color: colors.textWhite,
    marginBottom: 8,
    fontWeight: '500',
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textWhite,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  roleContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    backdropFilter: 'blur(10px)',
  },
  roleIcon: {
    fontSize: 36,
    marginBottom: 12,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textWhite,
    marginBottom: 6,
    textAlign: 'center',
  },
  roleSubtitle: {
    fontSize: 16,
    color: colors.textWhite,
    opacity: 0.9,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 22,
  },
  content: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  actionCard: {
    width: (width - 72) / 2,
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 28,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  statsContainer: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statIcon: {
    fontSize: 24,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: colors.background,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  infoText: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
    fontWeight: '500',
  },
  logoutButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 32,
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  logoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  logoutIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  logoutText: {
    color: colors.textWhite,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default WelcomeScreen;