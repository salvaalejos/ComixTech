export const HERO_CODE_SNIPPET = `🍌 Red ligera de percepción nocturna en Comix (.cmx)
arquitectura InstintoComix :
  sinapsis tensor entrada <- [[0.90, 0.40], [0.25, 0.80]]
  sinapsis tensor pesos <- [[0.50, -0.20], [0.30, 0.75]]
  sinapsis tensor sesgo <- [0.05, 0.05]
  sinapsis tensor salida <- [0.0, 0.0]
  sinapsis peso error <- 0.42
  sinapsis indice epoca <- 1

  ingestar "sierra_michoacan.cmx_data" -> entrada

  entrenar converger 🐒epoca <= 20 && 🐒error > 0.10🐵🐵 :
    ajustar salida <- 🐒entrada @ pesos + sesgo ~> salida🐵
    ajustar error <- error - 🐒error * 0.08 ^ 2🐵
    ajustar epoca <- epoca + 1
  ;

  proyectar "Convergencia:", error, activo
;`;

export const PLAYGROUND_DEFAULT_CODE = `🍌
Archivo: clasificador_cacomixtle.cmx
Equipo: ComixTech - Lenguajes y Autómatas II
Descripción: Red neuronal para clasificar señales bioacústicas
y térmicas del cacomixtle en la sierra de Michoacán.
🍌

arquitectura ClasificadorCacomixtle :

    🍌 1. Hiperparámetros y estado inicial (los 5 tipos de datos)
    sinapsis corpus nombre_modelo <- "Red-BioAcustica-Cacomixtle-v1"
    sinapsis indice epoca_actual <- 1
    sinapsis indice max_epocas <- 50
    sinapsis peso tasa_alfa <- 0.05
    sinapsis peso error_perdida <- 0.85
    sinapsis peso umbral_convergencia <- 0.10
    sinapsis pulso red_convergente <- inactivo

    🍌 2. Tensores de entrada, pesos sinápticos y sesgo
    sinapsis tensor muestras_entrada <- [[0.90, 0.40], [0.25, 0.80]]
    sinapsis tensor matriz_pesos <- [[0.50, -0.20], [0.30, 0.75]]
    sinapsis tensor vector_sesgo <- [0.05, 0.05]
    sinapsis tensor mapa_activacion <- [0.0, 0.0]

    🍌 3. Ingesta de datos
    ingestar "lote_sierra_michoacan.cmx_data" -> muestras_entrada
    proyectar "Iniciando entrenamiento de:", nombre_modelo

    🍌 4. Ciclo de entrenamiento por épocas con agrupación 🐒 🐵
    entrenar converger 🐒epoca_actual <= max_epocas && 🐒error_perdida > umbral_convergencia🐵🐵 :
        ajustar mapa_activacion <- 🐒muestras_entrada @ matriz_pesos + vector_sesgo ~> mapa_activacion🐵
        ajustar error_perdida <- error_perdida - 🐒error_perdida * tasa_alfa ^ 2🐵
        ajustar epoca_actual <- epoca_actual + 1
    ;

    sinapsis peso confianza_modelo <- 1.0 - error_perdida

    🍌 5. Evaluación obligatoria de 3 caminos
    evaluar confianza_modelo >= 0.85
    activar :
        ajustar red_convergente <- activo
        proyectar "Modelo ACTIVADO. Confianza óptima:", confianza_modelo, red_convergente
    ;
    recalibrar confianza_modelo >= 0.65 :
        ajustar red_convergente <- inactivo
        ajustar tasa_alfa <- tasa_alfa * 0.50
        proyectar "Modelo en RECALIBRACION. Nueva tasa alfa:", tasa_alfa
    ;
    descartar :
        ajustar red_convergente <- inactivo
        proyectar "Modelo DESCARTADO por subajuste crítico. Error:", error_perdida
    ;

    proyectar "Total de épocas ejecutadas:", epoca_actual, "Estado:", red_convergente
;`;

export const QUICK_INSERT_TOKENS = [
  { token: '🐒', label: '🐒 abrir' },
  { token: '🐵', label: '🐵 cerrar' },
  { token: '🍌 ', label: '🍌 comentario' },
  { token: ' <- ', label: '<-' },
  { token: ' -> ', label: '->' },
  { token: ' ~> ', label: '~>' },
  { token: ' @ ', label: '@' },
];

export const CACOMIXTLE_TAXONOMY = [
  { key: 'Especie', value: 'Bassariscus astutus' },
  { key: 'Origen', value: 'Michoacán, México' },
  { key: 'Naturaleza', value: 'Agilidad sensorial, precisión y adaptabilidad' },
];

export const VISION_PILLARS = [
  {
    index: '01',
    title: 'Software ágil y ligero',
    description:
      'Construimos sistemas rápidos y claros, sin sobrecarga ni complejidad innecesaria.',
  },
  {
    index: '02',
    title: 'Tecnología propia para IA',
    description:
      'Con Comix (.cmx) acercamos las matemáticas de Machine Learning directamente al código.',
  },
  {
    index: '03',
    title: 'Ingeniería desde Michoacán',
    description:
      'Desarrollamos software e inteligencia artificial con rigor técnico e identidad propia.',
  },
];

