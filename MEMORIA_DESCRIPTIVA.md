# MEMORIA DESCRIPTIVA: SmartCoffee AI

## 1. Información General
**Nombre del Proyecto:** SmartCoffee AI
**Versión:** 2.4.0
**Desarrollado para:** Universidad Nacional Toribio Rodríguez de Mendoza (UNTRM)
**Propósito:** Plataforma inteligente para el monitoreo y análisis de cultivos de café mediante Inteligencia Artificial.

## 2. Resumen Ejecutivo
SmartCoffee AI es una aplicación web progresiva (PWA) diseñada para optimizar la producción cafetalera. Utiliza modelos avanzados de visión por computadora (Gemini AI) para analizar la madurez de los granos de café y detectar plagas en tiempo real, permitiendo a los productores tomar decisiones basadas en datos precisos.

## 3. Objetivos del Proyecto
*   **Automatización del Análisis:** Reducir el error humano en la determinación del punto óptimo de cosecha.
*   **Monitoreo Fitosanitario:** Detectar tempranamente plagas y enfermedades mediante análisis de imágenes.
*   **Gestión de Parcelas:** Proporcionar una interfaz geográfica para el seguimiento de diferentes áreas de cultivo.
*   **Historial de Datos:** Almacenar observaciones temporales para análisis de rendimiento a largo plazo.

## 4. Arquitectura Tecnológica
### 4.1. Frontend
*   **Framework:** React 18 con TypeScript.
*   **Estilizado:** Tailwind CSS para una interfaz moderna y responsiva.
*   **Animaciones:** Motion (Framer Motion) para transiciones fluidas.
*   **Iconografía:** Lucide React.

### 4.2. Backend y Servicios
*   **Autenticación:** Firebase Auth (Google Login).
*   **Base de Datos:** Google Firestore (NoSQL) para almacenamiento en tiempo real.
*   **Inteligencia Artificial:** Google Gemini API (Modelo Vision) para procesamiento de imágenes.
*   **Procesamiento de Imágenes:** Canvas API para compresión y optimización de fotos en dispositivos móviles.

## 5. Funcionalidades Principales
1.  **Dashboard Inteligente:** Resumen de clima, tareas pendientes y estado general de las parcelas.
2.  **Análisis de Madurez IA:** Captura de fotos desde la cámara del móvil para determinar niveles de madurez (Verde, Pintón, Maduro, Sobre-maduro).
3.  **Detección de Plagas:** Identificación automática de anomalías fitosanitarias.
4.  **Mapa de Monitoreo:** Visualización geográfica de parcelas y puntos de observación.
5.  **Generación de Reportes:** Historial detallado de análisis con estadísticas de conteo de granos y niveles de confianza.

## 6. Modelo de Datos (Firestore)
*   **users:** Perfiles de productores y roles.
*   **parcels:** Información geográfica y técnica de las áreas de cultivo.
*   **observations:** Resultados de los análisis de IA, incluyendo URLs de imágenes y metadatos de madurez.
*   **tasks:** Gestión de actividades agrícolas programadas.

## 7. Seguridad y Privacidad
*   Reglas de seguridad de Firestore para garantizar que cada productor solo acceda a sus propios datos.
*   Validación de tipos de datos y esquemas en el servidor.
*   Uso de variables de entorno (Secrets) para proteger las claves de API de Gemini.

---
*Documento generado para fines de certificación y manual técnico.*
