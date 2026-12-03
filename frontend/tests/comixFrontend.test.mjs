import test from 'node:test';
import assert from 'node:assert/strict';

import {
  HERO_CODE_SNIPPET,
  PLAYGROUND_DEFAULT_CODE,
  PLAYGROUND_EXAMPLES,
  TUTORIAL_LESSONS,
  COMIX_DOCS_RUNNABLE_SNIPPETS,
  COMIX_INVALID_EXAMPLES,
} from '../src/data/comixData.js';
import { validateComixCode, simulateComixProgram } from '../src/utils/comixValidator.js';
import {
  MAX_COMIX_FILE_BYTES,
  normalizeLineEndings,
  inferFilenameFromCode,
  sanitizeComixFilename,
  validateComixImportFile,
  parseImportedComixContent,
} from '../src/utils/comixFileIO.js';

test('Todas las soluciones de las 6 misiones del tutorial pasan validación y cumplen objetivos', () => {
  assert.equal(TUTORIAL_LESSONS.length, 6);
  for (const lesson of TUTORIAL_LESSONS) {
    const check = validateComixCode(lesson.solutionCode);
    assert.equal(
      check.valid,
      true,
      `La solución de ${lesson.id} falló validación: ${JSON.stringify(check.errors)}`
    );

    for (const obj of lesson.objectives) {
      assert.equal(
        obj.test(lesson.solutionCode),
        true,
        `El objetivo "${obj.id}" falló en la solución de ${lesson.id}`
      );
    }
  }
});

test('HERO_CODE_SNIPPET, PLAYGROUND_DEFAULT_CODE y snippets ejecutables de Docs son válidos', () => {
  const validSources = [
    ['HERO_CODE_SNIPPET', HERO_CODE_SNIPPET],
    ['PLAYGROUND_DEFAULT_CODE', PLAYGROUND_DEFAULT_CODE],
    ...Object.entries(COMIX_DOCS_RUNNABLE_SNIPPETS).map(([k, v]) => [`Docs:${k}`, v]),
  ];

  for (const [label, src] of validSources) {
    const res = validateComixCode(src);
    assert.equal(res.valid, true, `${label} devolvió errores: ${JSON.stringify(res.errors)}`);
  }
});

test('Los casos inválidos de documentación son rechazados por el validador', () => {
  for (const ex of COMIX_INVALID_EXAMPLES) {
    const res = validateComixCode(ex.code);
    assert.equal(res.valid, false, `Se esperaba que "${ex.title}" fuera inválido`);
    assert.ok(res.errors.length > 0);
  }
});

test('Validador soporta archivos con saltos de línea Windows (CRLF) y BOM UTF-8', () => {
  const crlfSource =
    '\uFEFF🍌\r\nComentario multilínea Windows\r\n🍌\r\n' +
    'arquitectura DemoWindows :\r\n' +
    '  sinapsis indice epoca <- 1\r\n' +
    '  proyectar "OK", epoca\r\n' +
    ';\r\n';

  const check = validateComixCode(crlfSource);
  assert.equal(check.valid, true, JSON.stringify(check.errors));

  const sim = simulateComixProgram(crlfSource);
  assert.equal(sim.success, true);
  assert.equal(sim.mode, 'local');
});

test('PLAYGROUND_EXAMPLES incluye oficiales, misiones y casos de error', () => {
  const groups = new Set(PLAYGROUND_EXAMPLES.map((e) => e.group));
  assert.ok(groups.has('Oficiales'));
  assert.ok(groups.has('Tutorial (Misiones 01–06)'));
  assert.ok(groups.has('Pruebas de Errores'));
  assert.ok(PLAYGROUND_EXAMPLES.length >= 13);
});

test('comixFileIO normaliza saltos de línea, infiere y sanitiza nombres .cmx', () => {
  assert.equal(normalizeLineEndings('\uFEFFa\r\nb\rc'), 'a\nb\nc');
  assert.equal(
    inferFilenameFromCode('arquitectura ClasificadorCacomixtle :\n;'),
    'clasificador_cacomixtle.cmx'
  );
  assert.equal(sanitizeComixFilename('mi red:test?.txt'), 'mi_red_test_.cmx');
  assert.equal(sanitizeComixFilename('modelo.cmx'), 'modelo.cmx');
  assert.equal(
    sanitizeComixFilename('', 'arquitectura RedNocturna :\n;'),
    'red_nocturna.cmx'
  );
});

test('comixFileIO rechaza archivos inválidos (extensión, vacío, >50KB, binario) y acepta .cmx válidos', () => {
  assert.equal(validateComixImportFile({ name: 'script.py', size: 100 }).valid, false);
  assert.equal(validateComixImportFile({ name: 'vacio.cmx', size: 0 }).valid, false);
  assert.equal(
    validateComixImportFile({ name: 'enorme.cmx', size: MAX_COMIX_FILE_BYTES + 1 }).valid,
    false
  );

  const txtCheck = validateComixImportFile({ name: 'borrador.txt', size: 120 });
  assert.equal(txtCheck.valid, true);
  assert.ok(txtCheck.warning);

  const cmxCheck = validateComixImportFile({ name: 'red.cmx', size: 120 });
  assert.equal(cmxCheck.valid, true);
  assert.equal(cmxCheck.warning, null);

  assert.equal(parseImportedComixContent('abc\u0000def', 'bin.cmx').ok, false);
  assert.equal(parseImportedComixContent('   \r\n  ', 'vacio.cmx').ok, false);

  const okParsed = parseImportedComixContent(
    '\uFEFFarquitectura Demo :\r\n  proyectar "Hola 🐒🐵"\r\n;\r\n',
    'demo_win.txt'
  );
  assert.equal(okParsed.ok, true);
  assert.equal(okParsed.filename, 'demo_win.cmx');
  assert.equal(okParsed.code.includes('\r'), false);
  assert.ok(okParsed.code.includes('🐒🐵'));
});
