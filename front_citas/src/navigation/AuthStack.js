import { createNativeStackNavigator } from '@react-navigation/native-stack';
import InicioScreen from '../../Screen/Inicio/Inicio';
import LoginScreen from '../../Screen/Auth/LoginScreen';
import RegisterScreen from '../../Screen/Auth/RegisterScreen';
import RecuperarContrasenaScreen from '../../Screen/RecuperarContrasena';

const Stack = createNativeStackNavigator();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Inicio">
    <Stack.Screen name="Inicio" component={InicioScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="RecuperarContrasena" component={RecuperarContrasenaScreen} />
  </Stack.Navigator>
);

export default AuthStack;