export const TEAM_MEMBERS = [
  {
    id: 'salvador',
    name: 'Salvador Alejos',
    initials: 'SA',
    role: 'Desarrollo de Software & IA',
    socials: {
      github: 'https://github.com/salvaalejos',
      linkedin: 'https://www.linkedin.com/in/salvaalejos/',
      instagram: 'https://www.instagram.com/saalvaalejos/',
    },
  },
  {
    id: 'mariana',
    name: 'Mariana Meneses',
    initials: 'MM',
    role: 'Desarrollo de Software & IA',
    socials: {
      github: 'https://github.com/msdiaz2109',
      linkedin: 'https://www.linkedin.com/in/mariana-sof%C3%ADa-meneses-d%C3%ADaz-2790863b5/',
      instagram: 'https://www.instagram.com/mariana_smdz/',
    },
  },
];

export const COMIX_TYPES = [
  {
    name: 'indice',
    kind: 'Entero discreto',
    description:
      'Enteros exactos para épocas, tamaño de lote, neuronas por capa, semillas y pasos de iteración.',
    example: 'sinapsis indice max_epocas <- 50',
  },
  {
    name: 'peso',
    kind: 'Punto flotante (IEEE 754)',
    description:
      'Pesos sinápticos, sesgos, tasas de aprendizaje, pérdida y probabilidades. Exige dígito antes y después del punto (0.05, no .05).',
    example: 'sinapsis peso tasa_alfa <- 0.05',
  },
  {
    name: 'tensor',
    kind: 'Estructura N-dimensional',
    description:
      'Vectores 1D y matrices 2D/ND construidos con literales [...] sobre los que operan @ y ~>.',
    example: 'sinapsis tensor pesos <- [[0.50, -0.20], [0.30, 0.75]]',
  },
  {
    name: 'corpus',
    kind: 'Secuencia textual UTF-8',
    description:
      'Cadenas inmutables entre comillas dobles: nombres de modelos, rutas de datasets, etiquetas y mensajes.',
    example: 'sinapsis corpus modelo <- "Red-Cacomixtle-v1"',
  },
  {
    name: 'pulso',
    kind: 'Estado sináptico binario',
    description:
      'Estado neuronal o condición de parada temprana. Solo admite los tokens reservados activo e inactivo.',
    example: 'sinapsis pulso red_convergente <- inactivo',
  },
];

export const COMIX_OPERATORS = [
  {
    symbol: '<-',
    name: 'Enlace sináptico (Asignación)',
    description:
      'Vincula el resultado de una expresión a una sinapsis al declararla (sinapsis) o recalibrarla (ajustar).',
    example: 'sinapsis peso tasa_alfa <- 0.05',
  },
  {
    symbol: '->',
    name: 'Canal de ingesta',
    description:
      'Dirige una fuente de datos etiquetada (cadena corpus) hacia la sinapsis destino dentro de ingestar.',
    example: 'ingestar "lote_sierra_michoacan.cmx_data" -> muestras_entrada',
  },
  {
    symbol: '~>',
    name: 'Tubería de capa (Forward pass)',
    description:
      'Propaga un tensor o pre-activación hacia la siguiente capa o filtro en el sentido natural del flujo.',
    example: 'ajustar salida <- 🐒muestras @ pesos + sesgo ~> mapa_activacion🐵',
  },
  {
    symbol: '@',
    name: 'Producto matricial',
    description:
      'Ejecuta producto punto o multiplicación matricial (A·B) con precedencia superior a * y +.',
    example: 'sinapsis tensor capa <- entrada @ pesos + sesgo',
  },
];

export const COMIX_PRECEDENCE_LEVELS = [
  { level: '1 (máx.)', ops: '🐒 ... 🐵, [ ... ]', category: 'Agrupación con monitos y literal de tensor', assoc: 'No aplica' },
  { level: '2', ops: '- (unario), !', category: 'Inversión de signo e inhibición', assoc: 'Derecha' },
  { level: '3', ops: '^', category: 'Potenciación', assoc: 'Derecha' },
  { level: '4', ops: '@', category: 'Producto matricial', assoc: 'Izquierda' },
  { level: '5', ops: '*, /, %', category: 'Escalamiento, división y módulo', assoc: 'Izquierda' },
  { level: '6', ops: '+, -', category: 'Sesgo y error residual', assoc: 'Izquierda' },
  { level: '7', ops: '~>', category: 'Tubería de propagación de capas', assoc: 'Izquierda' },
  { level: '8', ops: '>, <, >=, <=', category: 'Comparación de umbrales', assoc: 'Izquierda' },
  { level: '9', ops: '==, !=', category: 'Equivalencia y divergencia', assoc: 'Izquierda' },
  { level: '10', ops: '&&', category: 'Conjunción sináptica', assoc: 'Izquierda' },
  { level: '11', ops: '||', category: 'Disyunción sináptica', assoc: 'Izquierda' },
  { level: '12 (mín.)', ops: '<-, ->', category: 'Enlace sináptico y canal de ingesta', assoc: 'Derecha (<-)' },
];

