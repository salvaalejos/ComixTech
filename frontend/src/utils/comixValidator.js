/**
 * Validador y simulador local de respaldo (Modo Demo Offline) alineado con
 * backend/src/main/java/org/parser/Comix.g4 (ANTLR 4.13.1):
 * - Comentarios: 🍌 (una línea) y 🍌\n ... \n🍌 (bloque multilínea)
 * - Agrupación: 🐒 (PAREN_IZQ) y 🐵 (PAREN_DER)
 */

const FORBIDDEN_HINTS = {
  if: 'Usa evaluar <cond> activar : ... ; recalibrar <cond2> : ... ; descartar : ... ;',
  si: 'Usa evaluar <cond> activar : ... ; recalibrar <cond2> : ... ; descartar : ... ;',
  else: 'Las ramas obligatorias son activar, recalibrar y descartar.',
  sino: 'Las ramas obligatorias son activar, recalibrar y descartar.',
  while: 'Usa el ciclo nativo: entrenar converger <condicion> : ... ;',
  mientras: 'Usa el ciclo nativo: entrenar converger <condicion> : ... ;',
  for: 'Usa el ciclo nativo: entrenar converger <condicion> : ... ;',
  para: 'Usa el ciclo nativo: entrenar converger <condicion> : ... ;',
  int: 'Usa el tipo nativo "indice" (sinapsis indice epocas <- 50).',
  entero: 'Usa el tipo nativo "indice" (sinapsis indice epocas <- 50).',
  float: 'Usa el tipo nativo "peso" (sinapsis peso tasa_alfa <- 0.05).',
  double: 'Usa el tipo nativo "peso" (sinapsis peso tasa_alfa <- 0.05).',
  flotante: 'Usa el tipo nativo "peso" (sinapsis peso tasa_alfa <- 0.05).',
  string: 'Usa el tipo nativo "corpus" (sinapsis corpus etiqueta <- "cacomixtle").',
  cadena: 'Usa el tipo nativo "corpus" (sinapsis corpus etiqueta <- "cacomixtle").',
  bool: 'Usa el tipo nativo "pulso" con literales activo o inactivo.',
  boolean: 'Usa el tipo nativo "pulso" con literales activo o inactivo.',
  true: 'En Comix los literales de pulso son "activo" e "inactivo".',
  false: 'En Comix los literales de pulso son "activo" e "inactivo".',
  print: 'Usa "proyectar <expresion>" para emitir salida.',
  imprimir: 'Usa "proyectar <expresion>" para emitir salida.',
  input: 'Usa "ingestar <id>" o "ingestar \"ruta\" -> <id>".',
  var: 'Declara conexiones con "sinapsis <tipo> <id> <- <expresion>".',
  let: 'Declara conexiones con "sinapsis <tipo> <id> <- <expresion>".',
  const: 'Declara conexiones con "sinapsis <tipo> <id> <- <expresion>".',
};

const VALID_TYPES = new Set(['indice', 'peso', 'tensor', 'corpus', 'pulso']);

