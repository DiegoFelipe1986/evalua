# Frontend - Evalua

Este es el frontend de la aplicación Evalua construido con React y Vite.

## 🚀 Configuración

1. Copia el archivo `.env.example` a `.env` y configura las variables necesarias:
```bash
cp .env.example .env
```

2. Instala las dependencias:
```bash
npm install
```

3. Ejecuta la aplicación en modo desarrollo:
```bash
npm run dev
```

## 📁 Estructura del proyecto

```
src/
├── components/     # Componentes reutilizables
├── pages/         # Páginas principales
├── hooks/         # Custom hooks
├── services/      # Servicios para API
├── utils/         # Utilidades
├── styles/        # Estilos globales
├── App.tsx        # Componente principal
├── main.tsx       # Punto de entrada
└── vite-env.d.ts  # Tipos de Vite
```

## ✨ Características

- ⚡ **Vite** - Build tool ultra rápido
- ⚛️ **React 19** - Framework de UI
- 🔷 **TypeScript** - Tipado estático
- 🌐 **React Router** - Navegación
- 📡 **Axios** - Cliente HTTP
- 🎨 **CSS Modules** - Estilos modulares

## 🛠️ Tecnologías

- **React 19** - Framework de UI
- **Vite** - Build tool y dev server
- **TypeScript** - Lenguaje tipado
- **React Router DOM** - Enrutamiento
- **Axios** - Cliente HTTP para API calls

## 📜 Scripts disponibles

- `npm run dev` - Ejecutar en desarrollo
- `npm run build` - Compilar para producción
- `npm run preview` - Previsualizar build
- `npm run lint` - Ejecutar linter

## 🔗 Integración con Backend

El frontend se conecta al backend NestJS a través de la URL configurada en `VITE_API_URL` (por defecto: `http://localhost:3001/api`).

## 📚 Documentación

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)