export const COMIX_CONTROL_SNIPPETS = {
  evaluar: `🍌 Condicional obligatorio de 3 caminos (sin ':' tras evaluar)
evaluar confianza_modelo >= 0.85
activar :
  ajustar red_convergente <- activo
  proyectar "Modelo ACTIVADO:", confianza_modelo, red_convergente
;
recalibrar confianza_modelo >= 0.65 :
  ajustar tasa_alfa <- tasa_alfa * 0.50
  proyectar "Modelo en RECALIBRACION:", tasa_alfa
;
descartar :
  ajustar red_convergente <- inactivo
  proyectar "Modelo DESCARTADO:", error_perdida
;`,
  entrenar: `🍌 Ciclo iterativo orientado a épocas y convergencia (agrupado con 🐒 ... 🐵)
entrenar converger 🐒epoca_actual <= max_epocas && 🐒error_perdida > umbral_convergencia🐵🐵 :
  ajustar mapa_activacion <- 🐒muestras_entrada @ matriz_pesos + vector_sesgo ~> mapa_activacion🐵
  ajustar error_perdida <- error_perdida - 🐒error_perdida * tasa_alfa ^ 2🐵
  ajustar epoca_actual <- epoca_actual + 1
;`,
  comentarios: `🍌 Comentario de una sola línea (texto en la misma línea tras el emoji banana)

🍌
Comentario de bloque multilínea:
abre con banana + salto de línea y cierra con otra banana al final.
Agrupación de expresiones: 🐒 a + b 🐵 * c
🍌`,
};

export const COMIX_INVALID_EXAMPLES = [
  {
    title: 'Caso 1: ";" en instrucción simple y rama recalibrar omitida',
    code: `arquitectura RedInvalidaUno :
  sinapsis peso precision <- 0.91;  🍌 ERROR 1: ';' prohibido en línea simple
  evaluar precision >= 0.80
  activar :
    proyectar "Modelo aprobado"
  ;
  descartar :                       🍌 ERROR 2: falta la rama 'recalibrar'
    proyectar "Modelo rechazado"
  ;
;`,
    reason:
      'El ";" cierra prematuramente el bloque raíz y la regla decisionEvaluar exige declarar activar, recalibrar <cond> y descartar.',
  },
  {
    title: 'Caso 2: palabras prohibidas y literal de peso malformado',
    code: `arquitectura RedInvalidaDos :
  flotante tasa <- .05   🍌 ERROR 1: 'flotante' prohibido y '.05' sin parte entera
  mientras tasa < 1.0 :  🍌 ERROR 2: usa 'entrenar converger'
    ajustar tasa <- tasa + 0.1
  ;
;`,
    reason:
      'Comix prohíbe traducciones literales como flotante o mientras, y LIT_PESO exige al menos un dígito entero antes del punto (0.05).',
  },
];

export const NERVOUS_SYSTEM_MAP = [
  {
    step: '01',
    biology: 'Percepción sensorial',
    comix: 'ingestar -> + corpus',
    detail: 'Los sentidos captan el entorno; `ingestar "ruta" -> destino` carga las muestras.',
  },
  {
    step: '02',
    biology: 'Impulsos sinápticos',
    comix: 'sinapsis + @ + ~>',
    detail: 'Las `sinapsis` guardan memoria tipada y propagan tensores con `@` y `~>`.',
  },
  {
    step: '03',
    biology: 'Adaptación por experiencia',
    comix: 'entrenar converger + ajustar',
    detail: 'Cada época recalibra pesos con `ajustar` hasta alcanzar convergencia.',
  },
  {
    step: '04',
    biology: 'Reflejo de precisión',
    comix: 'evaluar (3 caminos)',
    detail: 'Ante cada umbral se elige obligatoriamente: `activar`, `recalibrar` o `descartar`.',
  },
];

export const SYNTAX_COMPARISON = [
  {
    concept: 'Contenedor raíz',
    traditional: 'class Net(nn.Module): ...',
    comix: 'arquitectura ClasificadorCacomixtle : ... ;',
  },
  {
    concept: 'Variables tipadas',
    traditional: 'int epocas = 50; float lr = 0.05;',
    comix: 'sinapsis indice max_epocas <- 50 · sinapsis peso tasa <- 0.05',
  },
  {
    concept: 'Estado binario',
    traditional: 'bool active = false;',
    comix: 'sinapsis pulso red_convergente <- inactivo',
  },
  {
    concept: 'Agrupación y forward pass',
    traditional: 'act(matmul(X, W) + b)',
    comix: '🐒X @ W + b ~> capa_salida🐵',
  },
  {
    concept: 'Ciclo de entrenamiento',
    traditional: 'while (ep <= max && loss > min) { ... }',
    comix: 'entrenar converger 🐒ep <= max && loss > min🐵 : ... ;',
  },
  {
    concept: 'Decisión ante umbral',
    traditional: 'if / else if / else (opcional)',
    comix: 'evaluar cond activar : ... ; recalibrar cond2 : ... ; descartar : ... ;',
  },
  {
    concept: 'Comentarios',
    traditional: '// comentario  |  /* bloque */',
    comix: '🍌 una línea  |  🍌 salto ... 🍌',
  },
];

