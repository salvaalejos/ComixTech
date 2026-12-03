# Guía de Demostración Final — ComixTech & Lenguaje Comix (`.cmx`)

Esta guía resume el protocolo para arrancar el sistema en local, verificar todos los módulos antes de presentar y conducir una demostración completa de 5 a 7 minutos.

---

## 1. Checklist previo a la presentación (2 minutos antes)

1. **Arrancar backend y frontend:**
   - **Opción A (Automática en PowerShell):**
     ```powershell
     .\scripts\start-local.ps1
     ```
   - **Opción B (IntelliJ IDEA + terminal):**
     - En IntelliJ IDEA ejecuta `ComixApiApplication` (puerto `8080`).
     - En terminal ejecuta `npm --prefix frontend run dev` (puerto `5173`).
2. **Verificar salud del compilador:**
   - Abre `http://localhost:8080/api/comix/health` → debe responder `{"status":"UP","engine":"Comix ANTLR4 4.13.1 + ComixCustomVisitor","grammar":"Comix.g4"}`.
3. **Verificar interfaz web:**
   - Abre `http://localhost:5173/comix`.
   - Confirma el indicador verde **`Compilador ANTLR4 Conectado · Spring Boot`** en la barra del Playground.
4. **Tener a la mano un archivo `.cmx` local para demostrar Importación / Drag & Drop:**
   - Recomendado válido: `backend/src/main/test/resources/valido2_expresiones_tarea.cmx`
   - Recomendado advertencias semánticas: `backend/src/main/test/resources/invalido3_visitor_division_cero.cmx`

---

## 2. Guion paso a paso de la demostración (5–7 minutos)

### Paso 1 · Identidad y navegación (45 s) — `/`
- Muestra la página de **Inicio** (`HomePage`), el tema claro/oscuro en el Navbar y el fragmento `sensor_nocturno.cmx` del Hero.
- (Opcional) Abre brevemente el modal **«Ver Comix en 60s»** con la explicación interactiva de Caco.
- Pulsa **«Probar en editor»** en el bloque de código del Hero para demostrar la navegación fluida y la carga automática del código en el Playground.

### Paso 2 · Tutorial interactivo integrado con el editor (1 min 30 s) — `/comix` → *Tutorial Interactivo*
- Cambia a la pestaña **02 Tutorial Interactivo**.
- Muestra el progreso persistente (`<progress>` + `localStorage`), las 6 misiones con su **Paso 1 (Minijuego)** y **Paso 2 (Editor `.cmx`)** más el modo **Desafío Relámpago**.
- Abre la **Misión 05** (*Los 3 caminos obligatorios de evaluar*) o la **Misión 06** (*Cazador de errores*):
  - Pulsa **«Cargar solución de ejemplo»** y luego **«Verificar y ejecutar»** para validar contra ANTLR4 real.
  - Pulsa **«Playground»** en la barra del editor de la misión para llevar ese código directo al editor completo.

### Paso 3 · Playground, Consola de 4 vistas y Selector de Ejemplos (1 min 30 s) — `/comix` → *Playground*
- Desde el selector **Ejemplo**, carga **`Clasificador Cacomixtle (Completo)`**.
- Pulsa **«Validar»** (`POST /api/comix/validate`) para mostrar la verificación léxica/sintáctica rápida sin ejecutar.
- Pulsa **«Ejecutar»** (o `Ctrl + Enter`, `POST /api/comix/compile`) y recorre las 4 vistas de la consola:
  1. **Salida**: proyecciones (`proyectar`) del entrenamiento y evaluación.
  2. **Traza**: paso a paso del `ComixCustomVisitor`.
  3. **Memoria**: tabla de símbolos final con tipos y valores.
  4. **Árbol / Tokens**: árbol sintáctico en notación LISP y lista real de tokens ANTLR4 (`PAREN_IZQ 🐒`, `PAREN_DER 🐵`, `ENLACE_SINAPTICO <-`, etc.).

### Paso 4 · Importación y exportación de archivos `.cmx` (1 min)
- Arrastra (Drag & Drop) o usa el botón **«Importar»** para cargar `backend/src/main/test/resources/valido2_expresiones_tarea.cmx`.
- Señala que conserva UTF-8 (`🐒 🐵 🍌`), normaliza saltos de línea Windows (`CRLF`) y actualiza el nombre del archivo activo.
- Ejecuta y comprueba el cálculo de las 9 expresiones (`exp1 = 8`, `exp2 = 7`, `exp8 = 6`, etc.).
- Edita un mensaje en `proyectar`, verifica el indicador `· modificado` y pulsa **«Exportar»** para descargar el nuevo archivo `.cmx`.

### Paso 5 · Manejo de errores y robustez (1 min 15 s)
- **Error léxico y sintáctico:** selecciona en *Pruebas de Errores* el caso **`Error Sintáctico: ";" y 3 caminos incompletos`** (o desde la pestaña *Documentación → Errores comunes → Probar error en editor*).
  - Ejecuta: muestra la lista de errores con fase (`[SINTÁCTICO]`), línea y columna.
  - **Haz clic en el enlace de la línea del error** para mostrar cómo el editor salta automáticamente y resalta en rojo la línea exacta.
  - Cambia a la pestaña **Árbol / Tokens** para mostrar que incluso con error sintáctico siguen disponibles los tokens léxicos.
- **Error semántico protegido (sin crash):** selecciona **`Advertencia Semántica: División entre cero`** o **`Variable no declarada`** y ejecuta. Muestra cómo el Visitor emite advertencias con número de línea y termina la ejecución de forma segura.
- **Resiliencia offline (opcional):** si detienes el backend brevemente, el Playground cambia de forma transparente a **Modo Demo Local** sin romperse, y al reiniciar Spring Boot el botón de recarga reconecta sin refrescar la página.

---

## 3. Verificación automatizada antes de entregar

```powershell
# 1. Pruebas de integración del compilador y API Java (16 pruebas JUnit 5 + MockMvc)
& "C:\Program Files\JetBrains\IntelliJ IDEA 2026.2.3\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" -f backend\pom.xml test

# 2. Pruebas unitarias del frontend (validador, ejemplos y utilidades de archivos .cmx)
npm --prefix frontend test

# 3. Build de producción del frontend (Vite)
npm --prefix frontend run build
```

---

## 4. Preguntas frecuentes técnicas en defensa

- **¿Cómo se garantiza que dos usuarios simultáneos no mezclen sus variables en la API?**
  Cada petición HTTP a `/api/comix/compile` instancia un nuevo `ComixLexer`, `ComixParser` y `ComixCustomVisitor` con su propia tabla de símbolos `memoria` y sinks (`trace`, `prints`, `warnings`), haciéndolo 100 % thread-safe.
- **¿Qué pasa si un usuario escribe un ciclo `entrenar converger activo : ... ;` infinito?**
  `ComixCustomVisitor` impone un límite de seguridad de `1000` iteraciones, detiene el bucle y retorna una advertencia sin bloquear el hilo de Spring Boot.
- **¿Cómo se manejan archivos `.cmx` con emojis Unicode (`🐒 🐵 🍌`) y saltos de línea Windows (`CRLF`)?**
  Spring Boot fuerza UTF-8 (`server.servlet.encoding.force=true`), `CharStreams.fromString` preserva puntos de código Unicode y el frontend normaliza `\r\n` y BOM UTF-8 al importar, resaltar y validar.
