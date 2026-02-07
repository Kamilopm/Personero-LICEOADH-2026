# Sistema de Votación Escolar - Tiempo Real

Sistema de votación electrónica con sincronización en tiempo real, diseñado específicamente para elecciones de personero estudiantil. Permite投票 simultánea desde múltiples dispositivos (PCs, tablets, móviles) con visualización de resultados en vivo.

## Características Principales

### Para Estudiantes
- **Login con código único**: Cada estudiante recibe un código de 6 caracteres
- **Interfaz táctil**: Optimizada para tablets y pantallas táctiles
- **Proceso de 4 pasos**: Verificación → Selección → Confirmación → Éxito
- **Confidencialidad**: No se almacena información personal vinculable con el voto

### Para Administradores
- **Panel de control**: Dashboard con estadísticas en tiempo real
- **Gestión de candidatos**: Registro con fotografías
- **Generación masiva de códigos**: Por grado y curso
- **Impresión de carnés**: Formato tamaño cédula en PDF
- **Reportes**: Gráficos y actas de escrutinio
- **Sincronización en vivo**: Los resultados se actualizan instantáneamente en todos los dispositivos

### Características Técnicas
- **Sincronización en tiempo real**: Múltiples dispositivos votan simultáneamente
- **Sin instalación**: Aplicación web que funciona en cualquier navegador
- **Modo demo**: Funciona sin Firebase para pruebas locales
- **Modo producción**: Sincronización completa con Firebase Realtime Database

---

## Instalación y Configuración

### Opción 1: Servidor Local (Node.js)

```bash
# Clonar o descargar los archivos
cd school-vote-system

# Instalar dependencias
npm install

# Iniciar el servidor
npm start

# El servidor estará disponible en http://localhost:3000
```

### Opción 2: Hosting Gratuito (Vercel/Netlify)

1. Subir los archivos a un repositorio GitHub
2. Conectar el repositorio a Vercel o Netlify
3. El deployment es automático
4. La aplicación estará disponible en tu URL

### Opción 3: Servidor del Colegio

