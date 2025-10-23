import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const HorarioCard = ({ horario }) => (
  <View style={styles.card}>
    <Text style={styles.title}>🕒 {horario.dia} - {horario.hora_inicio} a {horario.hora_fin}</Text>
    <Text>Disponible: {horario.disponible ? 'Sí' : 'No'}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f3e5f5',
    padding: 12,
    marginVertical: 6,
    borderRadius: 10,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
});

export default HorarioCard;
