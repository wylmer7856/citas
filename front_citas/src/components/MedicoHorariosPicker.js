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
  FlatList,
} from 'react-native';
import { MedicoService } from '../../service/medicoService';

const { width } = Dimensions.get('window');

const MedicoHorariosPicker = ({ 
  visible, 
  onClose, 
  onSelectDateTime, 
  medicoId, 
  medicoNombre 
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [horariosDisponibles, setHorariosDisponibles] = useState([]);
  const [loadingHorarios, setLoadingHorarios] = useState(false);
  
  // 🔧 CORREGIR: Fecha mínima sin problemas de zona horaria
  const today = new Date();
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const minDateObj = tomorrow;
  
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
    if (selectedDate && medicoId) {
      loadHorariosDisponibles();
    }
  }, [selectedDate, medicoId]);

  const loadHorariosDisponibles = async () => {
    try {
      setLoadingHorarios(true);
      const response = await MedicoService.getHorariosDisponibles(medicoId, { 
        fecha: selectedDate 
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
    if (!selectedDate) return false;
    
    // 🔧 CORREGIR: Comparar fechas correctamente
    const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    
    return formattedDate === selectedDate;
  };

  const handleDateSelect = (date) => {
    if (isDateDisabled(date)) return;
    
    // 🔧 CORREGIR: Crear fecha sin problemas de zona horaria
    const selectedDateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date);
    
    // Formatear fecha correctamente para evitar problemas de zona horaria
    const year = selectedDateObj.getFullYear();
    const month = String(selectedDateObj.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDateObj.getDate()).padStart(2, '0');
    
    const formattedDate = `${year}-${month}-${day}`;
    console.log('📅 Fecha seleccionada:', formattedDate, 'Fecha objeto:', selectedDateObj);
    
    setSelectedDate(formattedDate);
    setSelectedTime(null); // Reset time when date changes
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
  };

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      onSelectDateTime(selectedDate, selectedTime);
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

  const renderHorarioItem = ({ item }) => {
    const isSelected = selectedTime === item.hora;
    
    return (
      <TouchableOpacity
        style={[
          styles.horarioItem,
          isSelected && styles.selectedHorario
        ]}
        onPress={() => handleTimeSelect(item.hora)}
      >
        <Text style={[
          styles.horarioText,
          isSelected && styles.selectedHorarioText
        ]}>
          {item.hora}
        </Text>
      </TouchableOpacity>
    );
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Seleccionar Fecha y Hora</Text>
            <View style={styles.placeholder} />
          </View>

          {/* Médico Info */}
          <View style={styles.medicoInfo}>
            <Text style={styles.medicoText}>Dr. {medicoNombre}</Text>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Calendar */}
            <View style={styles.calendarSection}>
              <View style={styles.monthHeader}>
                <TouchableOpacity onPress={goToPreviousMonth} style={styles.monthButton}>
                  <Text style={styles.monthButtonText}>‹</Text>
                </TouchableOpacity>
                <Text style={styles.monthText}>
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </Text>
                <TouchableOpacity onPress={goToNextMonth} style={styles.monthButton}>
                  <Text style={styles.monthButtonText}>›</Text>
                </TouchableOpacity>
              </View>

              {/* Day names */}
              <View style={styles.dayNamesRow}>
                {dayNames.map((day) => (
                  <Text key={day} style={styles.dayName}>{day}</Text>
                ))}
              </View>

              {/* Calendar grid */}
              <View style={styles.calendarGrid}>
                {renderDays()}
              </View>
            </View>

            {/* Horarios disponibles */}
            {selectedDate && (
              <View style={styles.horariosSection}>
                <Text style={styles.sectionTitle}>
                  Horarios disponibles para {new Date(selectedDate).toLocaleDateString('es-ES')}
                </Text>
                
                {loadingHorarios ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#2E7D32" />
                    <Text style={styles.loadingText}>Cargando horarios...</Text>
                  </View>
                ) : horariosDisponibles.length > 0 ? (
                  <FlatList
                    data={horariosDisponibles}
                    keyExtractor={(item, index) => `${item.hora}-${index}`}
                    renderItem={renderHorarioItem}
                    numColumns={3}
                    contentContainerStyle={styles.horariosGrid}
                    showsVerticalScrollIndicator={false}
                  />
                ) : (
                  <View style={styles.noHorariosContainer}>
                    <Text style={styles.noHorariosText}>
                      No hay horarios disponibles para esta fecha
                    </Text>
                  </View>
                )}
              </View>
            )}
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={handleConfirm} 
              style={[
                styles.confirmButton,
                (!selectedDate || !selectedTime) && styles.confirmButtonDisabled
              ]}
              disabled={!selectedDate || !selectedTime}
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
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    minHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#666666',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  placeholder: {
    width: 34,
  },
  medicoInfo: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#E8F5E8',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  medicoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  calendarSection: {
    marginTop: 20,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  monthButton: {
    padding: 8,
  },
  monthButtonText: {
    fontSize: 24,
    color: '#2E7D32',
    fontWeight: 'bold',
  },
  monthText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  dayNamesRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayName: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
    paddingVertical: 8,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayContainer: {
    width: `${100/7}%`,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  dayText: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  selectedDay: {
    backgroundColor: '#2E7D32',
    borderRadius: 20,
  },
  selectedDayText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  disabledDay: {
    opacity: 0.3,
  },
  disabledDayText: {
    color: '#CCCCCC',
  },
  horariosSection: {
    marginTop: 24,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666666',
  },
  horariosGrid: {
    paddingBottom: 10,
  },
  horarioItem: {
    flex: 1,
    margin: 4,
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  selectedHorario: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  horarioText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  selectedHorarioText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  noHorariosContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  noHorariosText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: '#ffffff',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666666',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#2E7D32',
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});

export default MedicoHorariosPicker;