1. Instalar Node.js en el servidor
2. Copiar los archivos a una carpeta
3. Ejecutar `npm install` y `npm start`
4. Los dispositivos acceden a través de la red local (http://IP-DEL-SERVIDOR:3000)

---

## Configuración de Firebase (Para Sincronización en Tiempo Real)

### Paso 1: Crear Proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto
3. Espera a que se cree el proyecto

### Paso 2: Activar Realtime Database

1. En el menú lateral, selecciona "Realtime Database"
2. Clic en "Crear base de datos"
3. Selecciona la ubicación más cercana
4. Elige "Comenzar en modo de prueba" (luego puedes cambiar las reglas)

### Paso 3: Configurar Credenciales

1. Ve a Configuración del proyecto (ícono de engranaje)
2. Selecciona "Cuentas de servicio"
3. Clic en "Generar nueva clave privada"
4. Descarga el archivo `serviceAccountKey.json`
5. Colócalo en la carpeta raíz del proyecto

### Paso 4: Actualizar Configuración del Cliente

Edita el archivo `public/js/firebase-config.js` con tus credenciales:

```javascript
const firebaseConfig = {
    apiKey: "TU_API_KEY",
    authDomain: "tu-proyecto.firebaseapp.com",
    databaseURL: "https://tu-proyecto-default-rtdb.firebaseio.com",
    projectId: "tu-proyecto",
    storageBucket: "tu-proyecto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123..."
};
```

---

## Guía de Uso

### 1. Configuración Inicial

1. Accede al panel de administración
2. Ingresa el código: `ADMIN2026`
3. En "Configuración", ingresa el nombre de tu colegio
4. Opcional: carga el logo institucional

### 2. Registrar Candidatos

1. Ve a la sección "Candidatos"
2. Clic en "+ Agregar Candidato"
3. Completa los datos:
   - Nombre completo
   - Grado que representa
   - Fotografía (recomendado)
   - Número en tarjetón (opcional)
4. Guarda el candidato

### 3. Generar Códigos de Votación

1. Ve a la sección "Códigos"
2. Selecciona el grado y curso
3. Ingresa la cantidad de estudiantes
4. Clic en "Generar"

### 4. Imprimir Carnés

1. En "Códigos", selecciona el grado
2. Clic en "Imprimir Carnés"
3. Se abre una ventana con el diseño
4. Imprime y distribuye los carnés

### 5. Realizar la Votación

1. Los estudiantes acceden a la aplicación
2. Clic en "Emitir Voto"
3. Ingresan su código de 6 caracteres
4. Seleccionan su candidato
5. Confirman el voto
6. El código queda marcado como utilizado

### 6. Consultar Resultados

1. Clic en "Ver Resultados" en la pantalla principal
2. Observa las estadísticas en tiempo real
3. Los administradores tienen acceso a reportes más detallados

---

## Estructura del Proyecto

```
school-vote-system/
├── server.js                    # Servidor Node.js
├── package.json                 # Dependencias
├── public/
│   ├── index.html              # Página principal
│   ├── manifest.json           # Configuración PWA
│   ├── css/
│   │   └── styles.css          # Estilos
│   ├── js/
│   │   ├── firebase-config.js  # Configuración Firebase
│   │   ├── storage.js          # Almacenamiento local
│   │   ├── charts.js           # Gráficos
│   │   ├── voting.js           # Lógica de votación
│   │   ├── admin.js            # Panel de administración
│   │   ├── pdf-generator.js    # Generación de PDFs
│   │   └── app.js              # Aplicación principal
│   └── images/
│       ├── icon-192.svg        # Ícono
│       ├── icon-512.svg        # Ícono grande
│       └── school-placeholder.svg  # Logo placeholder
└── README.md                   # Este archivo
```

---

## Modo Demo vs Producción

### Modo Demo (Sin Firebase)
- ✅ No requiere configuración
- ✅ Perfecto para pruebas
- ✅ Los datos se guardan localmente en el navegador
- ❌ No hay sincronización entre dispositivos
- ❌ Los datos se pierden al cerrar el navegador

### Modo Producción (Con Firebase)
- ✅ Sincronización en tiempo real
- ✅ Múltiples dispositivos votan simultáneamente
- ✅ Datos persistentes
- ⚠️ Requiere configuración de Firebase

---

## Preguntas Frecuentes

### ¿Cuántos dispositivos pueden votar simultáneamente?
No hay límite práctico. Firebase puede manejar miles de conexiones simultáneas.

### ¿Qué pasa si se va el internet durante la votación?
- **En modo demo**: Se pierde la sincronización, pero el voto se guarda localmente
- **En producción**: Los votos se registran cuando vuelve la conexión

### ¿Pueden los estudiantes votar dos veces?
No. Cada código está diseñado para usarse una sola vez. Una vez emitido el voto, el código queda marcado.

### ¿Cómo respaldo los datos?
En el panel de administración, ve a "Reportes" > "Exportar Datos" para descargar un CSV.

### ¿Cómo cambio el código de administrador?
En "Configuración", ingresa el código actual y el nuevo código.

---

## Solución de Problemas

### La página no carga
- Verifica que el servidor esté ejecutándose
- Limpia la caché del navegador
- Verifica la consola del navegador (F12)

### No se guardan los datos
- Verifica que localStorage esté habilitado
- En producción, verifica la conexión a Firebase

### Los carnés no se generan
- Verifica que haya códigos generados
- Permite las ventanas emergentes para el PDF

### Error de CORS
- El servidor ya tiene CORS configurado
- Si usas un proxy, configura CORS apropiadamente

---

## Seguridad

### Medidas Implementadas
- Códigos pseudoaleatorios de 6 caracteres
- Validación de códigos en tiempo real
- Transacciones atómicas para votos
- Sin almacenamiento de datos personales vinculables

### Reglas de Firebase Recomendadas

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "config": {
      ".read": true,
      ".write": "auth != null"
    },
    "candidates": {
      ".read": true,
      ".write": "auth != null"
    },
    "students": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "votes": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

---

## Licencia

Este software es de uso libre para instituciones educativas. Puede ser modificado y adaptado según las necesidades de cada colegio.

---

## Soporte

Para dudas o problemas:
1. Revisa este documento completamente
2. Verifica los requisitos técnicos
3. Contacta al equipo de soporte de tu institución

---

**Nota importante**: Este sistema está diseñado para procesos democráticos escolares. Su uso debe estar supervisado por personal docente o administrativo de la institución.
