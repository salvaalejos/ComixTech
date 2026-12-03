/**
 * Datos didácticos y minijuegos interactivos de sintaxis para Comix (.cmx).
 * Todas las reglas reflejan fielmente la gramática oficial Comix.g4 (ANTLR4).
 */

export const MISSION_WARMUPS = {
  'mision-01': {
    type: 'fill-blanks',
    tag: 'COMPLETA LOS HUECOS',
    title: 'Arma tu primera arquitectura .cmx',
    instruction:
      'Haz clic en las fichas del banco inferior para rellenar cada espacio vacío en orden (o selecciona primero el hueco que quieras llenar).',
    lines: [
      [
        { blankId: 'b1' },
        { text: ' RedInicial :' },
      ],
      [
        { text: '  sinapsis ' },
        { blankId: 'b2' },
        { text: ' tasa_alfa <- 0.05' },
      ],
      [
        { text: '  sinapsis pulso lista ' },
        { blankId: 'b3' },
        { text: ' ' },
        { blankId: 'b4' },
      ],
      [{ text: ';' }],
    ],
    blanks: {
      b1: {
        answer: 'arquitectura',
        hint: 'Todo programa Comix comienza con la palabra clave que define el contenedor raíz.',
      },
      b2: {
        answer: 'peso',
        hint: '0.05 es un número decimal de punto flotante; su tipo nativo en Comix es peso.',
      },
      b3: {
        answer: '<-',
        hint: 'El enlace sináptico que asigna un valor a una sinapsis es la flecha izquierda <-.',
      },
      b4: {
        answer: 'activo',
        hint: 'El tipo pulso solo acepta los literales reservados activo o inactivo.',
      },
    },
    bank: ['arquitectura', 'peso', '<-', 'activo', 'float', 'true'],
    successNote:
      '¡Exacto! Recuerda: las líneas simples nunca llevan ";" al final; el ";" solo cierra bloques abiertos con ":".',
  },

  'mision-02': {
    type: 'token-order',
    tag: 'ORDENA LA EXPRESIÓN',
    title: 'Ensambla el forward pass con 🐒 🐵, @ y ~>',
    instruction:
      'Construye la línea válida para recalibrar "salida" multiplicando matrices (entrada @ pesos), sumando sesgo y propagando hacia salida dentro de 🐒 ... 🐵.',
    target: [
      'ajustar',
      'salida',
      '<-',
      '🐒',
      'entrada',
      '@',
      'pesos',
      '+ sesgo',
      '~>',
      'salida',
      '🐵',
    ],
    initialBank: [
      { id: 't1', label: '🐒' },
      { id: 't2', label: 'ajustar' },
      { id: 't3', label: '@', },
      { id: 't4', label: 'salida' },
      { id: 't5', label: '~>' },
      { id: 't6', label: '<-' },
      { id: 't7', label: 'entrada' },
      { id: 't8', label: '🐵' },
      { id: 't9', label: 'pesos' },
      { id: 't10', label: '+ sesgo' },
      { id: 't11', label: 'salida' },
    ],
    hint: 'Empieza con "ajustar salida <- 🐒", luego el producto matricial "entrada @ pesos", después "+ sesgo", la tubería "~> salida" y cierra con "🐵".',
    successNote:
      '¡Forward pass listo! En Comix.g4, "@" tiene mayor precedencia que "+", y ambos operan antes de la tubería "~>".',
  },

  'mision-03': {
    type: 'fill-blanks',
    tag: 'ELIGE EL OPERADOR',
    title: 'Distingue <- (enlace) de -> (canal de ingesta)',
    instruction:
      'Completa la carga de datos y la telemetría eligiendo las piezas correctas. Fíjate bien en la dirección de cada flecha.',
    lines: [
      [
        { text: 'sinapsis corpus red ' },
        { blankId: 'b1' },
        { text: ' "Sensor-v1"' },
      ],
      [
        { blankId: 'b2' },
        { text: ' "sierra_michoacan.cmx_data" ' },
        { blankId: 'b3' },
        { text: ' muestras' },
      ],
      [
        { blankId: 'b4' },
        { text: ' "Cargado:", red, activo' },
      ],
    ],
    blanks: {
      b1: {
        answer: '<-',
        hint: 'Al declarar una sinapsis, el valor entra hacia la variable con <-.',
      },
      b2: {
        answer: 'ingestar',
        hint: 'La instrucción reservada para cargar un archivo de datos es ingestar.',
      },
      b3: {
        answer: '->',
        hint: 'El canal de ingesta dirige la fuente hacia el destino usando flecha derecha ->.',
      },
      b4: {
        answer: 'proyectar',
        hint: 'Para emitir una o varias expresiones separadas por coma en consola usamos proyectar.',
      },
    },
    bank: ['<-', 'ingestar', '->', 'proyectar', 'leer', 'imprimir'],
    successNote:
      '¡Perfecto! Regla mnemotécnica: sinapsis recibe (<-) e ingestar empuja datos hacia la red (->).',
  },

  'mision-04': {
    type: 'fill-blanks',
    tag: 'COMPLETA EL CICLO',
    title: 'Construye entrenar converger sin while ni for',
    instruction:
      'Rellena las palabras clave y operadores necesarios para iterar por épocas mientras el error siga por encima del umbral.',
    lines: [
      [
        { blankId: 'b1' },
        { text: ' ' },
        { blankId: 'b2' },
        { text: ' 🐒epoca <= 20 ' },
        { blankId: 'b3' },
        { text: ' error > 0.15🐵 :' },
      ],
      [
        { text: '  ' },
        { blankId: 'b4' },
        { text: ' error <- error - 🐒error * 0.10🐵' },
      ],
      [{ text: '  ajustar epoca <- epoca + 1' }],
      [{ blankId: 'b5' }],
    ],
    blanks: {
      b1: {
        answer: 'entrenar',
        hint: 'El ciclo de Comix abre siempre con las dos palabras "entrenar converger".',
      },
      b2: {
        answer: 'converger',
        hint: 'Después de "entrenar" va obligatoriamente la palabra clave "converger".',
      },
      b3: {
        answer: '&&',
        hint: 'Para exigir que se cumplan ambas condiciones a la vez se usa la conjunción sináptica &&.',
      },
      b4: {
        answer: 'ajustar',
        hint: 'Una sinapsis ya declarada se modifica con "ajustar", no con "sinapsis".',
      },
      b5: {
        answer: ';',
        hint: 'Todo bloque abierto con ":" debe cerrarse explícitamente con ";".',
      },
    },
    bank: ['entrenar', 'converger', '&&', 'ajustar', ';', 'mientras', 'sinapsis'],
    successNote:
      '¡Excelente! Ahora que dominas la estructura del ciclo, escríbelo en el editor real del Paso 2.',
  },

  'mision-05': {
    type: 'match-branches',
    tag: 'DECISIÓN EN 3 CAMINOS',
    title: 'Clasifica cada nivel de confianza en evaluar',
    instruction:
      'En Comix.g4 no existe un if/else binario: siempre debes contemplar los 3 caminos. Asigna la rama correcta a cada lectura de confianza.',
    options: [
      { id: 'activar', label: 'activar :' },
      { id: 'recalibrar', label: 'recalibrar confianza >= 0.65 :' },
      { id: 'descartar', label: 'descartar :' },
    ],
    scenarios: [
      {
        id: 's1',
        metric: 'confianza = 0.93',
        threshold: 'Umbral >= 0.85',
        description: 'Confianza óptima: el modelo consolida pesos y emite predicción válida.',
        answer: 'activar',
        explain: 'activar : cubre el caso de alta confianza cuando la condición de evaluar es verdadera.',
      },
      {
        id: 's2',
        metric: 'confianza = 0.71',
        threshold: 'Zona intermedia >= 0.65',
        description: 'Zona de incertidumbre: reduce tasa_alfa y solicita más calibración.',
        answer: 'recalibrar',
        explain: 'recalibrar <condición> : es obligatoria para manejar la zona gris entre acierto y fallo.',
      },
      {
        id: 's3',
        metric: 'confianza = 0.38',
        threshold: 'Subajuste < 0.65',
        description: 'Error elevado: rechaza la hipótesis actual y marca pulso inactivo.',
        answer: 'descartar',
        explain: 'descartar : cierra la decisión cuando ninguna de las dos condiciones anteriores se cumple.',
      },
    ],
    successNote:
      '¡Los 3 caminos dominados! Recuerda que tras "evaluar <cond>" NO va ":" — los ":" abren cada una de las 3 ramas.',
  },

  'mision-06': {
    type: 'spot-bug',
    tag: 'CAZA DE BUGS ANTLR4',
    title: 'Toca los 4 errores que Comix.g4 rechaza',
    instruction:
      'Haz clic directamente sobre los 4 fragmentos ilegales dentro del código para repararlos al instante antes del reto en el editor.',
    lines: [
      [{ text: 'arquitectura RetoCacomixtle :' }],
      [
        { text: '  ' },
        {
          id: 'bug1',
          isBug: true,
          text: 'flotante',
          fixedText: 'sinapsis peso',
          reason: 'Comix prohíbe traducciones literales como "flotante". Declara con "sinapsis peso".',
        },
        { text: ' tasa <- ' },
        {
          id: 'bug2',
          isBug: true,
          text: '.05',
          fixedText: '0.05',
          reason: 'El token LIT_PESO exige al menos un dígito entero antes del punto (0.05, nunca .05).',
        },
      ],
      [
        { text: '  sinapsis peso precision <- 0.88' },
        {
          id: 'bug3',
          isBug: true,
          text: ';',
          fixedText: '',
          reason: 'El ";" nunca va al final de una instrucción simple porque cierra prematuramente el bloque.',
        },
      ],
      [
        { text: '  ' },
        {
          id: 'bug4',
          isBug: true,
          text: 'mientras',
          fixedText: 'entrenar converger',
          reason: 'La palabra "mientras" está prohibida; el ciclo oficial de Comix es "entrenar converger".',
        },
        { text: ' epoca <= 5 :' },
      ],
      [{ text: '    ajustar epoca <- epoca + 1' }],
      [{ text: '  ;' }],
      [{ text: ';' }],
    ],
    successNote:
      '¡Cazaste los 4 errores! Ya sabes exactamente qué corregir en el código completo del Paso 2 (y no olvides añadir la rama recalibrar).',
  },
};

