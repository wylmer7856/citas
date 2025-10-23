import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

const DateOfBirthPicker = ({ visible, onClose, onSelectDate, selectedDate, maxDate }) => {
  const [currentYear, setCurrentYear] = useState(selectedDate ? new Date(selectedDate).getFullYear() : 1990);
  const [currentMonth, setCurrentMonth] = useState(selectedDate ? new Date(selectedDate).getMonth() : 0);
  const [currentDay, setCurrentDay] = useState(selectedDate ? new Date(selectedDate).getDate() : 1);
  
  const maxDateObj = maxDate ? new Date(maxDate) : new Date();
  const minYear = 1900;
  const maxYear = maxDateObj.getFullYear();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const generateYears = () => {
    const years = [];
    for (let year = maxYear; year >= minYear; year--) {
      years.push(year);
    }
    return years;
  };

  const generateDays = () => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const days = [];
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    return days;
  };

  const isDateValid = (year, month, day) => {
    const date = new Date(year, month, day);
    return date <= maxDateObj && date >= new Date(minYear, 0, 1);
  };

  const handleConfirm = () => {
    if (isDateValid(currentYear, currentMonth, currentDay)) {
      const selectedDateObj = new Date(currentYear, currentMonth, currentDay);
      // Enviar fecha local (YYYY-MM-DD) para evitar desfase por UTC
      const y = selectedDateObj.getFullYear();
      const m = String(selectedDateObj.getMonth() + 1).padStart(2, '0');
      const d = String(selectedDateObj.getDate()).padStart(2, '0');
      onSelectDate(`${y}-${m}-${d}`);
      onClose();
    }
  };

  const renderPicker = (title, data, selectedValue, onValueChange) => (
    <View style={styles.pickerColumn}>
      <Text style={styles.pickerTitle}>{title}</Text>
      <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
        {data.map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.pickerItem,
              selectedValue === item && styles.selectedPickerItem
            ]}
            onPress={() => onValueChange(item)}
          >
            <Text style={[
              styles.pickerItemText,
              selectedValue === item && styles.selectedPickerItemText
            ]}>
              {typeof item === 'string' ? item : item.toString()}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.pickerContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Seleccionar Fecha de Nacimiento</Text>
            <View style={styles.placeholder} />
          </View>

          {/* Selected Date Display */}
          <View style={styles.selectedDateContainer}>
            <Text style={styles.selectedDateText}>
              {currentDay} de {monthNames[currentMonth]} de {currentYear}
            </Text>
          </View>

          {/* Date Pickers */}
          <View style={styles.pickersContainer}>
            {renderPicker('Día', generateDays(), currentDay, setCurrentDay)}
            {renderPicker('Mes', monthNames, monthNames[currentMonth], (month) => 
              setCurrentMonth(monthNames.indexOf(month))
            )}
            {renderPicker('Año', generateYears(), currentYear, setCurrentYear)}
          </View>

          {/* Info */}
          <View style={styles.infoContainer}>
            <Text style={styles.infoText}>
              📅 Selecciona tu fecha de nacimiento
            </Text>
            <Text style={styles.infoText}>
              ⚠️ Debe ser anterior a hoy
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={handleConfirm} 
              style={[
                styles.confirmButton,
                !isDateValid(currentYear, currentMonth, currentDay) && styles.disabledButton
              ]}
              disabled={!isDateValid(currentYear, currentMonth, currentDay)}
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
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: width * 0.9,
    maxWidth: 400,
    maxHeight: '80%',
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
  selectedDateContainer: {
    backgroundColor: '#3498db',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  selectedDateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  pickersContainer: {
    flexDirection: 'row',
    height: 200,
    marginBottom: 20,
  },
  pickerColumn: {
    flex: 1,
    marginHorizontal: 5,
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 10,
  },
  pickerScroll: {
    flex: 1,
  },
  pickerItem: {
    padding: 15,
    marginVertical: 2,
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  selectedPickerItem: {
    backgroundColor: '#3498db',
  },
  pickerItemText: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '600',
  },
  selectedPickerItemText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  infoContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 12,
    color: '#7f8c8d',
    marginBottom: 5,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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

export default DateOfBirthPicker;