export const ACTIVE_EXTERNAL_PROJECTS = [
  {
    index: '02',
    category: 'Visión Artificial · Drones',
    status: 'Repositorio activo',
    title: 'Detección de Humedad y Fisuras en Tiempo Real',
    description:
      'Modelo de visión artificial diseñado para inspeccionar y detectar patologías en estructuras (humedad y fisuras) en tiempo real mediante drones.',
    repoUrl: 'https://github.com/salvaalejos/modelo-humedad-fisuras',
    tags: ['Visión Artificial', 'Tiempo Real', 'Drones', 'Inspección Estructural'],
  },
];

export const UPCOMING_PROJECTS = [
  {
    index: '03',
    category: 'Compilador & Tooling',
    title: 'Comix CLI & Language Server',
    description:
      'Compilador nativo basado en la gramática ANTLR4 (Comix.g4) con diagnósticos en editor y formateador oficial.',
  },
  {
    index: '04',
    category: 'Edge AI',
    title: 'Telemetría Autónoma de Campo',
    description:
      'Despliegue de modelos compactos para análisis en sitio con baja latencia y consumo reducido.',
  },
  {
    index: '05',
    category: 'Software Aplicado',
    title: 'Automatización Inteligente',
    description:
      'Herramientas de software e IA auditables diseñadas para procesos técnicos reales.',
  },
];

