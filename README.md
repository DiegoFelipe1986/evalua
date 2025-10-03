# Evalua

Aplicación full-stack para gestión de cursos y estudiantes con análisis de diversidad, construida con React (Frontend) y NestJS (Backend).

## Estructura del Proyecto

```
evalua/
├── backend/          # API NestJS
│   ├── src/
│   │   ├── courses/     # Módulo de cursos
│   │   ├── students/    # Módulo de estudiantes
│   │   ├── entities/    # Entidades de MongoDB
│   │   ├── dto/         # Data Transfer Objects
│   │   ├── cache/       # Configuración de caché
│   │   └── database/    # Configuración de MongoDB
│   ├── .env.example
│   └── README.md
├── frontend/         # App React
│   ├── src/
│   │   ├── components/  # Componentes reutilizables
│   │   ├── pages/       # Páginas de la aplicación
│   │   ├── services/    # Servicios API
│   │   └── utils/       # Utilidades
│   ├── .env.example
│   └── README.md
└── README.md
```

##  Tecnologías

### Backend
- **NestJS** - Framework de Node.js
- **MongoDB** - Base de datos NoSQL
- **Mongoose** - ODM para MongoDB
- **Cache Manager** - Sistema de caché en memoria
- **Class Validator** - Validación de datos
- **TypeScript** - Tipado estático

### Frontend
- **React 19** - Framework de UI
- **Vite** - Build tool ultra rápido
- **TypeScript** - Tipado estático
- **React Router DOM** - Enrutamiento
- **TanStack Query** - Gestión de estado del servidor
- **Tailwind CSS** - Framework de estilos
- **Axios** - Cliente HTTP

## 📋 Requisitos Previos

- **Node.js**: v16.20.2 o superior
- **MongoDB**: v4.4 o superior
- **npm**: v8.19.4 o superior

## 🚀 Inicio Rápido

### 1. Clonar el repositorio
```bash
git clone <tu-repositorio>
cd evalua
```

### 2. Configurar Backend
```bash
cd backend
cp .env.example .env
# Editar .env con configuraciones
npm install
npm run start:dev
```

### 3. Configurar Frontend
```bash
cd frontend
cp .env.example .env
# Editar .env con configuraciones
npm install
npm run dev
```

##  Funcionalidades Principales

### ✅ **Funcionalidad Completa**
- **CRUD de Cursos**: Crear, leer, actualizar y eliminar cursos
- **CRUD de Estudiantes**: Gestión completa de estudiantes
- **Asignación de Estudiantes**: Vincular estudiantes a cursos
- **Validaciones**: Cupo máximo, emails únicos, códigos únicos
- **Búsqueda y Filtrado**: Búsqueda por nombre, código y descripción

###  **Optimización de Rendimiento**
- **Índices de Base de Datos**: Optimización de consultas frecuentes
- **Sistema de Caché**: Caché en memoria para estadísticas y consultas
- **React Optimizations**: useMemo, memoización de cálculos costosos
- **Loading States**: Spinners durante operaciones HTTP
- **Error Handling**: Manejo robusto de errores con mensajes específicos



VITE_API_URL=http://localhost:8000/api

```##  API Endpoints

### Cursos
- `GET /api/courses` - Listar cursos con paginación y búsqueda
- `POST /api/courses` - Crear nuevo curso
- `GET /api/courses/:id` - Obtener curso por ID
- `PATCH /api/courses/:id` - Actualizar curso
- `DELETE /api/courses/:id` - Eliminar curso
- `GET /api/courses/:id/diversity` - Estadísticas de diversidad

### Estudiantes
- `GET /api/students` - Listar estudiantes
- `GET /api/students?courseId=:id` - Estudiantes por curso
- `POST /api/students` - Crear nuevo estudiante
- `GET /api/students/:id` - Obtener estudiante por ID
- `PATCH /api/students/:id` - Actualizar estudiante
- `DELETE /api/students/:id` - Eliminar estudiante

##  Decisiones Técnicas

### **Índice de Diversidad**
- **Fórmula**: `(dominios únicos / total estudiantes) * 100`
- **Justificación**: Mide la variedad de instituciones educativas
- **Implementación**: Extracción de dominio de email, conteo de únicos
- **Visualización**: Gauge circular con colores semánticos (rojo/amarillo/verde)

### **Base de Datos**
- **MongoDB**: Elección por flexibilidad y escalabilidad
- **Índices**: Optimización de consultas por nombre, código, email, curso
- **Relaciones**: Referencias por ObjectId para estudiantes-cursos

### **Caché**
- **Estrategia**: Caché en memoria para consultas frecuentes
- **TTL**: 5 minutos para cursos, 10 minutos para estadísticas
- **Invalidación**: Automática en operaciones de escritura

### **Frontend**
- **TanStack Query**: Gestión de estado del servidor y caché
- **Optimizaciones**: useMemo para cálculos costosos del gauge
- **UX**: Loading states y manejo de errores específicos

##  Documentación

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)
- [NestJS Documentation](https://docs.nestjs.com)
- [React Documentation](https://react.dev)


##  Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