export function stripComixCommentsAndStrings(source) {
  const normalized = String(source ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const chars = Array.from(normalized);
  const cleaned = [];
  const errors = [];

  let i = 0;
  let line = 1;

  while (i < chars.length) {
    const ch = chars[i];

    // Cadena de texto LIT_CORPUS
    if (ch === '"') {
      const startLine = line;
      cleaned.push('"');
      i += 1;
      let closed = false;
      while (i < chars.length) {
        const inner = chars[i];
        if (inner === '\n') break;
        if (inner === '\\' && i + 1 < chars.length) {
          cleaned.push(' ', ' ');
          i += 2;
          continue;
        }
        if (inner === '"') {
          closed = true;
          cleaned.push('"');
          i += 1;
          break;
        }
        cleaned.push(' ');
        i += 1;
      }
      if (!closed) {
        errors.push({
          phase: 'LÉXICO',
          line: startLine,
          column: 0,
          message: 'Cadena corpus sin comilla doble de cierre (") en la misma línea.',
        });
      }
      continue;
    }

    // Comentarios oficiales con 🍌 (Comix.g4)
    if (ch === '🍌') {
      const startLine = line;
      let look = i + 1;
      while (look < chars.length && (chars[look] === ' ' || chars[look] === '\t')) {
        look += 1;
      }

      if (look < chars.length && (chars[look] === '\n' || chars[look] === '\r')) {
        // Comentario de bloque multilínea hasta la siguiente 🍌
        i = look;
        let closed = false;
        while (i < chars.length) {
          if (chars[i] === '\n') {
            cleaned.push('\n');
            line += 1;
            i += 1;
            continue;
          }
          if (chars[i] === '🍌') {
            closed = true;
            i += 1;
            break;
          }
          i += 1;
        }
        if (!closed) {
          errors.push({
            phase: 'LÉXICO',
            line: startLine,
            column: 0,
            message: 'Comentario multilínea 🍌 sin cierre 🍌.',
          });
        }
      } else {
        // Comentario de una línea hasta fin de línea
        i += 1;
        while (i < chars.length && chars[i] !== '\n') {
          i += 1;
        }
      }
      continue;
    }

    if (ch === '\n') line += 1;
    cleaned.push(ch);
    i += 1;
  }

  return { masked: cleaned.join(''), errors };
}

export function validateComixCode(source) {
  const { masked, errors } = stripComixCommentsAndStrings(source);
  const lines = masked.split('\n');

  const firstCodeIndex = lines.findIndex((l) => l.trim().length > 0);
  if (firstCodeIndex === -1) {
    errors.push({
      phase: 'SINTÁCTICO',
      line: 1,
      column: 0,
      message: 'El archivo .cmx está vacío. Inicia con: arquitectura MiRed :',
    });
    return { valid: false, errors };
  }

  if (!/^arquitectura\s+[a-zA-Z_][a-zA-Z0-9_]*\s*:/.test(lines[firstCodeIndex].trim())) {
    errors.push({
      phase: 'SINTÁCTICO',
      line: firstCodeIndex + 1,
      column: 0,
      message: 'Todo programa .cmx debe iniciar con "arquitectura <Nombre> :".',
    });
  }

  let openBlocks = 0;
  let closeBlocks = 0;
  let openGroups = 0;
  let closeGroups = 0;

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    if (trimmed.startsWith('#') || trimmed.startsWith('//')) {
      errors.push({
        phase: 'LÉXICO',
        line: lineNum,
        column: 0,
        message: 'En Comix.g4 los comentarios se escriben con 🍌 (no "#" ni "//").',
      });
      return;
    }

    if (/[()]/.test(trimmed)) {
      errors.push({
        phase: 'LÉXICO',
        line: lineNum,
        column: trimmed.search(/[()]/),
        message: 'En Comix.g4 la agrupación de expresiones usa 🐒 y 🐵 en lugar de "(" y ")".',
      });
    }

    const wordMatches = trimmed.match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g) || [];
    for (const word of wordMatches) {
      if (Object.hasOwn(FORBIDDEN_HINTS, word)) {
        errors.push({
          phase: 'SINTÁCTICO',
          line: lineNum,
          column: 0,
          message: `Token prohibido "${word}". ${FORBIDDEN_HINTS[word]}`,
        });
      }
    }

    const badDecimal = trimmed.match(/(^|[^\w.])(\.\d+)/);
    if (badDecimal) {
      errors.push({
        phase: 'LÉXICO',
        line: lineNum,
        column: 0,
        message: `Literal de peso malformado "${badDecimal[2]}". Usa dígito entero antes del punto (ej. 0${badDecimal[2]}).`,
      });
    }

    const simpleMatch = trimmed.match(/^(sinapsis|ajustar|ingestar|proyectar)\b/);
    if (simpleMatch && trimmed.includes(';')) {
      errors.push({
        phase: 'SINTÁCTICO',
        line: lineNum,
        column: trimmed.indexOf(';'),
        message: `Instrucción simple "${simpleMatch[1]}" con ';' al final. El ';' cierra únicamente bloques ':'.`,
      });
    }

    if (/^sinapsis\b/.test(trimmed)) {
      const m = trimmed.match(/^sinapsis\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(.*)$/);
      if (!m) {
        errors.push({
          phase: 'SINTÁCTICO',
          line: lineNum,
          column: 0,
          message: 'Formato esperado: sinapsis <tipo> <nombre> <- <expresion>',
        });
      } else {
        if (!VALID_TYPES.has(m[1])) {
          errors.push({
            phase: 'SINTÁCTICO',
            line: lineNum,
            column: 0,
            message: `Tipo "${m[1]}" desconocido. Usa: indice, peso, tensor, corpus o pulso.`,
          });
        }
        if (!m[3].startsWith('<-')) {
          errors.push({
            phase: 'SINTÁCTICO',
            line: lineNum,
            column: 0,
            message: 'Usa el operador de enlace sináptico "<-" para inicializar la sinapsis.',
          });
        }
      }
    }

    if (/^ajustar\b/.test(trimmed) && !/^ajustar\s+[a-zA-Z_][a-zA-Z0-9_]*\s*<-\s*.+/.test(trimmed)) {
      errors.push({
        phase: 'SINTÁCTICO',
        line: lineNum,
        column: 0,
        message: 'Formato esperado: ajustar <nombre_sinapsis> <- <expresion>',
      });
    }

    if (/^entrenar\b/.test(trimmed) && !/^entrenar\s+converger\s+.+:\s*$/.test(trimmed)) {
      errors.push({
        phase: 'SINTÁCTICO',
        line: lineNum,
        column: 0,
        message: 'Formato esperado: entrenar converger <condicion> :',
      });
    }

    if (/^evaluar\b/.test(trimmed) && /:\s*$/.test(trimmed)) {
      errors.push({
        phase: 'SINTÁCTICO',
        line: lineNum,
        column: 0,
        message: '"evaluar <condicion>" no lleva ":" al final; abre los bloques en activar :, recalibrar <cond> : y descartar :.',
      });
    }

    for (const ch of Array.from(trimmed)) {
      if (ch === ':') openBlocks += 1;
      if (ch === ';') closeBlocks += 1;
      if (ch === '🐒') openGroups += 1;
      if (ch === '🐵') closeGroups += 1;
    }
  });

  const evaluarCount = (masked.match(/\bevaluar\b/g) || []).length;
  const activarCount = (masked.match(/\bactivar\s*:/g) || []).length;
  const recalibrarCount = (masked.match(/\brecalibrar\s+[^:\n]+:/g) || []).length;
  const descartarCount = (masked.match(/\bdescartar\s*:/g) || []).length;

  if (evaluarCount > 0) {
    const evalLine = lines.findIndex((l) => /\bevaluar\b/.test(l)) + 1 || 1;
    if (activarCount < evaluarCount) {
      errors.push({ phase: 'SINTÁCTICO', line: evalLine, column: 0, message: 'Falta la rama obligatoria "activar : ... ;".' });
    }
    if (recalibrarCount < evaluarCount) {
      errors.push({ phase: 'SINTÁCTICO', line: evalLine, column: 0, message: 'Falta la rama obligatoria "recalibrar <cond> : ... ;".' });
    }
    if (descartarCount < evaluarCount) {
      errors.push({ phase: 'SINTÁCTICO', line: evalLine, column: 0, message: 'Falta la rama obligatoria "descartar : ... ;".' });
    }
  }

  if (openGroups !== closeGroups) {
    errors.push({
      phase: 'SINTÁCTICO',
      line: lines.length,
      column: 0,
      message: `Agrupación 🐒 / 🐵 desbalanceada (${openGroups} aperturas 🐒 vs ${closeGroups} cierres 🐵).`,
    });
  }

  if (openBlocks !== closeBlocks && !errors.some((e) => e.message.includes("';'"))) {
    errors.push({
      phase: 'SINTÁCTICO',
      line: lines.length,
      column: 0,
      message:
        openBlocks > closeBlocks
          ? `Faltan ${openBlocks - closeBlocks} cierre(s) de bloque ';'.`
          : `Sobran ${closeBlocks - openBlocks} cierre(s) ';'.`,
    });
  }

  const unique = [];
  const seen = new Set();
  for (const err of errors) {
    const k = `${err.line}:${err.message}`;
    if (!seen.has(k)) {
      seen.add(k);
      unique.push(err);
    }
  }

  return { valid: unique.length === 0, errors: unique };
}