export const TUTORIAL_LESSONS = [
  {
    id: 'mision-01',
    number: '01',
    title: 'Tu primera arquitectura y sinapsis',
    badge: 'FUNDAMENTOS',
    summary:
      'Todo archivo .cmx vive dentro de una arquitectura que abre con : y cierra con ;. Las variables se declaran con sinapsis <tipo> <nombre> <- <valor>, sin punto y coma al final, y los comentarios usan 🍌.',
    syntaxTip: `🍌 Comentario de una línea
arquitectura MiPrimeraRed :
  sinapsis corpus nombre <- "Comix-v1"
  sinapsis indice epocas <- 30
  sinapsis peso tasa <- 0.05
  sinapsis pulso lista <- activo
;`,
    hint: 'Agrega sinapsis peso tasa_alfa <- 0.05 (con el 0 antes del punto) y sinapsis pulso lista <- activo. No pongas ";" al final de esas líneas.',
    starterCode: `🍌 Misión 01: Declara tus primeras sinapsis
arquitectura DespertarCacomixtle :
  sinapsis corpus nombre <- "Sensor-Michoacan"
  sinapsis indice max_epocas <- 30
  🍌 Declara aquí: sinapsis peso tasa_alfa <- 0.05
  🍌 Declara aquí: sinapsis pulso lista <- activo

  proyectar "Modelo listo:", nombre
;`,
    solutionCode: `🍌 Misión 01: Declara tus primeras sinapsis
arquitectura DespertarCacomixtle :
  sinapsis corpus nombre <- "Sensor-Michoacan"
  sinapsis indice max_epocas <- 30
  sinapsis peso tasa_alfa <- 0.05
  sinapsis pulso lista <- activo

  proyectar "Modelo listo:", nombre
;`,
    objectives: [
      {
        id: 'arch',
        label: 'Bloque raíz arquitectura ... : ... ; bien cerrado',
        test: (code) => /arquitectura\s+[a-zA-Z_][a-zA-Z0-9_]*\s*:/.test(code),
      },
      {
        id: 'peso',
        label: 'Declarar sinapsis peso tasa_alfa <- 0.05',
        test: (code) => /sinapsis\s+peso\s+tasa_alfa\s*<-\s*\d+\.\d+/.test(code),
      },
      {
        id: 'pulso',
        label: 'Declarar sinapsis pulso con literal activo o inactivo',
        test: (code) =>
          /sinapsis\s+pulso\s+[a-zA-Z_][a-zA-Z0-9_]*\s*<-\s*(activo|inactivo)\b/.test(code),
      },
    ],
  },
  {
    id: 'mision-02',
    number: '02',
    title: 'Tensores, @, ~> y agrupación 🐒 🐵',
    badge: 'ÁLGEBRA ML',
    summary:
      'En Comix.g4 los literales matriciales usan [...], el producto matricial usa @, el forward pass usa ~> y para agrupar expresiones (como paréntesis) se usan los monitos 🐒 y 🐵.',
    syntaxTip: `sinapsis tensor entrada <- [[0.90, 0.40], [0.25, 0.80]]
sinapsis tensor pesos <- [[0.50, -0.20], [0.30, 0.75]]
sinapsis tensor sesgo <- [0.05, 0.05]
ajustar salida <- 🐒entrada @ pesos + sesgo ~> salida🐵`,
    hint: 'Usa los botones rápidos 🐒 y 🐵 encima del editor para escribir: ajustar mapa_activacion <- 🐒muestras @ pesos + sesgo ~> mapa_activacion🐵',
    starterCode: `🍌 Misión 02: Construye tu primer forward pass
arquitectura CapaDensa :
  sinapsis tensor muestras <- [[0.90, 0.40], [0.25, 0.80]]
  sinapsis tensor pesos <- [[0.50, -0.20], [0.30, 0.75]]
  sinapsis tensor sesgo <- [0.05, 0.05]
  sinapsis tensor mapa_activacion <- [0.0, 0.0]

  🍌 Recalibra mapa_activacion usando 🐒 ... 🐵, @, + y ~>
  ajustar mapa_activacion <- [0.0, 0.0]

  proyectar "Activación:", mapa_activacion
;`,
    solutionCode: `🍌 Misión 02: Construye tu primer forward pass
arquitectura CapaDensa :
  sinapsis tensor muestras <- [[0.90, 0.40], [0.25, 0.80]]
  sinapsis tensor pesos <- [[0.50, -0.20], [0.30, 0.75]]
  sinapsis tensor sesgo <- [0.05, 0.05]
  sinapsis tensor mapa_activacion <- [0.0, 0.0]

  ajustar mapa_activacion <- 🐒muestras @ pesos + sesgo ~> mapa_activacion🐵

  proyectar "Activación:", mapa_activacion
;`,
    objectives: [
      {
        id: 'group',
        label: 'Agrupar la expresión con 🐒 y 🐵',
        test: (code) => /ajustar[^\n]*🐒[^\n]*🐵/.test(code),
      },
      {
        id: 'matmul',
        label: 'Usar producto matricial @ dentro de ajustar',
        test: (code) => /ajustar\s+\w+\s*<-[^\n]*@/.test(code),
      },
      {
        id: 'pipe',
        label: 'Propagar el resultado con la tubería ~>',
        test: (code) => /ajustar\s+\w+\s*<-[^\n]*~>/.test(code),
      },
    ],
  },
  {
    id: 'mision-03',
    number: '03',
    title: 'Ingesta con -> y telemetría',
    badge: 'ENTRADA / SALIDA',
    summary:
      'Alimenta tu red con ingestar "archivo" -> destino (canal de ingesta ->) y reporta múltiples valores separados por coma mediante proyectar.',
    syntaxTip: `ingestar "lote_sierra_michoacan.cmx_data" -> muestras_entrada
proyectar "Lote cargado:", muestras_entrada, activo`,
    hint: 'Agrega ingestar "sierra_michoacan.cmx_data" -> muestras_entrada y cambia proyectar para emitir al menos 2 valores separados por coma.',
    starterCode: `🍌 Misión 03: Conecta el canal de ingesta y emite telemetría
arquitectura SensorBosque :
  sinapsis corpus nombre_red <- "BioAcustica-v1"
  sinapsis tensor muestras_entrada <- [[0.0, 0.0]]

  🍌 Usa ingestar "ruta" -> muestras_entrada aquí


  🍌 Emite al menos 2 expresiones separadas por coma con proyectar
  proyectar "Esperando datos"
;`,
    solutionCode: `🍌 Misión 03: Conecta el canal de ingesta y emite telemetría
arquitectura SensorBosque :
  sinapsis corpus nombre_red <- "BioAcustica-v1"
  sinapsis tensor muestras_entrada <- [[0.0, 0.0]]

  ingestar "sierra_michoacan.cmx_data" -> muestras_entrada

  proyectar "Lote cargado para:", nombre_red, activo
;`,
    objectives: [
      {
        id: 'ingestar',
        label: 'Cargar una fuente etiquetada con ingestar "..." -> destino',
        test: (code) => /ingestar\s+"[^"]+"\s*->\s*[a-zA-Z_][a-zA-Z0-9_]*/.test(code),
      },
      {
        id: 'proyectar-multi',
        label: 'Emitir 2 o más expresiones separadas por coma en proyectar',
        test: (code) => /proyectar\s+[^\n,]+,[^\n]+/.test(code),
      },
    ],
  },
  {
    id: 'mision-04',
    number: '04',
    title: 'Entrenar hasta converger',
    badge: 'ITERACIÓN',
    summary:
      'Comix elimina while y for. Para iterar por épocas existe entrenar converger <condicion> : ... ;. Agrupa expresiones complejas con 🐒 ... 🐵 y actualiza variables con ajustar.',
    syntaxTip: `entrenar converger 🐒epoca <= max_epocas && error_perdida > 0.15🐵 :
  ajustar error_perdida <- error_perdida - 🐒error_perdida * tasa_alfa🐵
  ajustar epoca <- epoca + 1
;`,
    hint: 'Usa entrenar converger 🐒epoca_actual <= max_epocas && error_perdida > umbral🐵 : y dentro actualiza error_perdida y epoca_actual con ajustar. Cierra con ;.',
    starterCode: `🍌 Misión 04: Crea tu ciclo de convergencia
arquitectura EntrenamientoBase :
  sinapsis indice epoca_actual <- 1
  sinapsis indice max_epocas <- 20
  sinapsis peso tasa_alfa <- 0.10
  sinapsis peso error_perdida <- 0.80
  sinapsis peso umbral <- 0.15

  🍌 Escribe aquí el bloque entrenar converger ... : ... ;


  proyectar "Entrenamiento finalizado. Error:", error_perdida
;`,
    solutionCode: `🍌 Misión 04: Crea tu ciclo de convergencia
arquitectura EntrenamientoBase :
  sinapsis indice epoca_actual <- 1
  sinapsis indice max_epocas <- 20
  sinapsis peso tasa_alfa <- 0.10
  sinapsis peso error_perdida <- 0.80
  sinapsis peso umbral <- 0.15

  entrenar converger 🐒epoca_actual <= max_epocas && error_perdida > umbral🐵 :
    ajustar error_perdida <- error_perdida - 🐒error_perdida * tasa_alfa🐵
    ajustar epoca_actual <- epoca_actual + 1
  ;

  proyectar "Entrenamiento finalizado. Error:", error_perdida
;`,
    objectives: [
      {
        id: 'loop',
        label: 'Declarar ciclo entrenar converger <condicion> :',
        test: (code) => /entrenar\s+converger\s+[^:\n]+:/.test(code),
      },
      {
        id: 'conj',
        label: 'Combinar condiciones con conjunción sináptica &&',
        test: (code) => /entrenar\s+converger[^\n]*&&/.test(code),
      },
      {
        id: 'ajustar-loop',
        label: 'Actualizar error_perdida y epoca_actual con ajustar',
        test: (code) =>
          /ajustar\s+error_perdida\s*<-/.test(code) && /ajustar\s+epoca_actual\s*<-/.test(code),
      },
    ],
  },
  {
    id: 'mision-05',
    number: '05',
    title: 'Los 3 caminos obligatorios de evaluar',
    badge: 'DECISIÓN ML',
    summary:
      'En Machine Learning un if/else binario oculta la zona de incertidumbre. Por eso evaluar exige siempre tres ramas: activar, recalibrar <cond2> y descartar.',
    syntaxTip: `evaluar confianza >= 0.85
activar :
  ajustar pulso_red <- activo
  proyectar "Activado"
;
recalibrar confianza >= 0.65 :
  ajustar tasa_alfa <- tasa_alfa * 0.50
;
descartar :
  ajustar pulso_red <- inactivo
;`,
    hint: 'Agrega las dos ramas que faltan justo después de activar : ... ; -> recalibrar confianza >= 0.65 : ... ; y descartar : ... ;.',
    starterCode: `🍌 Misión 05: Completa los 3 caminos obligatorios
arquitectura EvaluadorNocturno :
  sinapsis peso confianza <- 0.91
  sinapsis peso tasa_alfa <- 0.05
  sinapsis pulso pulso_red <- inactivo

  evaluar confianza >= 0.85
  activar :
    ajustar pulso_red <- activo
    proyectar "Modelo ACTIVADO:", confianza, pulso_red
  ;
  🍌 Agrega aquí recalibrar confianza >= 0.65 : ... ;
  🍌 Agrega aquí descartar : ... ;
;`,
    solutionCode: `🍌 Misión 05: Completa los 3 caminos obligatorios
arquitectura EvaluadorNocturno :
  sinapsis peso confianza <- 0.91
  sinapsis peso tasa_alfa <- 0.05
  sinapsis pulso pulso_red <- inactivo

  evaluar confianza >= 0.85
  activar :
    ajustar pulso_red <- activo
    proyectar "Modelo ACTIVADO:", confianza, pulso_red
  ;
  recalibrar confianza >= 0.65 :
    ajustar pulso_red <- inactivo
    ajustar tasa_alfa <- tasa_alfa * 0.50
    proyectar "Modelo en RECALIBRACION:", tasa_alfa
  ;
  descartar :
    ajustar pulso_red <- inactivo
    proyectar "Modelo DESCARTADO:", confianza
  ;
;`,
    objectives: [
      {
        id: 'activar',
        label: 'Rama activar : ... ; presente',
        test: (code) => /\bactivar\s*:/.test(code),
      },
      {
        id: 'recalibrar',
        label: 'Rama recalibrar <condicion> : ... ; presente',
        test: (code) => /\brecalibrar\s+[^:\n]+:/.test(code),
      },
      {
        id: 'descartar',
        label: 'Rama descartar : ... ; presente',
        test: (code) => /\bdescartar\s*:/.test(code),
      },
    ],
  },
  {
    id: 'mision-06',
    number: '06',
    title: 'Cazador de errores (Reto ANTLR4)',
    badge: 'RETO FINAL',
    summary:
      'Este programa tiene 4 errores clásicos que el parser ANTLR4 (Comix.g4) rechaza de inmediato. Repara cada uno para que compile y se ejecute en el Visitor real.',
    syntaxTip: `Reglas de oro de Comix.g4:
• Sin ';' en instrucciones simples
• Sin palabras prohibidas (flotante, mientras, if)
• Decimales con dígito entero (0.05, nunca .05)
• evaluar siempre lleva activar + recalibrar + descartar`,
    hint: 'Son 4 arreglos: (1) cambia "flotante" por "sinapsis peso" y ".05" por "0.05", (2) quita el ";" de la línea de precision, (3) cambia "mientras" por "entrenar converger", (4) agrega la rama "recalibrar precision >= 0.65 : ... ;".',
    starterCode: `🍌
Reto Final: Repara todos los errores de Comix.g4
🍌
arquitectura RetoCacomixtle :
  flotante tasa <- .05
  sinapsis peso precision <- 0.88;
  sinapsis indice epoca <- 1

  mientras epoca <= 5 :
    ajustar epoca <- epoca + 1
  ;

  evaluar precision >= 0.80
  activar :
    proyectar "Reto superado con precisión:", precision
  ;
  descartar :
    proyectar "Modelo rechazado:", precision
  ;
;`,
    solutionCode: `🍌
Reto Final: Repara todos los errores de Comix.g4
🍌
arquitectura RetoCacomixtle :
  sinapsis peso tasa <- 0.05
  sinapsis peso precision <- 0.88
  sinapsis indice epoca <- 1

  entrenar converger epoca <= 5 :
    ajustar epoca <- epoca + 1
  ;

  evaluar precision >= 0.80
  activar :
    proyectar "Reto superado con precisión:", precision
  ;
  recalibrar precision >= 0.65 :
    ajustar tasa <- tasa * 0.50
    proyectar "Recalibrando tasa:", tasa
  ;
  descartar :
    proyectar "Modelo rechazado:", precision
  ;
;`,
    objectives: [
      {
        id: 'no-forbidden',
        label: 'Eliminar palabras prohibidas (flotante, mientras) y usar sintaxis Comix',
        test: (code) =>
          !/\b(flotante|mientras)\b/.test(code) &&
          /sinapsis\s+peso\s+tasa\s*<-\s*0\.05/.test(code) &&
          /entrenar\s+converger/.test(code),
      },
      {
        id: 'no-semicolon',
        label: 'Quitar el ";" indebido de sinapsis peso precision',
        test: (code) => !/sinapsis\s+peso\s+precision[^\n]*;/.test(code),
      },
      {
        id: 'three-branches',
        label: 'Añadir la rama obligatoria recalibrar <cond> : ... ;',
        test: (code) => /\brecalibrar\s+[^:\n]+:/.test(code),
      },
    ],
  },
];

