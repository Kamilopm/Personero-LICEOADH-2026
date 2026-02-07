# Sistema de Votación - Elección de Personero Escolar

## Descripción

Este es un sistema de votación electrónica diseñado específicamente para elecciones de personero estudiantil en colegios. La aplicación es completamente funcional, segura y no requiere instalación de software adicional ni servidores externos.

## Características Principales

### Para Estudiantes
- **Votación con código único**: Cada estudiante recibe un código personalizado impreso en su credencial
- **Interfaz intuitiva**: Diseño simple y fácil de usar, optimizado para tablets y PCs
- **Confirmación de voto**: Pantalla de confirmación antes de registrar definitivamente el voto
- **Confidencialidad**: El sistema no guarda información personal vinculable con el voto

### Para Administradores
- **Panel de control completo**: Dashboard con estadísticas en tiempo real
- **Gestión de candidatos**: Registro de candidatos con fotografías
- **Generación de códigos**: Creación masiva de códigos de votación por grado y curso
- **Generación de carnés**: Impresión de credenciales tamaño cédula en formato PDF
- **Reportes detallados**: Gráficos, estadísticas y actas de escrutinio
- **Seguridad**: Código de administrador personalizable

## Requisitos Técnicos

- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Conexión a internet (opcional - funciona offline una vez cargado)
- Dispositivos: PCs, laptops, tablets con pantalla táctil

## Instalación y Uso

### Opción 1: Uso Local (Recomendado)

1. Copie todos los archivos del sistema a una carpeta en su computadora
2. Abra el archivo `index.html` en su navegador web
3. ¡El sistema está listo para usar!

### Opción 2: Hosting Gratuito

Puede subir los archivos a cualquiera de estos servicios gratuitos:
- **GitHub Pages**: Recomendado para proyectos educativos
- **Netlify**: Arrastre y suelte los archivos
- **Vercel**:同样支持中文上传

### Opción 3: Red Local del Colegio

1. Copie los archivos a una carpeta compartida en el servidor del colegio
2. Todos los dispositivos acceden a través de la red local
3. Ideal para salones de informática

## Primeros Pasos

### 1. Configuración Inicial

1. Ingrese al sistema con el código de administrador: `ADMIN2026`
2. Configure el nombre de su colegio en la sección "Configuración"
3. Cargue el logo institucional (opcional)

### 2. Registrar Candidatos

1. Vaya a la sección "Candidatos" en el panel de administración
2. Click en "+ Agregar Candidato"
3. Complete los datos:
   - Nombre completo del candidato
   - Grado que representa
   - Fotografía (recomendado formato cuadrado)
   - Número en el tarjetón (opcional)
4. Guarde el candidato

### 3. Generar Códigos de Votación

1. Vaya a la sección "Códigos" en el panel de administración
2. Seleccione el grado y curso
3. Ingrese el número de estudiantes del grupo
4. Click en "Generar Códigos"

### 4. Imprimir Carnés

1. En la sección "Códigos", seleccione el grado para el cual desea imprimir
2. Click en "Generar PDF con Carnés"
3. Se abrirá una ventana con el diseño de los carnés
4. Imima los carnés y distribúyalos a los estudiantes

### 5. Realizar la Votación

1. Los estudiantes acceden a la opción "Emitir Voto"
2. Ingresan su código de votación
3. Seleccionan su candidato preferido
4. Confirman su voto
5. El sistema registra el voto y marca el código como utilizado

### 6. Consultar Resultados

1. Click en "Ver Resultados" en la pantalla principal
2. Observará las estadísticas en tiempo real
3. Los administradores tienen acceso a reportes más detallados

## Estructura de Archivos

```
votacion-personero/
├── index.html              # Archivo principal
├── manifest.json           # Configuración PWA
├── css/
│   └── styles.css          # Estilos de la aplicación
├── js/
│   ├── app.js              # Aplicación principal
│   ├── storage.js          # Almacenamiento de datos
│   ├── crypto.js           # Funciones de seguridad
│   ├── charts.js           # Gráficos y estadísticas
│   ├── pdf-generator.js    # Generación de PDFs
│   ├── voting.js           # Lógica de votación
│   └── admin.js            # Panel de administración
└── images/
    ├── icon-192.svg        # Ícono de la aplicación
    ├── icon-512.svg        # Ícono grande
    └── school-placeholder.svg  # Placeholder del logo
```

## Generación de Íconos PNG

Para obtener los íconos PNG desde los SVG:

1. Abra los archivos SVG en un navegador
2. Use la función de captura de pantalla
3. O utilice un convertidor online como: https://svgtopng.com/

Tamaños necesarios:
- 72x72 px
- 96x96 px
- 128x128 px
- 144x144 px
- 152x152 px
- 192x192 px (principal)
- 384x384 px
- 512x512 px

## Preguntas Frecuentes

### ¿Los datos se pierden si se cierra el navegador?

No. El sistema utiliza `localStorage` del navegador, que guarda los datos de manera persistente. Sin embargo, se recomienda realizar una exportación de datos al finalizar la jornada como respaldo.

### ¿Pueden los estudiantes votar dos veces con el mismo código?

No. Cada código está diseñado para ser utilizado una sola vez. Una vez emitido el voto, el código queda marcado como utilizado y no permitirá votar nuevamente.

### ¿El sistema funciona sin internet?

Sí. Una vez cargada la página, todas las funciones funcionan sin conexión a internet. Solo se requiere conexión inicial para cargar la aplicación.

### ¿Cómo puedo respaldar los datos?

1. Vaya al panel de administración
2. En "Reportes" > "Exportar Datos"
3. Descargue el archivo CSV con todos los registros

### ¿Qué делать si necesito reiniciar la votación?

1. Ingrese al panel de administración
2. Vaya a "Configuración" o contacte al desarrollador
3. Los datos se pueden restaurar desde el respaldo CSV

## Código de Administrador

- **Predeterminado**: `ADMIN2026`
- Se puede cambiar en la sección de configuración

## Seguridad

El sistema implementa varias medidas de seguridad:
- Códigos pseudoaleatorios difíciles de predecir
- Validación de códigos en tiempo real
- Registro inmutable de votos
- Sin almacenamiento de datos personales vinculables

## Soporte

Para dudas o problemas:
1. Revise este documento completamente
2. Verifique los requisitos técnicos
3. Contacte al equipo de soporte de su institución

## Licencia

Este software es de uso libre para instituciones educativas. Puede ser modificado y adaptado según las necesidades de cada colegio.

---

**Nota importante**: Este sistema está diseñado para procesos democráticos escolares. Su uso debe estar supervisado por personal docente o administrativo de la institución.
