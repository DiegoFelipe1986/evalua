# Backend - Evalua

Backend de la aplicación de gestión de cursos y estudiantes construido con NestJS para la prueba técnica.

## 🎯 Funcionalidades

- **Gestión de Cursos**: CRUD completo para cursos
- **Gestión de Estudiantes**: CRUD completo para estudiantes
- **Índice de Diversidad**: Cálculo automático basado en dominios de email
- **Validaciones**: Validación de datos con class-validator
- **Base de Datos**: PostgreSQL con TypeORM

## 🚀 Configuración

1. Copia el archivo `.env.example` a `.env` y configura las variables necesarias:
```bash
cp .env.example .env
```

2. Instala las dependencias:
```bash
npm install
```

3. Ejecuta el servidor en modo desarrollo:
```bash
npm run start:dev
```

## 📁 Estructura del proyecto

```
src/
├── app.controller.ts    # Controlador principal
├── app.module.ts        # Módulo principal
├── app.service.ts       # Servicio principal
├── main.ts             # Punto de entrada de la aplicación
├── auth/               # Módulo de autenticación
├── users/              # Módulo de usuarios
├── database/           # Configuración de base de datos
└── common/             # Utilidades comunes
```

## 🔗 API Endpoints

### Cursos
- `GET /api/courses` - Listar todos los cursos
- `POST /api/courses` - Crear nuevo curso
- `GET /api/courses/:id` - Obtener curso por ID
- `PATCH /api/courses/:id` - Actualizar curso
- `DELETE /api/courses/:id` - Eliminar curso
- `GET /api/courses/:id/diversity` - Obtener estadísticas de diversidad del curso

### Estudiantes
- `GET /api/students` - Listar todos los estudiantes
- `GET /api/students?courseId=:id` - Listar estudiantes por curso
- `POST /api/students` - Crear nuevo estudiante
- `GET /api/students/:id` - Obtener estudiante por ID
- `PATCH /api/students/:id` - Actualizar estudiante
- `DELETE /api/students/:id` - Eliminar estudiante
- `GET /api/students/diversity` - Obtener estadísticas de diversidad global

### Gestión de Estudiantes en Cursos
- `POST /api/courses/:id/students/:studentId` - Añadir estudiante a curso
- `DELETE /api/courses/:id/students/:studentId` - Remover estudiante de curso

## 🛠️ Tecnologías

- **NestJS** - Framework de Node.js
- **TypeORM** - ORM para base de datos
- **PostgreSQL** - Base de datos
- **JWT** - Autenticación
- **Passport** - Estrategias de autenticación
- **Class Validator** - Validación de datos
- **Bcrypt** - Encriptación de contraseñas

## 📜 Scripts disponibles

- `npm run start` - Ejecutar en producción
- `npm run start:dev` - Ejecutar en desarrollo
- `npm run start:debug` - Ejecutar en modo debug
- `npm run build` - Compilar el proyecto
- `npm run test` - Ejecutar tests
- `npm run test:e2e` - Ejecutar tests e2e

## 🔧 Configuración de Base de Datos

Asegúrate de tener PostgreSQL instalado y configurado. Las variables de entorno necesarias están en el archivo `.env.example`.

## 📚 Documentación

- [NestJS Documentation](https://docs.nestjs.com)
- [TypeORM Documentation](https://typeorm.io)