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

const TimePicker = ({ visible, onClose, onSelectTime, selectedTime, minTime }) => {
  const [hours, setHours] = useState(selectedTime ? parseInt(selectedTime.split(':')[0]) : 9);
  const [minutes, setMinutes] = useState(selectedTime ? parseInt(selectedTime.split(':')[1]) : 0);

  const minTimeObj = minTime ? new Date(`2000-01-01T${minTime}`) : new Date('2000-01-01T08:00:00');
  const maxTimeObj = new Date('2000-01-01T18:00:00'); // Hasta las 6 PM

  const generateHours = () => {
    const hoursList = [];
    for (let i = 8; i <= 18; i++) {
      hoursList.push(i);
    }
    return hoursList;
  };

  const generateMinutes = () => {
    return [0, 15, 30, 45]; // Intervalos de 15 minutos
  };

  const handleConfirm = () => {
    const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    onSelectTime(timeString);
    onClose();
  };

  const isTimeDisabled = (hour, minute) => {
    const timeObj = new Date(`2000-01-01T${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`);
    return timeObj < minTimeObj || timeObj > maxTimeObj;
  };

  const renderTimeSelector = () => (
    <View style={styles.timeSelector}>
      {/* Hours */}
      <View style={styles.timeColumn}>
        <Text style={styles.columnTitle}>Hora</Text>
        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          {generateHours().map((hour) => (
            <TouchableOpacity
              key={hour}
              style={[
                styles.timeOption,
                hours === hour && styles.selectedTimeOption,
                isTimeDisabled(hour, minutes) && styles.disabledTimeOption
              ]}
              onPress={() => setHours(hour)}
              disabled={isTimeDisabled(hour, minutes)}
            >
              <Text style={[
                styles.timeOptionText,
                hours === hour && styles.selectedTimeOptionText,
                isTimeDisabled(hour, minutes) && styles.disabledTimeOptionText
              ]}>
                {hour.toString().padStart(2, '0')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Minutes */}
      <View style={styles.timeColumn}>
        <Text style={styles.columnTitle}>Minutos</Text>
        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          {generateMinutes().map((minute) => (
            <TouchableOpacity
              key={minute}
              style={[
                styles.timeOption,
                minutes === minute && styles.selectedTimeOption,
                isTimeDisabled(hours, minute) && styles.disabledTimeOption
              ]}
              onPress={() => setMinutes(minute)}
              disabled={isTimeDisabled(hours, minute)}
            >
              <Text style={[
                styles.timeOptionText,
                minutes === minute && styles.selectedTimeOptionText,
                isTimeDisabled(hours, minute) && styles.disabledTimeOptionText
              ]}>
                {minute.toString().padStart(2, '0')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.timePickerContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Seleccionar Hora</Text>
            <View style={styles.placeholder} />
          </View>

          {/* Selected Time Display */}
          <View style={styles.selectedTimeContainer}>
            <Text style={styles.selectedTimeText}>
              {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}
            </Text>
          </View>

          {/* Time Selector */}
          {renderTimeSelector()}

          {/* Info */}
          <View style={styles.infoContainer}>
            <Text style={styles.infoText}>
              🕐 Horario de atención: 8:00 AM - 6:00 PM
            </Text>
            <Text style={styles.infoText}>
              ⏰ Intervalos de 15 minutos
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleConfirm} style={styles.confirmButton}>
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
  timePickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    width: width * 0.85,
    maxWidth: 350,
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
  selectedTimeContainer: {
    backgroundColor: '#3498db',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  selectedTimeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  timeSelector: {
    flexDirection: 'row',
    height: 200,
    marginBottom: 20,
  },
  timeColumn: {
    flex: 1,
    marginHorizontal: 5,
  },
  columnTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 10,
  },
  scrollContainer: {
    flex: 1,
  },
  timeOption: {
    padding: 15,
    marginVertical: 2,
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  selectedTimeOption: {
    backgroundColor: '#3498db',
  },
  disabledTimeOption: {
    backgroundColor: '#ecf0f1',
    opacity: 0.5,
  },
  timeOptionText: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '600',
  },
  selectedTimeOptionText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  disabledTimeOptionText: {
    color: '#bdc3c7',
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
  confirmButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default TimePicker;