export const COMIX_DOCS_RUNNABLE_SNIPPETS = {
  evaluar: `🍌 Ejemplo ejecutable: Condicional obligatorio de 3 caminos (decisionEvaluar)
arquitectura DecisionEvaluar :
  sinapsis peso confianza_modelo <- 0.78
  sinapsis peso tasa_alfa <- 0.05
  sinapsis peso error_perdida <- 0.22
  sinapsis pulso red_convergente <- inactivo

  evaluar confianza_modelo >= 0.85
  activar :
    ajustar red_convergente <- activo
    proyectar "Modelo ACTIVADO:", confianza_modelo, red_convergente
  ;
  recalibrar confianza_modelo >= 0.65 :
    ajustar tasa_alfa <- tasa_alfa * 0.50
    proyectar "Modelo en RECALIBRACION:", tasa_alfa
  ;
  descartar :
    ajustar red_convergente <- inactivo
    proyectar "Modelo DESCARTADO:", error_perdida
  ;
;`,
  entrenar: `🍌 Ejemplo ejecutable: Ciclo entrenar converger (cicloEntrenar)
arquitectura CicloEntrenar :
  sinapsis indice epoca_actual <- 1
  sinapsis indice max_epocas <- 15
  sinapsis peso tasa_alfa <- 0.12
  sinapsis peso error_perdida <- 0.80
  sinapsis peso umbral_convergencia <- 0.20

  entrenar converger 🐒epoca_actual <= max_epocas && 🐒error_perdida > umbral_convergencia🐵🐵 :
    ajustar error_perdida <- error_perdida - 🐒error_perdida * tasa_alfa🐵
    ajustar epoca_actual <- epoca_actual + 1
  ;

  proyectar "Épocas completadas:", epoca_actual, "Error final:", error_perdida
;`,
  comentarios: `🍌 Comentario de una sola línea (texto en la misma línea tras el emoji banana)

🍌
Comentario de bloque multilínea:
abre con banana + salto de línea y cierra con otra banana al final.
Agrupación de expresiones: 🐒 a + b 🐵 * c
🍌
arquitectura DemoComentariosYGrupos :
  sinapsis indice a <- 4
  sinapsis indice b <- 6
  sinapsis indice c <- 3
  sinapsis indice resultado <- 🐒a + b🐵 * c
  proyectar "Resultado agrupado (4 + 6) * 3 =", resultado
;`,
};