export const ARCADE_ROUNDS = [
  {
    id: 'arc-01',
    kind: 'COMPLETA LA SINTAXIS',
    prompt: '¿Qué token falta para declarar correctamente un peso sináptico en Comix?',
    code: 'sinapsis ___ tasa_alfa <- 0.05',
    options: ['peso', 'float', 'flotante', 'indice'],
    answerIndex: 0,
    explanation:
      'En Comix.g4 los números decimales usan el tipo nativo "peso". "float" y "flotante" son inválidos, e "indice" es solo para enteros.',
  },
  {
    id: 'arc-02',
    kind: 'DETECTA EL ERROR',
    prompt: '¿Por qué ANTLR4 rechaza inmediatamente la siguiente línea?',
    code: 'sinapsis peso tasa <- .05',
    options: [
      'Falta un cero entero antes del punto (debe ser 0.05)',
      'Falta un punto y coma ";" al final',
      'Debe usar "=" en lugar de "<-"',
      'El nombre "tasa" es palabra reservada',
    ],
    answerIndex: 0,
    explanation:
      'La regla léxica LIT_PESO de Comix.g4 exige al menos un dígito antes y después del punto decimal: 0.05 es válido, .05 produce error léxico.',
  },
  {
    id: 'arc-03',
    kind: 'ELIGE EL CÓDIGO VÁLIDO',
    prompt: '¿Cuál de estas instrucciones compila sin errores en Comix (.cmx)?',
    code: null,
    options: [
      'sinapsis pulso red_lista <- activo',
      'sinapsis pulso red_lista <- true',
      'sinapsis pulso red_lista <- activo;',
      'pulso red_lista = activo',
    ],
    answerIndex: 0,
    explanation:
      'Un pulso se declara con "sinapsis pulso <id> <- activo|inactivo" y sin ";" al final de la línea simple.',
  },
  {
    id: 'arc-04',
    kind: 'COMPLETA LA SINTAXIS',
    prompt: '¿Qué pareja de símbolos agrupa expresiones (como paréntesis) en Comix.g4?',
    code: 'ajustar salida <- ___ entrada @ pesos + sesgo ___',
    options: ['🐒 ... 🐵', '( ... )', '{ ... }', '🍌 ... 🍌'],
    answerIndex: 0,
    explanation:
      'Comix utiliza los emojis 🐒 (abrir) y 🐵 (cerrar) como delimitadores de agrupación de expresiones; 🍌 se reserva para comentarios.',
  },
  {
    id: 'arc-05',
    kind: 'COMPLETA LA SINTAXIS',
    prompt: '¿Qué operador dirige una fuente externa hacia una sinapsis dentro de ingestar?',
    code: 'ingestar "sierra_michoacan.cmx_data" ___ muestras',
    options: ['->', '<-', '~>', '@'],
    answerIndex: 0,
    explanation:
      '"->" es el canal de ingesta (fuente -> destino), "<-" es asignación, "~>" es la tubería de capa y "@" es producto matricial.',
  },
  {
    id: 'arc-06',
    kind: 'REGLA DE BLOQUES',
    prompt: '¿Cómo se abre y cierra un bloque de código (arquitectura, ciclo o rama) en Comix?',
    code: 'entrenar converger epoca <= 10 ___\n  ajustar epoca <- epoca + 1\n___',
    options: ['Abre con ":" y cierra con ";"', 'Abre con "{" y cierra con "}"', 'Abre con ":" y cierra con "fin"', 'Abre con "(" y cierra con ")"'],
    answerIndex: 0,
    explanation:
      'Todos los bloques en Comix.g4 abren con dos puntos ":" y cierran explícitamente con punto y coma ";".',
  },
  {
    id: 'arc-07',
    kind: 'DECISIÓN ML',
    prompt: '¿Qué rama falta para que este bloque evaluar sea aceptado por el parser?',
    code: 'evaluar confianza >= 0.85\nactivar :\n  proyectar "OK"\n;\ndescartar :\n  proyectar "NO"\n;',
    options: [
      'recalibrar <condicion> : ... ;',
      'sino : ... ;',
      'converger : ... ;',
      'No falta ninguna rama',
    ],
    answerIndex: 0,
    explanation:
      'La regla decisionEvaluar obliga a declarar siempre los 3 caminos en orden: activar, recalibrar <cond> y descartar.',
  },
  {
    id: 'arc-08',
    kind: 'OPERADORES ML',
    prompt: 'En la expresión "entrada @ pesos + sesgo ~> salida", ¿qué operación tiene mayor precedencia?',
    code: 'ajustar salida <- 🐒entrada @ pesos + sesgo ~> salida🐵',
    options: [
      '@ (producto matricial)',
      '~> (tubería de propagación)',
      '+ (suma de sesgo)',
      '<- (enlace sináptico)',
    ],
    answerIndex: 0,
    explanation:
      'En los 12 niveles de precedencia de Comix.g4, "@" (nivel 4) se evalúa antes que "+" (nivel 6) y "~>" (nivel 7).',
  },
];
