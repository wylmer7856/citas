import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNotifications } from '../../src/context/NotificationContext';
import { colors } from '../../src/theme/colors';
import { UsuariosService } from '../../service/usuariosService';
import { MedicoService } from '../../service/medicoService';
import { PacienteService } from '../../service/pacienteService';
import { CitasService } from '../../service/citasService';

const { width } = Dimensions.get('window');

const ReportesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reportes, setReportes] = useState({
    usuariosPorRol: {},
    citasPorEstado: {},
    citasPorMes: {},
    medicosMasSolicitados: [],
  });
  const { showSuccess, showError } = useNotifications();

  const loadReportes = async () => {
    try {
      setLoading(true);
      
      // Cargar datos para reportes
      const [usuarios, medicos, pacientes, citas] = await Promise.all([
        UsuariosService.getUsuarios(),
        MedicoService.getMedicos(),
        PacienteService.getPacientes(),
        CitasService.getAllCitas(),
      ]);

      // Procesar datos para reportes
      const usuariosPorRol = usuarios.reduce((acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
      }, {});

      const citasPorEstado = citas.reduce((acc, cita) => {
        acc[cita.estado] = (acc[cita.estado] || 0) + 1;
        return acc;
      }, {});

      const citasPorMes = citas.reduce((acc, cita) => {
        const mes = new Date(cita.fecha).toLocaleDateString('es-ES', { month: 'long' });
        acc[mes] = (acc[mes] || 0) + 1;
        return acc;
      }, {});

      const medicosMasSolicitados = medicos.map(medico => ({
        ...medico,
        citasCount: citas.filter(cita => cita.medico_id === medico.id).length,
      })).sort((a, b) => b.citasCount - a.citasCount).slice(0, 5);

      setReportes({
        usuariosPorRol,
        citasPorEstado,
        citasPorMes,
        medicosMasSolicitados,
      });
    } catch (error) {
      console.error('Error cargando reportes:', error);
      showError('Error', 'No se pudieron cargar los reportes');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReportes();
    setRefreshing(false);
  };

  useEffect(() => {
    loadReportes();
  }, []);

  const renderStatCard = (title, value, color = colors.primary) => (
    <View style={styles.statCard}>
      <Text style={[styles.statNumber, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{title}</Text>
    </View>
  );

  const renderChartCard = (title, data, color = colors.primary) => (
    <View style={styles.chartCard}>
      <Text style={styles.chartTitle}>{title}</Text>
      <View style={styles.chartContent}>
        {Object.entries(data).map(([key, value]) => (
          <View key={key} style={styles.chartItem}>
            <View style={styles.chartBar}>
              <View 
                style={[
                  styles.chartBarFill, 
                  { 
                    width: `${(value / Math.max(...Object.values(data))) * 100}%`,
                    backgroundColor: color,
                  }
                ]} 
              />
            </View>
            <Text style={styles.chartLabel}>{key}: {value}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradientPrimary}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerInfo}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.navigate('Dashboard')}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Reportes del Sistema</Text>
              <Text style={styles.headerSubtitle}>Estadísticas y análisis</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={onRefresh}
          >
            <Text style={styles.refreshIcon}>🔄</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Estadísticas Generales */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>📊</Text>
            <Text style={styles.sectionTitle}>Estadísticas Generales</Text>
          </View>
          
          <View style={styles.statsGrid}>
            {renderStatCard('Total Usuarios', Object.values(reportes.usuariosPorRol).reduce((a, b) => a + b, 0), colors.admin)}
            {renderStatCard('Total Médicos', reportes.usuariosPorRol.MEDICO || 0, colors.medico)}
            {renderStatCard('Total Pacientes', reportes.usuariosPorRol.PACIENTE || 0, colors.paciente)}
            {renderStatCard('Total Citas', Object.values(reportes.citasPorEstado).reduce((a, b) => a + b, 0), colors.primary)}
          </View>
        </View>

        {/* Usuarios por Rol */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>👥</Text>
            <Text style={styles.sectionTitle}>Usuarios por Rol</Text>
          </View>
          {renderChartCard('Distribución de Usuarios', reportes.usuariosPorRol, colors.admin)}
        </View>

        {/* Citas por Estado */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>📅</Text>
            <Text style={styles.sectionTitle}>Citas por Estado</Text>
          </View>
          {renderChartCard('Estado de Citas', reportes.citasPorEstado, colors.primary)}
        </View>

        {/* Médicos Más Solicitados */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionIcon}>👨‍⚕️</Text>
            <Text style={styles.sectionTitle}>Médicos Más Solicitados</Text>
          </View>
          
          <View style={styles.topMedicosContainer}>
            {reportes.medicosMasSolicitados.map((medico, index) => (
              <View key={medico.id} style={styles.topMedicoCard}>
                <View style={styles.topMedicoRank}>
                  <Text style={styles.topMedicoRankText}>#{index + 1}</Text>
                </View>
                <View style={styles.topMedicoInfo}>
                  <Text style={styles.topMedicoName}>{medico.name}</Text>
                  <Text style={styles.topMedicoSpecialty}>{medico.especialidad}</Text>
                </View>
                <View style={styles.topMedicoStats}>
                  <Text style={styles.topMedicoCitas}>{medico.citasCount}</Text>
                  <Text style={styles.topMedicoCitasLabel}>citas</Text>
                </View>
              </View>
            ))}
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
  headerInfo: {
    flex: 1,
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
  headerText: {
    flex: 1,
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
  refreshIcon: {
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
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  chartCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 20,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
  },
  chartContent: {
    gap: 12,
  },
  chartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chartBar: {
    flex: 1,
    height: 20,
    backgroundColor: colors.surface,
    borderRadius: 10,
    overflow: 'hidden',
  },
  chartBarFill: {
    height: '100%',
    borderRadius: 10,
  },
  chartLabel: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '500',
    minWidth: 80,
  },
  topMedicosContainer: {
    gap: 12,
  },
  topMedicoCard: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  topMedicoRank: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.medico,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  topMedicoRankText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textWhite,
  },
  topMedicoInfo: {
    flex: 1,
  },
  topMedicoName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  topMedicoSpecialty: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  topMedicoStats: {
    alignItems: 'center',
  },
  topMedicoCitas: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.medico,
  },
  topMedicoCitasLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});

export default ReportesScreen;
