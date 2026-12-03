/**
 * Utilidades de importación y exportación de archivos Comix (.cmx) en UTF-8.
 * - Normaliza saltos de línea Windows (CRLF) y elimina BOM UTF-8 para compatibilidad
 *   total con el resaltador, el validador local y el compilador ANTLR4 (Comix.g4).
 */

export const MAX_COMIX_FILE_BYTES = 50_000;
const ALLOWED_EXTENSIONS = new Set(['.cmx', '.txt']);

export function normalizeLineEndings(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

export function inferFilenameFromCode(code, fallback = 'programa_comix.cmx') {
  if (typeof code === 'string') {
    const match = code.match(/\barquitectura\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*:/);
    if (match?.[1]) {
      const snake = match[1]
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .toLowerCase();
      return `${snake}.cmx`;
    }
  }
  return fallback;
}

export function sanitizeComixFilename(name, fallbackCode = '') {
  const raw = typeof name === 'string' ? name.trim() : '';
  const base = raw
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!base) {
    return inferFilenameFromCode(fallbackCode);
  }

  const withoutExt = base.replace(/\.(cmx|txt)$/i, '');
  if (!withoutExt) {
    return inferFilenameFromCode(fallbackCode);
  }

  return `${withoutExt}.cmx`;
}

export function getFileExtension(filename) {
  if (typeof filename !== 'string') return '';
  const idx = filename.lastIndexOf('.');
  if (idx === -1) return '';
  return filename.slice(idx).toLowerCase();
}

export function validateComixImportFile(file) {
  if (!file) {
    return { valid: false, error: 'No se seleccionó ningún archivo.' };
  }

  const ext = getFileExtension(file.name || '');
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: `Formato no compatible ("${file.name || 'archivo'}"). Selecciona un archivo .cmx (o .txt con código Comix).`,
    };
  }

  if (typeof file.size === 'number' && file.size === 0) {
    return {
      valid: false,
      error: `El archivo "${file.name}" está vacío.`,
    };
  }

  if (typeof file.size === 'number' && file.size > MAX_COMIX_FILE_BYTES) {
    return {
      valid: false,
      error: `El archivo "${file.name}" supera el límite de 50 KB (${MAX_COMIX_FILE_BYTES.toLocaleString('es-MX')} bytes).`,
    };
  }

  return {
    valid: true,
    warning:
      ext === '.txt'
        ? 'Archivo .txt importado como código Comix (.cmx). Al exportar se guardará con extensión .cmx.'
        : null,
  };
}

export function parseImportedComixContent(rawText, rawFilename = 'importado.cmx') {
  if (typeof rawText !== 'string') {
    return { ok: false, error: 'No se pudo leer el contenido del archivo como texto UTF-8.' };
  }

  if (rawText.includes('\u0000')) {
    return {
      ok: false,
      error: 'El archivo parece ser binario y no texto fuente Comix (.cmx).',
    };
  }

  const normalized = normalizeLineEndings(rawText);
  if (!normalized.trim()) {
    return {
      ok: false,
      error: 'El archivo importado no contiene instrucciones (está vacío).',
    };
  }

  if (normalized.length > MAX_COMIX_FILE_BYTES) {
    return {
      ok: false,
      error: `El código supera el límite máximo permitido por el compilador (${MAX_COMIX_FILE_BYTES.toLocaleString('es-MX')} caracteres).`,
    };
  }

  return {
    ok: true,
    code: normalized,
    filename: sanitizeComixFilename(rawFilename, normalized),
  };
}

export async function readComixFile(file) {
  const check = validateComixImportFile(file);
  if (!check.valid) {
    return { ok: false, error: check.error };
  }

  try {
    const rawText =
      typeof file.text === 'function'
        ? await file.text()
        : await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result ?? ''));
            reader.onerror = () => reject(new Error('Error al leer archivo.'));
            reader.readAsText(file, 'utf-8');
          });

    const parsed = parseImportedComixContent(rawText, file.name);
    if (!parsed.ok) {
      return parsed;
    }

    return {
      ...parsed,
      warning: check.warning,
    };
  } catch {
    return {
      ok: false,
      error: `No se pudo leer "${file.name}". Verifica permisos y codificación UTF-8.`,
    };
  }
}

export function exportComixFile(code, filename) {
  const safeName = sanitizeComixFilename(filename, code);
  const content = normalizeLineEndings(code);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 100);

  return safeName;
}
