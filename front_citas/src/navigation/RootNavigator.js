import React, { useContext } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import AuthStack from './AuthStack';
import AdminStack from './AdminStack';
import MedicoStack from './MedicoStack';
import PacienteStack from './PacienteStack';

const RootNavigator = () => {
  const { user, loading } = useContext(AuthContext);

  console.log('=== ROOTNAVIGATOR ===');
  console.log('Loading:', loading);
  console.log('User:', user);
  console.log('User role:', user?.role);

  if (loading) {
    console.log('Mostrando loading...');
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  if (!user) {
    console.log('No hay usuario, mostrando AuthStack');
    return <AuthStack />;
  }

  console.log('Usuario encontrado, navegando según rol:', user.role);
  switch (user.role) {
    case 'ADMIN':
      console.log('Navegando a AdminStack');
      return <AdminStack />;
    case 'MEDICO':
      console.log('Navegando a MedicoStack');
      return <MedicoStack />;
    case 'PACIENTE':
      console.log('Navegando a PacienteStack');
      return <PacienteStack />;
    default:
      console.log('Rol no reconocido, volviendo a AuthStack');
      return <AuthStack />;
  }
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
});

export default RootNavigator;