export const PLAYGROUND_EXAMPLES = [
  {
    id: 'clasificador-cacomixtle',
    group: 'Oficiales',
    label: 'Clasificador Cacomixtle (Completo)',
    filename: 'clasificador_cacomixtle.cmx',
    code: PLAYGROUND_DEFAULT_CODE,
  },
  {
    id: 'valido-visitor-completo',
    group: 'Oficiales',
    label: 'Visitor Completo (Precedencia + Flujo)',
    filename: 'valido1_visitor_completo.cmx',
    code: `🍌 Caso válido 1: Precedencia, variables, evaluar de 3 caminos y ciclo
arquitectura PruebaVisitorCompleta :
  sinapsis corpus nombre_prueba <- "Validacion Completa del Visitor"
  sinapsis indice contador <- 1
  sinapsis indice limite <- 3
  sinapsis peso tasa_aprendizaje <- 0.05
  sinapsis peso factor_escala <- 2.5
  sinapsis pulso sistema_listo <- activo

  proyectar "=== INICIANDO:", nombre_prueba, "==="
  sinapsis indice resultado_aritmetico <- 10 + 5 * 2 - 8 / 4
  proyectar "Resultado de precedencia (10 + 5 * 2 - 8 / 4):", resultado_aritmetico

  sinapsis peso calculo_flotante <- tasa_aprendizaje * factor_escala + 1.0
  proyectar "Calculo flotante:", calculo_flotante

  evaluar resultado_aritmetico == 18
  activar :
    proyectar "RAMA IF (activar): El resultado es exactamente 18"
  ;
  recalibrar resultado_aritmetico > 10 :
    proyectar "RAMA ELSE IF (recalibrar): Mayor a 10"
  ;
  descartar :
    proyectar "RAMA ELSE (descartar): Otro caso"
  ;

  entrenar converger contador <= limite :
    proyectar "Iteracion:", contador
    ajustar contador <- contador + 1
  ;
;`,
  },
  {
    id: 'valido-expresiones-tarea',
    group: 'Oficiales',
    label: '9 Expresiones Aritméticas y Lógicas',
    filename: 'valido2_expresiones_tarea.cmx',
    code: `🍌 Caso válido 2: Evaluación de las 9 expresiones aritméticas y lógicas
arquitectura ExpresionesTareaVisitor :
  sinapsis indice a <- 2
  sinapsis indice b <- 3
  sinapsis indice valor <- 5
  sinapsis indice y <- 4

  sinapsis indice exp1 <- a + b * 🐒3 + 1🐵 - 6
  sinapsis indice exp2 <- 🐒3 + 4🐵 * 🐒2 - 1🐵
  sinapsis indice exp3 <- 10 + valor * 4
  sinapsis peso exp4 <- 5 + 3 * 4 + 2 / 3
  sinapsis indice exp5 <- 10 + y
  sinapsis pulso exp6 <- 10 > 4
  sinapsis pulso exp7 <- 5 + 2 > 3 * 4
  sinapsis indice exp8 <- 🐒20 - valor🐵 / 5 + 3
  sinapsis indice exp9 <- 5 + 3 * 2

  proyectar "1:", exp1, "| 2:", exp2, "| 3:", exp3
  proyectar "4:", exp4, "| 5:", exp5, "| 6:", exp6
  proyectar "7:", exp7, "| 8:", exp8, "| 9:", exp9
;`,
  },
  ...TUTORIAL_LESSONS.map((lesson) => ({
    id: `tutorial-${lesson.id}`,
    group: 'Tutorial (Misiones 01–06)',
    label: `Misión ${lesson.number} — ${lesson.title}`,
    filename: `mision_${lesson.number}.cmx`,
    code: lesson.solutionCode,
  })),
  {
    id: 'error-tres-caminos',
    group: 'Pruebas de Errores',
    label: 'Error Sintáctico: ";" y 3 caminos incompletos',
    filename: 'invalido1_tres_caminos.cmx',
    code: COMIX_INVALID_EXAMPLES[0].code,
  },
  {
    id: 'error-palabras-prohibidas',
    group: 'Pruebas de Errores',
    label: 'Error Léxico/Sintáctico: Palabras prohibidas',
    filename: 'invalido2_palabras_prohibidas.cmx',
    code: COMIX_INVALID_EXAMPLES[1].code,
  },
  {
    id: 'warning-division-cero',
    group: 'Pruebas de Errores',
    label: 'Advertencia Semántica: División entre cero',
    filename: 'invalido3_visitor_division_cero.cmx',
    code: `🍌 Caso semántico: División entre cero protegida por el Visitor
arquitectura PruebaInvalidaDivisionCero :
  sinapsis indice dividendo <- 100
  sinapsis indice cero <- 0
  sinapsis indice divisor_calculado <- 5 - 5

  sinapsis indice resultado1 <- dividendo / 0
  sinapsis indice resultado2 <- dividendo / cero
  sinapsis indice resultado3 <- dividendo / divisor_calculado

  proyectar "Resultados seguros:", resultado1, resultado2, resultado3
;`,
  },
  {
    id: 'warning-variable-no-declarada',
    group: 'Pruebas de Errores',
    label: 'Advertencia Semántica: Variable no declarada',
    filename: 'invalido4_visitor_variable_no_declarada.cmx',
    code: `🍌 Caso semántico: Lectura de variable no declarada en memoria
arquitectura PruebaInvalidaVariableNoDeclarada :
  sinapsis indice variable_valida <- 50
  sinapsis indice calculo_con_error <- variable_valida + variable_fantasma * 2
  proyectar "Resultado con fallback 0:", calculo_con_error
;`,
  },
];
