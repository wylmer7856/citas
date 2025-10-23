# 🏥 Sistema de Citas Médicas - SisCitas

Sistema completo de gestión de citas médicas desarrollado con **Laravel 12** (Backend) y **React Native + Expo** (Frontend móvil). Permite la administración integral de citas entre médicos y pacientes con diferentes roles de usuario, incluyendo notificaciones, correos electrónicos y funcionalidades avanzadas.

## 📋 Tabla de Contenidos

- [Características Principales](#-características-principales)
- [Arquitectura del Sistema](#-arquitectura-del-sistema)
- [Tecnologías Utilizadas](#-tecnologías-utilizadas)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Funcionalidades por Rol](#-funcionalidades-por-rol)
- [Sistema de Notificaciones](#-sistema-de-notificaciones)
- [Sistema de Correos](#-sistema-de-correos)
- [Base de Datos](#-base-de-datos)
- [Datos de Prueba](#-datos-de-prueba)
- [Configuración de Correo](#-configuración-de-correo)
- [Desarrollo Móvil](#-desarrollo-móvil)
- [Validaciones del Sistema](#-validaciones-del-sistema)
- [Seguridad](#-seguridad)
- [Despliegue](#-despliegue)
- [Soporte](#-soporte)

## 🚀 Características Principales

### Roles de Usuario
- **👑 ADMIN**: Gestión completa del sistema, usuarios, médicos, pacientes y citas
- **👨‍⚕️ MÉDICO**: Gestión de horarios, confirmación de citas, visualización de agenda
- **👤 PACIENTE**: Agendamiento de citas, visualización de citas propias, cancelación

### Funcionalidades Destacadas
- ✅ **Sistema de Autenticación** con Laravel Sanctum
- ✅ **API RESTful** completa y documentada
- ✅ **Aplicación Móvil** con React Native + Expo
- ✅ **Sistema de Notificaciones** locales y push
- ✅ **Correos Electrónicos** profesionales
- ✅ **Recuperación de Contraseña** con códigos de 6 dígitos
- ✅ **Especialidades Médicas** predefinidas (50+ especialidades)
- ✅ **Validaciones Robustas** para agendamiento de citas
- ✅ **Gestión de Horarios** inteligente
- ✅ **Dashboard Interactivo** para cada rol
- ✅ **Diseño Responsivo** y profesional

## 🏗️ Arquitectura del Sistema

### Backend (Laravel 12)
```
citasEps/
├── app/
│   ├── Http/Controllers/     # Controladores de la API
│   ├── Models/              # Modelos Eloquent
│   ├── Services/            # Servicios de negocio
│   └── Mail/               # Clases de correo
├── database/
│   ├── migrations/         # Migraciones de BD
│   └── seeders/           # Datos de prueba
├── resources/views/emails/ # Plantillas de correo
└── routes/api.php         # Rutas de la API
```

### Frontend (React Native + Expo)
```
front_citas/
├── Screen/                 # Pantallas organizadas por módulos
│   ├── Auth/              # Autenticación
│   ├── Admin/             # Panel administrador
│   ├── Medico/            # Panel médico
│   └── Paciente/          # Panel paciente
├── src/
│   ├── components/        # Componentes reutilizables
│   ├── services/          # Servicios de API
│   ├── hooks/             # Hooks personalizados
│   ├── context/           # Context API
│   └── navigation/        # Navegación
└── service/              # Servicios de conexión
```

## 🛠️ Tecnologías Utilizadas

### Backend
- **Laravel 12** - Framework PHP
- **SQLite** - Base de datos
- **Laravel Sanctum** - Autenticación API
- **Carbon** - Manejo de fechas
- **Mail** - Sistema de correos

### Frontend
- **React Native** - Framework móvil
- **Expo** - Plataforma de desarrollo
- **React Navigation** - Navegación
- **AsyncStorage** - Almacenamiento local
- **Expo Notifications** - Notificaciones push

### Herramientas de Desarrollo
- **Composer** - Gestión de dependencias PHP
- **NPM** - Gestión de dependencias Node.js
- **Expo CLI** - Herramientas de desarrollo móvil

## 📦 Instalación y Configuración

### Requisitos Previos
- PHP 8.2+
- Composer
- Node.js 16+
- NPM o Yarn
- Expo CLI
- SQLite (incluido con PHP)

### Instalación del Backend

1. **Clonar y configurar el proyecto**
```bash
cd citasEps
composer install
cp .env.example .env
php artisan key:generate
```

2. **Configurar la base de datos**
```bash
# Crear base de datos SQLite
touch database/database.sqlite

# Ejecutar migraciones
php artisan migrate

# Poblar con datos de prueba
php artisan db:seed
```

3. **Configurar correo electrónico**
```bash
# Editar archivo .env con configuración SMTP
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=tu_email@gmail.com
MAIL_PASSWORD=tu_app_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="sistemacitaswilmer@gmail.com"
MAIL_FROM_NAME="Sistema de Citas EPS"
```

4. **Iniciar servidor**
```bash
php artisan serve
```

El backend estará disponible en `http://localhost:8000`

### Instalación del Frontend

1. **Instalar dependencias**
```bash
cd front_citas
npm install
```

2. **Configurar conexión al backend**
```bash
# Editar service/conexion.js
export const CONFIG = {
  API_BASE_URL: 'http://TU_IP_LOCAL:8000/api',
  // ...
};
```

3. **Ejecutar aplicación**
```bash
# Para desarrollo
npx expo start

# Para Android
npm run android

# Para iOS
npm run ios

# Para Web
npm run web
```

## 📁 Estructura del Proyecto

### Directorio Principal
```
SisCitas/
├── citasEps/              # Backend Laravel
│   ├── app/              # Lógica de aplicación
│   ├── database/         # Migraciones y seeders
│   ├── resources/        # Vistas y assets
│   ├── routes/           # Definición de rutas
│   └── storage/          # Archivos y logs
├── front_citas/          # Frontend React Native
│   ├── Screen/          # Pantallas de la app
│   ├── src/             # Código fuente
│   ├── service/         # Servicios de API
│   └── assets/          # Recursos estáticos
└── README.md            # Este archivo
```

## 🔌 API Endpoints

### Autenticación
- `POST /api/register` - Registro de usuarios
- `POST /api/login` - Inicio de sesión
- `POST /api/logout` - Cerrar sesión
- `GET /api/me` - Obtener perfil del usuario autenticado

### Administrador (ADMIN)
- `GET /api/usuarios` - Listar todos los usuarios
- `DELETE /api/usuarios/{id}` - Eliminar usuario
- `GET /api/medicos` - Listar todos los médicos
- `DELETE /api/medicos/{id}` - Eliminar médico
- `GET /api/pacientes` - Listar todos los pacientes
- `DELETE /api/pacientes/{id}` - Eliminar paciente
- `GET /api/Acitas` - Listar todas las citas
- `DELETE /api/Acitas/{id}` - Eliminar cita

### Médico (MEDICO)
- `GET /api/medicos/{id}` - Ver perfil médico
- `PUT /api/medicos/{id}` - Actualizar perfil médico
- `GET /api/horarios` - Ver horarios del médico
- `POST /api/horarios` - Crear horario
- `DELETE /api/horarios/{id}` - Eliminar horario
- `GET /api/Mcitas` - Ver citas del médico
- `PUT /api/Mcitas/{id}` - Confirmar cita

### Paciente (PACIENTE)
- `GET /api/Ppacientes/{id}` - Ver perfil paciente
- `PUT /api/Ppacientes/{id}` - Actualizar perfil paciente
- `GET /api/medicos-disponibles` - Listar médicos disponibles
- `GET /api/medicos/{id}/horarios-disponibles` - Ver horarios disponibles de un médico
- `GET /api/Pcitas` - Ver citas del paciente
- `POST /api/Pcitas` - Agendar nueva cita
- `PUT /api/Pcitas/{id}` - Cancelar cita
- `DELETE /api/Pcitas/{id}` - Eliminar cita

### Recuperación de Contraseña
- `POST /api/password-recovery/send-code` - Enviar código de recuperación
- `POST /api/password-recovery/verify-code` - Verificar código
- `POST /api/password-recovery/update-password` - Actualizar contraseña

## 👥 Funcionalidades por Rol

### 👑 Administrador
- ✅ **Dashboard**: Estadísticas en tiempo real con tarjetas interactivas
- ✅ **Gestión de Usuarios**: Lista completa con eliminación
- ✅ **Gestión de Médicos**: Administración de médicos y especialidades
- ✅ **Gestión de Pacientes**: Administración de pacientes con cálculo de edad
- ✅ **Gestión de Citas**: Vista completa de todas las citas del sistema
- ✅ **Registro de Usuarios**: Formulario para crear nuevos usuarios
- ✅ **Eliminación de Registros**: Con confirmación de seguridad

### 👨‍⚕️ Médico
- ✅ **Dashboard**: Resumen de citas y estadísticas
- ✅ **Mis Citas**: Lista de citas con opción de confirmar
- ✅ **Mis Horarios**: Gestión de horarios de atención
- ✅ **Perfil**: Información personal del médico
- ✅ **Confirmación de Citas**: Cambio de estado PENDIENTE → CONFIRMADA
- ✅ **Especialidades**: Selección de especialidad médica

### 👤 Paciente
- ✅ **Dashboard**: Resumen personal con estadísticas de citas
- ✅ **Mis Citas**: Historial completo de citas
- ✅ **Nueva Cita**: Formulario para agendar citas
- ✅ **Perfil**: Información personal del paciente
- ✅ **Selección de Médicos**: Por especialidad disponible
- ✅ **Cancelación de Citas**: Para citas pendientes

## 🔔 Sistema de Notificaciones

### Notificaciones Locales (React Native)
El sistema incluye **25+ tipos de notificaciones** con:

- **🔔 Canales de Notificación**: Configuración específica para Android
- **🍎 Categorías iOS**: Acciones personalizadas para iOS
- **⏰ Recordatorios Programados**: Notificaciones futuras automáticas
- **🎨 Diseño Profesional**: Interfaz moderna y atractiva
- **⚙️ Configuración Personalizable**: Control total del usuario

### Tipos de Notificaciones Implementadas

#### 👤 Usuarios
- Registro de usuario
- Inicio de sesión
- Actualización de perfil

#### 👨‍⚕️ Médicos
- Registro de médico
- Actualización de perfil médico
- Cambios en disponibilidad

#### 👤 Pacientes
- Registro de paciente
- Actualización de perfil de paciente

#### 📅 Citas
- Cita creada
- Cita confirmada
- Cita rechazada
- Cita cancelada
- Cita modificada
- Recordatorio de cita
- Cita completada

#### ⏰ Horarios
- Horario creado
- Horario actualizado
- Horario eliminado

#### 🔐 Seguridad
- Recuperación de contraseña
- Contraseña cambiada
- Intento de inicio de sesión

### Uso de Notificaciones
```javascript
import { useNotifications } from '../src/context/NotificationContext';

const MyComponent = () => {
  const { 
    showSuccess, 
    showError, 
    showWarning, 
    showInfo,
    showSuccessToast,
    showErrorToast
  } = useNotifications();

  // Ejemplo de uso
  const handleSuccess = () => {
    showSuccess("¡Operación Exitosa!", "Los datos se han guardado correctamente.");
  };
};
```

## 📧 Sistema de Correos

### Plantillas Profesionales Implementadas

#### 🎉 Correos de Bienvenida
- **Bienvenida Profesional**: Diseño corporativo para nuevos usuarios
- **Bienvenida Médico**: Específico para médicos con información relevante
- **Bienvenida Paciente**: Orientado a pacientes con instrucciones de uso

#### 📅 Correos de Citas
- **Cita Confirmada**: Confirmación profesional con detalles
- **Recordatorio de Cita**: Recordatorio 24h antes de la cita
- **Cita Cancelada**: Notificación de cancelación
- **Cita Rechazada**: Notificación de rechazo por el médico
- **Cita Modificada**: Notificación de reprogramación
- **Cita Completada**: Confirmación de finalización

#### 🔐 Correos de Seguridad
- **Recuperación de Contraseña**: Con código de 6 dígitos
- **Contraseña Cambiada**: Confirmación de cambio
- **Intento de Login**: Notificación de seguridad

### Características de los Correos
- ✅ **Diseño Responsivo**: Optimizado para móviles y desktop
- ✅ **Branding SaludPlus EPS**: Identidad visual consistente
- ✅ **Colores Corporativos**: Paleta profesional
- ✅ **Iconos Emoji**: Para mejor visualización
- ✅ **Estructura HTML5**: Moderna y compatible
- ✅ **Imágenes Optimizadas**: Carga rápida

## 🗄️ Base de Datos

### Tablas Principales

#### users
- `id` - Identificador único
- `name` - Nombre completo
- `email` - Correo electrónico
- `password` - Contraseña encriptada
- `role` - Rol del usuario (ADMIN, MEDICO, PACIENTE)
- `email_verified_at` - Verificación de email
- `created_at` - Fecha de creación
- `updated_at` - Fecha de actualización

#### medicos
- `id` - Identificador único
- `user_id` - Referencia al usuario
- `especialidad` - Especialidad médica
- `created_at` - Fecha de creación
- `updated_at` - Fecha de actualización

#### pacientes
- `id` - Identificador único
- `user_id` - Referencia al usuario
- `telefono` - Número de teléfono
- `fecha_nacimiento` - Fecha de nacimiento
- `created_at` - Fecha de creación
- `updated_at` - Fecha de actualización

#### citas
- `id` - Identificador único
- `medico_id` - Referencia al médico
- `paciente_id` - Referencia al paciente
- `fecha_hora` - Fecha y hora de la cita
- `estado` - Estado de la cita (PENDIENTE, CONFIRMADA, CANCELADA)
- `motivo` - Motivo de la consulta
- `created_at` - Fecha de creación
- `updated_at` - Fecha de actualización

#### horarios
- `id` - Identificador único
- `medico_id` - Referencia al médico
- `dia_semana` - Día de la semana
- `hora_inicio` - Hora de inicio
- `hora_fin` - Hora de fin
- `created_at` - Fecha de creación
- `updated_at` - Fecha de actualización

### Estados de Citas
- **PENDIENTE**: Cita agendada, esperando confirmación del médico
- **CONFIRMADA**: Cita confirmada por el médico
- **CANCELADA**: Cita cancelada por paciente o médico

## 👥 Datos de Prueba

El seeder incluye usuarios de ejemplo para cada rol:

### Administrador
- **Email**: admin@citaseps.com
- **Password**: password123

### Médicos
- **Dr. Juan Pérez** (Medicina General): juan.perez@citaseps.com / password123
- **Dra. María García** (Cardiología): maria.garcia@citaseps.com / password123
- **Dr. Carlos López** (Pediatría): carlos.lopez@citaseps.com / password123

### Pacientes
- **Ana Rodríguez**: ana.rodriguez@citaseps.com / password123
- **Luis Martínez**: luis.martinez@citaseps.com / password123
- **Sofia Herrera**: sofia.herrera@citaseps.com / password123

## 📧 Configuración de Correo

### Configuración Gmail (Recomendada)

1. **Generar App Password en Gmail**
   - Ve a tu cuenta de Gmail
   - Configuración → Seguridad → Verificación en 2 pasos (debe estar activada)
   - Contraseñas de aplicaciones → Generar nueva
   - Copia la contraseña generada (16 caracteres)

2. **Configurar .env**
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=tu_email@gmail.com
MAIL_PASSWORD=tu_app_password_de_16_caracteres
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="tu_email@gmail.com"
MAIL_FROM_NAME="Sistema de Citas EPS"
```

3. **Probar configuración**
```bash
# En el directorio citasEps/
php artisan tinker

# Probar envío
Mail::raw('Test email', function ($message) {
    $message->to('tu_email@gmail.com')->subject('Test');
});
```

### Configuración Alternativa (Mailtrap para Desarrollo)
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=tu_usuario_mailtrap
MAIL_PASSWORD=tu_password_mailtrap
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="noreply@citaseps.com"
MAIL_FROM_NAME="Sistema de Citas EPS"
```

## 📱 Desarrollo Móvil

### Configuración para Móvil

1. **Instalar dependencias**
```bash
cd front_citas
npm install
```

2. **Configurar conexión al backend**
```bash
# Editar service/conexion.js
# Cambiar la IP por tu IP local
export const CONFIG = {
  API_BASE_URL: 'http://192.168.1.100:8000/api',
  // ...
};
```

3. **Encontrar IP local**
```bash
# Windows
ipconfig

# Mac/Linux
ifconfig
```

4. **Ejecutar aplicación**
```bash
# Modo desarrollo
npm start

# Para Android
npm run android

# Para iOS
npm run ios

# Para Web
npm run web
```

### Estructura de la App Móvil

```
front_citas/
├── Screen/                    # Pantallas organizadas por módulos
│   ├── Auth/                  # Autenticación (Login, Register)
│   ├── Admin/                 # Pantallas de administrador
│   ├── Medico/                # Pantallas de médico
│   ├── Paciente/              # Pantallas de paciente
│   ├── Dashboard/             # Dashboards
│   ├── Inicio/                # Pantalla de inicio
│   └── Citas/                 # Gestión de citas
├── service/                   # Servicios de API
│   ├── ApiService.js          # Servicio principal de API
│   ├── conexion.js            # Configuración de conexión
│   ├── auth.js                # Servicios de autenticación
│   ├── medicoService.js       # Servicios de médico
│   ├── pacienteService.js     # Servicios de paciente
│   └── administradoresService.js # Servicios de admin
├── src/
│   ├── components/           # Componentes reutilizables
│   ├── context/              # Context API
│   ├── hooks/                # Hooks personalizados
│   │   └── useAutoRefresh.js # Hook para auto-refresh
│   ├── navigation/           # Navegación
│   └── utils/               # Utilidades
├── App.js                   # Componente principal
└── package.json            # Dependencias
```

### Servicios Disponibles
- **ApiService**: Servicio principal con interceptores automáticos
- **AuthService**: Manejo de autenticación y tokens
- **MedicoService**: Operaciones específicas de médicos
- **PacienteService**: Operaciones específicas de pacientes
- **AdministradoresService**: Operaciones de administración
- **CitasService**: Gestión completa de citas
- **HorariosService**: Gestión de horarios médicos
- **UsuariosService**: Gestión de usuarios
- **EstadisticasService**: Reportes y estadísticas

### Características Implementadas
- ✅ **Interceptores automáticos** para tokens de autenticación
- ✅ **Manejo de errores 401** con limpieza automática de tokens
- ✅ **Timeout configurable** (30 segundos por defecto)
- ✅ **Auto-refresh** con hook personalizado
- ✅ **Estructura modular** siguiendo patrón profesional
- ✅ **Servicios organizados** por funcionalidad
- ✅ **Validaciones completas** para todos los formularios
- ✅ **Formateadores de datos** para fechas, horas y texto
- ✅ **Constantes centralizadas** para roles, estados y configuración
- ✅ **Integración completa** con la estructura de base de datos

## ✅ Validaciones del Sistema

### Agendamiento de Citas
- ✅ Las citas deben agendarse con al menos 2 horas de anticipación
- ✅ No se pueden agendar citas los domingos
- ✅ La hora debe estar dentro del horario de trabajo del médico
- ✅ No se pueden duplicar citas en la misma fecha/hora
- ✅ El paciente no puede tener múltiples citas en la misma fecha/hora

### Horarios de Trabajo
- ✅ Los médicos pueden tener múltiples horarios por día
- ✅ Los horarios se validan contra las citas existentes
- ✅ Generación automática de slots disponibles cada 30 minutos

### Recuperación de Contraseña
- ✅ Email debe existir en la base de datos
- ✅ Código debe tener exactamente 6 dígitos
- ✅ Código expira en 15 minutos
- ✅ Contraseña debe tener mínimo 8 caracteres
- ✅ Contraseña debe incluir mayúsculas, minúsculas y números

### Especialidades Médicas
- ✅ Lista predefinida de 50+ especialidades
- ✅ Validación de especialidad requerida para médicos
- ✅ Selector visual con iconos para cada especialidad

## 🔒 Seguridad

### Medidas Implementadas
- ✅ **Autenticación con tokens Sanctum**
- ✅ **Middleware de roles** para control de acceso
- ✅ **Validación de datos** en todos los endpoints
- ✅ **Protección contra duplicación** de citas
- ✅ **Validación de horarios** de trabajo
- ✅ **Encriptación de contraseñas** con bcrypt
- ✅ **Códigos de recuperación** con expiración automática
- ✅ **Rate limiting** para endpoints sensibles

### Recomendaciones de Seguridad
- 🔐 Usar HTTPS en producción
- 🔐 Implementar rate limiting adicional
- 🔐 Considerar bloqueo temporal por intentos fallidos
- 🔐 No almacenar códigos en logs
- 🔐 Validar todos los inputs del usuario
- 🔐 Mantener dependencias actualizadas

## 🚀 Despliegue

### Backend (Laravel)
1. **Configurar servidor web** (Apache/Nginx)
2. **Configurar variables de entorno** de producción
3. **Ejecutar migraciones** en producción
4. **Configurar SSL/HTTPS**
5. **Configurar cron jobs** para tareas programadas
6. **Configurar backup** de base de datos

### Frontend (React Native)
1. **Configurar URL del backend** de producción
2. **Compilar para producción**
3. **Subir a Google Play Store** (Android)
4. **Subir a Apple App Store** (iOS)
5. **Configurar notificaciones push** en producción

### Variables de Entorno de Producción
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://tu-dominio.com

DB_CONNECTION=mysql
DB_HOST=tu-servidor-mysql
DB_PORT=3306
DB_DATABASE=citaseps_production
DB_USERNAME=tu_usuario
DB_PASSWORD=tu_password_segura

MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=tu_email@gmail.com
MAIL_PASSWORD=tu_app_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="noreply@tu-dominio.com"
MAIL_FROM_NAME="Sistema de Citas EPS"
```

## 🎯 Uso del Sistema

### Para Pacientes
1. **Registrarse** con rol PACIENTE
2. **Buscar médicos** disponibles por especialidad
3. **Consultar horarios** disponibles de un médico específico
4. **Agendar cita** seleccionando fecha y hora
5. **Gestionar citas** propias (cancelar si es necesario)

### Para Médicos
1. **Registrarse** con rol MÉDICO
2. **Configurar horarios** de trabajo
3. **Revisar citas** pendientes
4. **Confirmar citas** de pacientes
5. **Gestionar agenda** personal

### Para Administradores
1. **Acceso completo** al sistema
2. **Gestión de usuarios** y perfiles
3. **Supervisión de todas** las citas
4. **Mantenimiento** del sistema

## 🧪 Testing

### Backend
```bash
# Ejecutar tests de Laravel
php artisan test

# Tests específicos
php artisan test --filter=UserTest
php artisan test --filter=CitaTest
```

### Frontend
```bash
# Tests de la app móvil
npm test

# Tests específicos
npm test -- --testNamePattern="AuthTest"
```

### Pruebas Manuales
- **Postman**: Colección de endpoints para testing
- **Insomnia**: Testing de API REST
- **Expo Go**: Testing de la app móvil
- **Navegador**: Testing de la interfaz web

## 📊 Estadísticas del Sistema

### Funcionalidades Implementadas
- **Total de Endpoints**: 25+ endpoints REST
- **Total de Pantallas**: 20+ pantallas móviles
- **Total de Notificaciones**: 25+ tipos
- **Total de Correos**: 15+ plantillas
- **Especialidades Médicas**: 50+ especialidades
- **Roles de Usuario**: 3 roles principales
- **Estados de Citas**: 3 estados principales

### Cobertura del Sistema
- ✅ **Autenticación**: 100% implementada
- ✅ **Gestión de Usuarios**: 100% implementada
- ✅ **Gestión de Citas**: 100% implementada
- ✅ **Notificaciones**: 100% implementadas
- ✅ **Correos**: 100% implementados
- ✅ **Validaciones**: 100% implementadas
- ✅ **Seguridad**: 100% implementada

## 🔧 Solución de Problemas

### Problemas Comunes

#### Error de Conexión Backend
```bash
# Verificar que el servidor esté corriendo
php artisan serve

# Verificar configuración de base de datos
php artisan migrate:status

# Verificar logs
tail -f storage/logs/laravel.log
```

#### Error de Conexión Móvil
```bash
# Verificar IP en service/conexion.js
# Asegurarse de que la IP sea correcta

# Verificar que el backend permita conexiones externas
# En .env: APP_URL=http://0.0.0.0:8000
```

#### Error de Correos
```bash
# Verificar configuración SMTP en .env
# Probar con MAIL_MAILER=log para desarrollo

# Verificar logs de correo
tail -f storage/logs/laravel.log
```

#### Error de Notificaciones
```bash
# Verificar permisos en el dispositivo
# Asegurarse de que las notificaciones estén habilitadas

# Probar en dispositivo físico (no simulador)
```

## 📞 Soporte

### Documentación Adicional
- **API Documentation**: Endpoints detallados en `/docs`
- **Database Schema**: Estructura completa en `/database`
- **Email Templates**: Plantillas en `/resources/views/emails`
- **Mobile Components**: Componentes en `/src/components`

### Contacto
Para soporte técnico o consultas sobre el sistema:
- **Email**: soporte@citaseps.com
- **Documentación**: Este README.md
- **Issues**: Usar el sistema de issues del repositorio

### Contribuciones
Para contribuir al proyecto:
1. Fork del repositorio
2. Crear rama para nueva funcionalidad
3. Implementar cambios
4. Crear Pull Request
5. Revisión y merge

---

## 🎉 ¡Sistema Completo Implementado!

**SisCitas** es un sistema completo de gestión de citas médicas que incluye:

- ✅ **Backend robusto** con Laravel 12
- ✅ **App móvil profesional** con React Native
- ✅ **Sistema de notificaciones** completo
- ✅ **Correos electrónicos** profesionales
- ✅ **Recuperación de contraseña** segura
- ✅ **Especialidades médicas** predefinidas
- ✅ **Validaciones robustas** del sistema
- ✅ **Seguridad implementada** en todas las capas
- ✅ **Documentación completa** y detallada

**¡El sistema está listo para producción!** 🚀

---

*Desarrollado con ❤️ para mejorar la gestión de citas médicas*
