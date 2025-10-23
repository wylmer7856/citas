import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { MedicoService } from '../../service/medicoService';

const { width } = Dimensions.get('window');

const CalendarWithHorarios = ({ 
  visible, 
  onClose, 
  onSelectDateTime, 
  medicoId, 
  selectedDate, 
  selectedTime 
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDateState, setSelectedDateState] = useState(selectedDate);
  const [selectedTimeState, setSelectedTimeState] = useState(selectedTime);
  const [horariosDisponibles, setHorariosDisponibles] = useState([]);
  const [loadingHorarios, setLoadingHorarios] = useState(false);
  
  const today = new Date();
  const minDateObj = new Date(today.getTime() + (24 * 60 * 60 * 1000)); // Mañana
  
  // Obtener el primer día del mes y el número de días
  const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  useEffect(() => {
    if (selectedDateState && medicoId) {
      loadHorariosDisponibles();
    }
  }, [selectedDateState, medicoId]);

  const loadHorariosDisponibles = async () => {
    try {
      setLoadingHorarios(true);
      const response = await MedicoService.getHorariosDisponibles(medicoId, { 
        fecha: selectedDateState 
      });
      setHorariosDisponibles(response.horarios_disponibles || []);
    } catch (error) {
      console.error('Error cargando horarios:', error);
      setHorariosDisponibles([]);
    } finally {
      setLoadingHorarios(false);
    }
  };

  const isDateDisabled = (date) => {
    const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date);
    return dateObj < minDateObj || dateObj.getDay() === 0; // Deshabilitar domingos
  };

  const isDateSelected = (date) => {
    if (!selectedDateState) return false;
    const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date);
    const selectedDateObj = new Date(selectedDateState);
    return dateObj.toDateString() === selectedDateObj.toDateString();
  };

  const handleDateSelect = (date) => {
    if (isDateDisabled(date)) return;
    
    const selectedDateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date);
    setSelectedDateState(selectedDateObj.toISOString().split('T')[0]);
  };

  const handleTimeSelect = (time) => {
    setSelectedTimeState(time);
  };

  const handleConfirm = () => {
    if (selectedDateState && selectedTimeState) {
      onSelectDateTime(selectedDateState, selectedTimeState);
      onClose();
    }
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const renderDays = () => {
    const days = [];
    
    // Días vacíos al inicio del mes
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<View key={`empty-${i}`} style={styles.dayContainer} />);
    }
    
    // Días del mes
    for (let day = 1; day <= daysInMonth; day++) {
      const isDisabled = isDateDisabled(day);
      const isSelected = isDateSelected(day);
      
      days.push(
        <TouchableOpacity
          key={day}
          style={[
            styles.dayContainer,
            isSelected && styles.selectedDay,
            isDisabled && styles.disabledDay
          ]}
          onPress={() => handleDateSelect(day)}
          disabled={isDisabled}
        >
          <Text style={[
            styles.dayText,
            isSelected && styles.selectedDayText,
            isDisabled && styles.disabledDayText
          ]}>
            {day}
          </Text>
        </TouchableOpacity>
      );
    }
    
    return days;
  };

  const renderHorarios = () => {
    if (loadingHorarios) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#3498db" />
          <Text style={styles.loadingText}>Cargando horarios...</Text>
        </View>
      );
    }

    if (horariosDisponibles.length === 0) {
      return (
        <Text style={styles.noHorariosText}>
          No hay horarios disponibles para esta fecha
        </Text>
      );
    }

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.horariosContainer}>
          {horariosDisponibles.map((horario, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.horarioButton,
                selectedTimeState === horario.hora && styles.selectedHorarioButton,
                !horario.disponible && styles.unavailableHorarioButton
              ]}
              onPress={() => horario.disponible && handleTimeSelect(horario.hora)}
              disabled={!horario.disponible}
            >
              <Text style={[
                styles.horarioButtonText,
                selectedTimeState === horario.hora && styles.selectedHorarioButtonText,
                !horario.disponible && styles.unavailableHorarioButtonText
              ]}>
                {horario.hora}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.calendarContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Seleccionar Fecha y Hora</Text>
            <View style={styles.placeholder} />
          </View>

          {/* Month Navigation */}
          <View style={styles.monthNavigation}>
            <TouchableOpacity onPress={goToPreviousMonth} style={styles.navButton}>
              <Text style={styles.navButtonText}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthText}>
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </Text>
            <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
              <Text style={styles.navButtonText}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Day Names */}
          <View style={styles.dayNamesContainer}>
            {dayNames.map((dayName) => (
              <Text key={dayName} style={styles.dayNameText}>
                {dayName}
              </Text>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {renderDays()}
          </View>

          {/* Horarios Disponibles */}
          {selectedDateState && (
            <View style={styles.horariosSection}>
              <Text style={styles.horariosTitle}>
                Horarios disponibles para {new Date(selectedDateState).toLocaleDateString('es-ES')}
              </Text>
              {renderHorarios()}
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={handleConfirm} 
              style={[
                styles.confirmButton,
                (!selectedDateState || !selectedTimeState) && styles.disabledButton
              ]}
              disabled={!selectedDateState || !selectedTimeState}
            >
              <Text style={styles.confirmButtonText}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  calendarContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: width * 0.95,
    maxWidth: 450,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e74c3c',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  placeholder: {
    width: 30,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  monthText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  dayNamesContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  dayNameText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
    color: '#7f8c8d',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  dayContainer: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  dayText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  selectedDay: {
    backgroundColor: '#3498db',
    borderRadius: 20,
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  disabledDay: {
    opacity: 0.3,
  },
  disabledDayText: {
    color: '#bdc3c7',
  },
  horariosSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  horariosTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  horariosContainer: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
  horarioButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  selectedHorarioButton: {
    backgroundColor: '#27ae60',
    borderColor: '#27ae60',
  },
  unavailableHorarioButton: {
    backgroundColor: '#ecf0f1',
    opacity: 0.5,
  },
  horarioButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  selectedHorarioButtonText: {
    color: '#fff',
  },
  unavailableHorarioButtonText: {
    color: '#bdc3c7',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#7f8c8d',
  },
  noHorariosText: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 0.48,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#95a5a6',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  confirmButton: {
    flex: 0.48,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#27ae60',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#bdc3c7',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default CalendarWithHorarios;



