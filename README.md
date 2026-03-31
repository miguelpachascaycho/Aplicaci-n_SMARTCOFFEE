# SmartCoffee AI 🤖☕

<div align="center">

**Plataforma Inteligente para Monitoreo y Análisis de Cultivos de Café**

[![Version](https://img.shields.io/badge/version-2.4.0-blue.svg)](.)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green.svg)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org)

Desarrollado para: **Universidad Nacional Toribio Rodríguez de Mendoza (UNTRM)**

</div>

---

## 📋 Tabla de Contenidos

- [Descripción General](#descripción-general)
- [Características Principales](#características-principales)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Ejecución](#ejecución)
- [Despliegue](#despliegue)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Configuración de Variables de Entorno](#configuración-de-variables-de-entorno)
- [Uso de la Aplicación](#uso-de-la-aplicación)
- [Solución de Problemas](#solución-de-problemas)
- [Contribución](#contribución)

---

## 📱 Descripción General

**SmartCoffee AI** es una aplicación web progresiva (PWA) moderna y responsiva diseñada para optimizar la producción cafetalera mediante inteligencia artificial. La plataforma utiliza modelos avanzados de visión por computadora (Google Gemini AI) para:

- **Analizar la madurez de los granos de café** en tiempo real
- **Detectar plagas y enfermedades** automáticamente
- **Monitorear geográficamente** parcelas de cultivo
- **Generar reportes detallados** con estadísticas de producción

Permite a los productores agrícolas tomar decisiones basadas en datos precisos y reducir significativamente el error humano en el punto de cosecha.

---

## ✨ Características Principales

### 🎯 Dashboard Inteligente
- Resumen en tiempo real del estado general de las parcelas
- Información climática actualizada
- Estadísticas rápidas de madurez
- Tareas pendientes y alertas prioritarias

### 📸 Análisis de Madurez con IA
- Captura de fotos mediante cámara del dispositivo
- Análisis instantáneo usando Google Gemini Vision API
- Clasificación de madurez: Verde, Pintón, Maduro, Sobre-maduro
- Estimación de conteo de granos
- Niveles de confianza para cada predicción

### 🔍 Detección de Plagas
- Identificación automática de anomalías fitosanitarias
- Alertas en tiempo real ante posibles amenazas
- Recomendaciones de acción inmediata

### 🗺️ Mapa de Monitoreo Geográfico
- Visualización interactiva de parcelas
- Marcadores de puntos de observación
- Integración con Leaflet.js
- Zoom y navegación fluida

### 📊 Historial y Reportes
- Base de datos completa de observaciones históricas
- Filtros por fecha y tipo de análisis
- Generación de reportes en PDF
- Seguimiento temporal del rendimiento

### 👤 Gestión de Usuarios
- Autenticación segura con Google Login
- Roles y permisos diferenciados
- Sincronización en tiempo real

---

## 🔧 Requisitos Previos

Antes de comenzar, asegúrate de tener instalados:

- **Node.js** v20+ ([Descargar](https://nodejs.org))
- **npm** (incluido con Node.js) o **yarn**
- **Git** para versionamiento ([Descargar](https://git-scm.com))
- Una cuenta de **Google** (para autenticación)
- Una **clave API de Google Gemini** ([Obtener](https://aistudio.google.com/app/apikey))
- Credenciales de **Firebase** con Firestore habilitado

---

## 📦 Instalación

### 1. Clonar el Repositorio

```bash
git clone https://github.com/miguelpachascaycho/Aplicación_SMARTCOFFEE.git
cd smartcoffee
```

### 2. Instalar Dependencias

```bash
npm install
```

O si usas Yarn:

```bash
yarn install
```

---

## 🚀 Ejecución

### Modo Desarrollo Local

```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:3000`

**Características del modo desarrollo:**
- Hot Module Replacement (HMR) para cambios en tiempo real
- TypeScript compilado al vuelo
- Acceso desde 0.0.0.0 en la red internal

### Compilación para Producción

```bash
npm run build
```

Esto genera la carpeta `dist/` optimizada para producción.

### Vista Previa de Producción

```bash
npm run preview
```

Visualiza cómo se vería la aplicación compilada.

### Validación de Tipos TypeScript

```bash
npm run lint
```

Verifica errores de tipos TypeScript sin generar archivos.

### Limpiar Build

```bash
npm run clean
```

Elimina la carpeta `dist/` generada.

---

## 🌐 Despliegue

### Opción 1: Firebase Hosting (Recomendado)

SmartCoffee AI está optimizado para Firebase Hosting:

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Autenticarse con Google
firebase login

# Inicializar Firebase (si aún no lo has hecho)
firebase init

# Compilar la aplicación
npm run build

# Desplegar
firebase deploy
```

### Opción 2: Vercel

```bash
# Instalar Vercel CLI
npm install -g vercel

# Desplegar
vercel
```

### Opción 3: Netlify

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Compilar primero
npm run build

# Desplegar
netlify deploy --prod --dir=dist
```

### Opción 4: GitHub Pages

1. Configura el `vite.config.ts` con la base correcta
2. Compila: `npm run build`
3. Sube la carpeta `dist/` a la rama `gh-pages`

---

## 📁 Estructura del Proyecto

```
smartcoffee/
├── src/
│   ├── components/           # Componentes React reutilizables
│   ├── services/
│   │   ├── geminiService.ts  # Integración con Google Gemini API
│   │   └── firestoreService.ts
│   ├── lib/
│   │   ├── firebase.ts       # Configuración de Firebase
│   │   └── imageUtils.ts     # Utilidades para procesar imágenes
│   ├── assets/
│   │   └── logo_base64.ts    # Activos codificados en base64
│   ├── App.tsx               # Componente principal
│   ├── main.tsx              # Punto de entrada
│   ├── index.css             # Estilos globales
│   └── vite-env.d.ts         # Tipos de Vite
├── public/                   # Archivos estáticos
├── firebase-applet-config.json  # Configuración de Firebase
├── firebase-blueprint.json    # Blueprint de Firestore
├── firestore.rules            # Reglas de seguridad de Firestore
├── vite.config.ts            # Configuración de Vite
├── tsconfig.json             # Configuración de TypeScript
├── tailwind.config.js        # Configuración de Tailwind CSS
├── package.json              # Dependencias y scripts
└── README.md                 # Este archivo
```

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 19** - Librería de interfaz de usuario
- **TypeScript 5.8** - Tipado estático
- **Vite 6.2** - Empaquetador y servidor de desarrollo
- **Tailwind CSS 4.1** - Framework CSS utilitario
- **Motion 12.38** - Animaciones suaves
- **Lucide React** - Iconografía moderna

### Mapas y Visualización
- **Leaflet 1.9** - Mapas interactivos
- **React Leaflet 5** - Integración de Leaflet con React
- **Recharts 3.8** - Gráficos y estadísticas
- **React Markdown 10.1** - Renderizado de Markdown

### Backend y Servicios
- **Firebase 12.11** - Autenticación y base de datos
  - Firebase Auth con Google Login
  - Cloud Firestore (NoSQL)
- **Google Gemini AI API** - Visión por computadora y análisis

### Procesamiento de Imágenes
- **Jimp 1.6** - Manipulación de imágenes
- **Canvas API** - Compresión y optimización de fotos
- **JSPDF 4.2** - Generación de reportes en PDF

### Desarrollo
- **Express.js** - Framework backend (opcional)
- **Dotenv 17.2** - Gestión de variables de entorno
- **TSX 4.21** - Ejecución de TypeScript

---

## ⚙️ Configuración de Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
# Google Gemini API
VITE_GEMINI_API_KEY=tu_clave_api_de_gemini_aqui

# Firebase Configuration (obtenido de firebase-applet-config.json)
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto_id
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id

# Entorno
VITE_ENVIRONMENT=development
```

### Cómo obtener las credenciales:

1. **Google Gemini API Key:**
   - Ve a [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Crea una nueva clave API
   - Cópiala a `.env.local`

2. **Firebase Config:**
   - Ve a [Firebase Console](https://console.firebase.google.com)
   - Selecciona tu proyecto
   - Ve a Configuración del proyecto
   - Copia la configuración JSON en `firebase-applet-config.json`

---

## 📱 Uso de la Aplicación

### 1. Iniciar Sesión
- Haz clic en **"Iniciar Sesión con Google"**
- Autoriza el acceso a tu cuenta

### 2. Acceder al Dashboard
- Visualiza el estado general de tus parcelas
- Revisa tareas pendientes y alertas

### 3. Realizar un Análisis de IA
- Ve a la pestaña **"Análisis"**
- Haz clic en **"Abrir Cámara"**
- Toma una foto de los granos de café
- Espera el análisis automático
- Revisa los resultados (madurez, conteo, plagas)

### 4. Consultar el Mapa
- Ve a **"Mapa"** para ver la ubicación de tus parcelas
- Haz clic en los marcadores para más detalles

### 5. Revisar el Historial
- Accede a **"Historial"** para ver todos tus análisis previos
- Filtra por fecha o tipo de observación

### 6. Generar Reportes
- Descarga reportes en PDF con estadísticas detalladas
- Incluye gráficos y análisis temporal

---

## 🐛 Solución de Problemas

### "La cámara no abre"
- Asegúrate de dar permisos de cámara al navegador
- Intenta en un navegador diferente (Chrome, Firefox, Safari)
- Verifica que tengas conexión a internet

### "Error de IA / 'Procesando...' se queda congelado"
- Verifica que tu clave de API de Gemini sea válida
- Comprueba que tengas conexión a internet
- Revisa la consola del navegador (F12) para mensajes de error
- Intenta nuevamente con una foto diferente

### "Imagen muy pesada / Carga lenta"
- La aplicación comprime automáticamente las fotos
- Si es muy lenta, mejora tu conexión a internet
- Toma fotos con menos luz de fondo
- Intenta en una red más rápida

### "Firebase Authentication Error"
- Verifica que el archivo `firebase-applet-config.json` sea correcto
- Asegúrate de que Google Login esté habilitado en Firebase Console
- Comprueba que tu IP no esté bloqueada por CORS

### "Cambios no se reflejan en desarrollo"
- Limpia el caché del navegador (Ctrl+Shift+Delete)
- Verifica que npm run dev esté ejecutándose
- Revisa que no haya errores de compilación en la consola

---

## 📊 Arquitectura de Base de Datos

### Colecciones en Firestore:

```
users/
├── {userId}
│   ├── email: string
│   ├── name: string
│   ├── role: "admin" | "producer"
│   └── createdAt: timestamp

parcels/
├── {parcelId}
│   ├── name: string
│   ├── location: GeoPoint
│   ├── area: number
│   ├── crop: string
│   └── createdAt: timestamp

observations/
├── {observationId}
│   ├── parcelId: string
│   ├── imageUrl: string
│   ├── maturityLevel: "green" | "pintón" | "maduro" | "over-ripe"
│   ├── grainCount: object
│   ├── pestDetection: object
│   ├── confidence: number
│   └── timestamp: timestamp

tasks/
├── {taskId}
│   ├── parcelId: string
│   ├── title: string
│   ├── description: string
│   ├── status: "pending" | "completed"
│   ├── dueDate: timestamp
│   └── createdAt: timestamp
```

---

## 🔒 Seguridad

- **Autenticación:** OAuth 2.0 con Google
- **Autorización:** Reglas de Firestore basadas en usuarios
- **Datos en tránsito:** HTTPS (obligatorio en producción)
- **Variables sensibles:** Almacenadas en `.env.local` (no versionadas)
- **CORS:** Configurado para dominios autorizados

---

## 📈 Rendimiento

- **PWA:** Funciona offline con service workers
- **Compresión de imágenes:** Reducción automática antes de envío
- **Lazy loading:** Carga de componentes bajo demanda
- **Caching:** Estrategia de caché inteligente
- **Bundle size:** Optimizado con Vite

---

## 📄 Scripts Disponibles

| Script | Descripción |
|--------|-----------|
| `npm run dev` | Inicia servidor de desarrollo en puerto 3000 |
| `npm run build` | Compila para producción |
| `npm run preview` | Vista previa del build de producción |
| `npm run clean` | Limpia la carpeta dist |
| `npm run lint` | Valida tipos TypeScript |

---

## 🤝 Contribución

Las contribuciones son bienvenidas. Para contribuir:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📝 Licencia

Este proyecto está bajo licencia **MIT**. Ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 👥 Autores y Créditos

**Desarrollado para:** Universidad Nacional Toribio Rodríguez de Mendoza (UNTRM)

**Versión:** 2.4.0  
**Última actualización:** Marzo de 2026

---

## 📞 Soporte y Contacto

Para reportar problemas o sugerencias:
- 📧 Email: smartcoffee@untrm.edu.pe
- 🐛 Issues: [GitHub Issues](https://github.com/miguelpachascaycho/Aplicación_SMARTCOFFEE/issues)
- 📖 Documentación: Ver [MEMORIA_DESCRIPTIVA.md](MEMORIA_DESCRIPTIVA.md) y [MANUAL_USUARIO.md](MANUAL_USUARIO.md)

---

<div align="center">

**Innovación para el Campo** 🌾☕  
Hecho con ❤️ para mejorar la producción cafetalera

</div>
