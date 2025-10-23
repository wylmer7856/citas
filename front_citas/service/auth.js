import { ApiService } from './ApiService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiUrl } from './conexion';

// 🔐 Login: recibe email y password, devuelve { token, user }
export const login = async (data) => {
  try {
    console.log('Iniciando login con:', { email: data.email });
    console.log('URL del endpoint:', getApiUrl('/login'));
    
    const response = await fetch(getApiUrl('/login'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(data),
    });

    console.log('Status de respuesta:', response.status);
    console.log('Headers de respuesta:', response.headers);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Error del servidor:', errorText);
      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    const responseData = await response.json();
    console.log('Datos de respuesta completos:', responseData);
    
    // Extraer token y usuario de la respuesta
    let token, user;
    
    console.log('Analizando estructura de respuesta...');
    console.log('responseData.token:', responseData.token);
    console.log('responseData.access_token:', responseData.access_token);
    console.log('responseData.user:', responseData.user);
    
    if (responseData.token) {
      token = responseData.token;
      user = responseData.user;
      console.log('Usando token estándar');
    } else if (responseData.access_token) {
      token = responseData.access_token;
      user = responseData.user;
      console.log('Usando access_token');
    } else {
      console.log('Respuesta completa del servidor:', responseData);
      throw new Error('No se encontró token en la respuesta del servidor');
    }

    // Si no tenemos el usuario, usar datos básicos
    if (!user) {
      console.log('No se encontró usuario en la respuesta, creando usuario básico');
      user = { 
        email: data.email,
        name: data.email.split('@')[0], // Usar email como nombre por defecto
        role: 'PACIENTE' // Rol por defecto
      };
    } else {
      console.log('Usuario encontrado en respuesta:', user);
    }

    console.log('Login exitoso, retornando:', { 
      token: token ? token.substring(0, 10) + '...' : 'NO_TOKEN', 
      user: { ...user, role: user.role } 
    });
    return { token, user };
  } catch (error) {
    console.error('Error en login:', error);
    throw error;
  }
};

// 🆕 Registro
export const register = async (data) => {
  try {
    console.log('Iniciando registro con:', { email: data.email, role: data.role });
    
    const response = await fetch(getApiUrl('/register'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(data),
    });

    console.log('Status de respuesta:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Error del servidor:', errorText);
      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    const responseData = await response.json();
    console.log('Registro exitoso:', responseData);
    
    return responseData;
  } catch (error) {
    console.error('Error en registro:', error);
    throw error;
  }
};

// 🚪 Logout
export const logout = async () => {
  return await ApiService.post('/logout');
};

// 👤 Obtener perfil actual
export const getMe = async () => {
  return await ApiService.get('/me');
};

// ✏️ Actualizar perfil
export const updateMe = async (data) => {
  return await ApiService.put('/me', data);
};