/**
 * Simulador local de respaldo (Modo Demo Frontend cuando no hay backend conectado).
 * Devuelve el mismo contrato JSON que POST /api/comix/compile con épocas, traza y variables reales.
 */
export function simulateComixProgram(source) {
  const validation = validateComixCode(source);
  if (!validation.valid) {
    return {
      success: false,
      executionTimeMs: 380,
      errors: validation.errors,
      warnings: [],
      prints: [],
      trace: [],
      variables: {},
      parseTree: null,
      tokens: [],
      tokenCount: 0,
      mode: 'local',
    };
  }

  const archMatch = source.match(/arquitectura\s+([a-zA-Z_][a-zA-Z0-9_]*)/);
  const archName = archMatch ? archMatch[1] : 'ArquitecturaComix';

  const modelMatch = source.match(/sinapsis\s+corpus\s+\w+\s*<-\s*"([^"]+)"/);
  const modelName = modelMatch ? modelMatch[1] : archName;

  const maxEpMatch =
    source.match(/sinapsis\s+indice\s+(?:max_epocas|limite_epocas|limite)\s*<-\s*(\d+)/i) ||
    source.match(/sinapsis\s+indice\s+\w*max\w*\s*<-\s*(\d+)/i);
  const maxEpochs = maxEpMatch ? Math.min(Math.max(parseInt(maxEpMatch[1], 10), 1), 200) : 50;

  const alfaMatch = source.match(/sinapsis\s+peso\s+(?:tasa_alfa|tasa_aprendizaje|tasa)\s*<-\s*(\d+\.\d+)/);
  const tasaAlfa = alfaMatch ? parseFloat(alfaMatch[1]) : 0.05;

  const errMatch = source.match(/sinapsis\s+peso\s+(?:error_perdida|perdida|error)\s*<-\s*(\d+\.\d+)/);
  let errorPerdida = errMatch ? parseFloat(errMatch[1]) : 0.85;

  const umbMatch = source.match(/sinapsis\s+peso\s+(?:umbral_convergencia|umbral)\s*<-\s*(\d+\.\d+)/);
  const umbral = umbMatch ? parseFloat(umbMatch[1]) : 0.1;

  const hasLoop = /\bentrenar\s+converger\b/.test(source);
  const hasEvaluar = /\bevaluar\b/.test(source);

  const trace = [
    `=== MODO DEMO FRONTEND (${archName}) ===`,
    `-> Validación sintáctica Comix.g4 aprobada (0 errores).`,
  ];
  const prints = [];

  const ingestarMatch = source.match(/ingestar\s+"([^"]+)"\s*->\s*([a-zA-Z_][a-zA-Z0-9_]*)/);
  if (ingestarMatch) {
    trace.push(`[Ingesta] "${ingestarMatch[1]}" -> ${ingestarMatch[2]}`);
  }

  let epocasEjecutadas = 0;
  if (hasLoop) {
    prints.push(`Iniciando entrenamiento de: ${modelName}`);
    let ep = 1;
    while (ep <= maxEpochs && errorPerdida > umbral) {
      errorPerdida = Math.max(0.01, errorPerdida - errorPerdida * tasaAlfa);
      epocasEjecutadas = ep;
      if (ep === 1 || ep % Math.max(1, Math.floor(maxEpochs / 4)) === 0 || errorPerdida <= umbral) {
        trace.push(
          `[Bucle] Época ${ep}/${maxEpochs} -> error_perdida = ${errorPerdida.toFixed(4)}`
        );
      }
      ep += 1;
    }
  }

  const confianza = Math.max(0, Math.min(0.999, 1.0 - errorPerdida));
  let pulso = 'activo';

  if (hasEvaluar) {
    let branch = 'activar';
    if (confianza >= 0.85) {
      branch = 'activar';
      pulso = 'activo';
      trace.push(`[evaluar -> activar] confianza_modelo = ${confianza.toFixed(4)} (>= 0.85)`);
    } else if (confianza >= 0.65) {
      branch = 'recalibrar';
      pulso = 'inactivo';
      trace.push(`[evaluar -> recalibrar] confianza_modelo = ${confianza.toFixed(4)} (>= 0.65)`);
    } else {
      branch = 'descartar';
      pulso = 'inactivo';
      trace.push(`[evaluar -> descartar] confianza_modelo = ${confianza.toFixed(4)} (< 0.65)`);
    }

    const branchMsg = source.match(new RegExp(`${branch}[\\s\\S]*?proyectar\\s+"([^"]+)"`));
    if (branchMsg) {
      prints.push(`${branchMsg[1]} ${confianza.toFixed(4)} ${pulso}`);
    }
  } else {
    const allStrings = [...source.matchAll(/proyectar\s+"([^"]+)"/g)].map((m) => m[1]);
    allStrings.forEach((s) => {
      if (!prints.includes(s)) prints.push(s);
    });
  }

  if (hasLoop) {
    prints.push(`Total de épocas ejecutadas: ${epocasEjecutadas} Estado: ${pulso}`);
  }
  if (prints.length === 0) {
    prints.push(`Arquitectura ${archName} ejecutada en Modo Demo Frontend.`);
  }

  const variables = {
    arquitectura: archName,
    nombre_modelo: modelName,
    ...(hasLoop ? { epocas_ejecutadas: epocasEjecutadas, tasa_alfa: tasaAlfa, error_perdida: Number(errorPerdida.toFixed(4)) } : {}),
    ...(hasEvaluar ? { confianza_modelo: Number(confianza.toFixed(4)), red_convergente: pulso } : {}),
  };

  const tokenCount = source.trim().split(/\s+/).filter(Boolean).length;

  return {
    success: true,
    executionTimeMs: 420,
    errors: [],
    warnings: [],
    prints,
    trace,
    variables,
    parseTree: null,
    tokens: [],
    tokenCount,
    mode: 'local',
  };
}
