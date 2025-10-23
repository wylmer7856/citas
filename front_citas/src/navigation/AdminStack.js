import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Dashboard from '../../Screen/Admin/Dashboard';
import UsuariosScreen from '../../Screen/Admin/UsuariosScreen';
import MedicosScreen from '../../Screen/Admin/MedicosScreen';
import PacientesScreen from '../../Screen/Admin/PacientesScreen';
import CitasScreen from '../../Screen/Admin/CitasScreen';
import RegisterUserScreen from '../../Screen/Admin/RegisterUserScreen';
import RegisterAdminScreen from '../../Screen/Admin/RegisterAdminScreen';
import ReportesScreen from '../../Screen/Admin/ReportesScreen';

const Stack = createNativeStackNavigator();

const AdminStack = () => (
  <Stack.Navigator initialRouteName="Dashboard" screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Dashboard" component={Dashboard} />
    <Stack.Screen name="UsuariosScreen" component={UsuariosScreen} />
    <Stack.Screen name="MedicosScreen" component={MedicosScreen} />
    <Stack.Screen name="PacientesScreen" component={PacientesScreen} />
    <Stack.Screen name="CitasScreen" component={CitasScreen} />
    <Stack.Screen name="RegisterUserScreen" component={RegisterUserScreen} />
    <Stack.Screen name="RegisterAdminScreen" component={RegisterAdminScreen} />
    <Stack.Screen name="ReportesScreen" component={ReportesScreen} />
  </Stack.Navigator>
);

export default AdminStack;