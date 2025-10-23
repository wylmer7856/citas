import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { MedicoService } from '../../service/medicoService';

const HorariosDisponibles = ({ medicoId, fecha, onSelectHorario, selectedHorario }) => {
  const [horarios, setHorarios] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (medicoId && fecha) {
      loadHorariosDisponibles();
    }
  }, [medicoId, fecha]);

  const loadHorariosDisponibles = async () => {
    try {
      setLoading(true);
      const response = await MedicoService.getHorariosDisponibles(medicoId, { fecha });
      setHorarios(response.horarios_disponibles || []);
    } catch (error) {
      console.error('Error cargando horarios:', error);
      setHorarios([]);
    } finally {
      setLoading(false);
    }
  };

  const renderHorarioItem = ({ item }) => {
    const isSelected = selectedHorario === item.hora;
    const isAvailable = item.disponible;

    return (
      <TouchableOpacity
        style={[
          styles.horarioItem,
          isSelected && styles.selectedHorario,
          !isAvailable && styles.unavailableHorario
        ]}
        onPress={() => isAvailable && onSelectHorario(item.hora)}
        disabled={!isAvailable}
      >
        <Text style={[
          styles.horarioText,
          isSelected && styles.selectedHorarioText,
          !isAvailable && styles.unavailableHorarioText
        ]}>
          {item.hora}
        </Text>
        {!isAvailable && (
          <Text style={styles.unavailableText}>Ocupado</Text>
        )}
      </TouchableOpacity>
    );
  };

  if (!medicoId || !fecha) {
    return (
      <View style={styles.container}>
        <Text style={styles.messageText}>
          Selecciona un médico y una fecha para ver los horarios disponibles
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color="#3498db" />
        <Text style={styles.loadingText}>Cargando horarios...</Text>
      </View>
    );
  }

  if (horarios.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.messageText}>
          No hay horarios disponibles para esta fecha
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Horarios Disponibles</Text>
      <FlatList
        data={horarios}
        keyExtractor={(item, index) => `${item.hora}-${index}`}
        renderItem={renderHorarioItem}
        numColumns={3}
        contentContainerStyle={styles.horariosGrid}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 15,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  horariosGrid: {
    paddingVertical: 5,
  },
  horarioItem: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    margin: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedHorario: {
    backgroundColor: '#3498db',
  },
  unavailableHorario: {
    backgroundColor: '#ecf0f1',
    opacity: 0.6,
  },
  horarioText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  selectedHorarioText: {
    color: '#fff',
  },
  unavailableHorarioText: {
    color: '#bdc3c7',
  },
  unavailableText: {
    fontSize: 10,
    color: '#e74c3c',
    marginTop: 2,
  },
  messageText: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  loadingText: {
    fontSize: 12,
    color: '#7f8c8d',
    textAlign: 'center',
    marginTop: 5,
  },
});

export default HorariosDisponibles;



