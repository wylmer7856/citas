/**
 * 🏥 COMPONENTE SELECTOR DE ESPECIALIDADES MÉDICAS
 * Componente reutilizable para seleccionar especialidades médicas
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native';
import { ESPECIALIDADES_MEDICAS, getEspecialidadByNombre } from '../constants/especialidadesMedicas';
import { colors } from '../theme/colors';

const EspecialidadSelector = ({ 
  especialidadActual = '', 
  onEspecialidadSelect, 
  placeholder = 'Selecciona una especialidad',
  style = {},
  disabled = false 
}) => {
  const [showModal, setShowModal] = useState(false);
  const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState(
    getEspecialidadByNombre(especialidadActual)
  );

  const handleEspecialidadSelect = (especialidad) => {
    setEspecialidadSeleccionada(especialidad);
    onEspecialidadSelect(especialidad);
    setShowModal(false);
  };

  const renderEspecialidadItem = ({ item }) => (
    <TouchableOpacity
      style={styles.especialidadItem}
      onPress={() => handleEspecialidadSelect(item)}
    >
      <Text style={styles.especialidadIcon}>{item.icono}</Text>
      <Text style={styles.especialidadNombre}>{item.nombre}</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <TouchableOpacity
        style={[styles.selector, style, disabled && styles.selectorDisabled]}
        onPress={() => !disabled && setShowModal(true)}
        disabled={disabled}
      >
        <View style={styles.selectorContent}>
          <Text style={styles.selectorLabel}>Especialidad:</Text>
          <Text style={styles.selectorValue}>
            {especialidadSeleccionada 
              ? `${especialidadSeleccionada.icono} ${especialidadSeleccionada.nombre}`
              : placeholder
            }
          </Text>
        </View>
        <Text style={styles.selectorArrow}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Seleccionar Especialidad</Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={ESPECIALIDADES_MEDICAS}
            keyExtractor={(item) => item.id}
            renderItem={renderEspecialidadItem}
            style={styles.especialidadesList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  selector: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorDisabled: {
    backgroundColor: colors.surface,
    opacity: 0.6,
  },
  selectorContent: {
    flex: 1,
  },
  selectorLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  selectorValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  selectorArrow: {
    fontSize: 16,
    color: colors.textSecondary,
    marginLeft: 10,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  modalCloseButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    color: colors.textWhite,
    fontSize: 16,
    fontWeight: 'bold',
  },
  especialidadesList: {
    flex: 1,
    padding: 20,
  },
  especialidadItem: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  especialidadIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  especialidadNombre: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
  },
});

export default EspecialidadSelector;


