/**
 * Cliente HTTP para la API del compilador Comix (.cmx) en Spring Boot + ANTLR4.
 * - En desarrollo (Vite dev): usa el proxy /api/comix -> http://localhost:8080/api/comix
 * - En producción (Vercel): solo llama al backend si se configuró VITE_API_BASE_URL;
 *   de lo contrario trabaja directo en Modo Demo Frontend sin peticiones fallidas.
 */

const EXPLICIT_API = (import.meta.env?.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const IS_DEV = Boolean(import.meta.env?.DEV);

export function isRemoteCompilerConfigured() {
  return Boolean(EXPLICIT_API) || IS_DEV;
}

function getApiBase() {
  return EXPLICIT_API || '/api/comix';
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkCompilerHealth() {
  if (!isRemoteCompilerConfigured()) {
    return { online: false, configured: false };
  }

  try {
    const res = await fetchWithTimeout(`${getApiBase()}/health`, { method: 'GET' }, 2500);
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { online: false, configured: true };
    }
    const data = await res.json();
    return {
      online: data?.status === 'UP',
      configured: true,
      engine: data?.engine || 'Comix ANTLR4 + Spring Boot',
      grammar: data?.grammar || 'Comix.g4',
    };
  } catch {
    return { online: false, configured: true };
  }
}

async function parseCompilerResponse(res) {
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  // El backend Spring Boot siempre responde CompileResponse JSON para 200, 400 y 500 controlados
  if (isJson && (res.ok || res.status === 400 || res.status === 500)) {
    const data = await res.json();
    if (data && typeof data === 'object' && 'success' in data) {
      return data;
    }
  }

  // 502/503/504 o respuestas HTML del proxy Vite indican que el backend Spring Boot no está disponible
  const err = new Error(`HTTP ${res.status}`);
  err.code = 'NETWORK_UNAVAILABLE';
  throw err;
}

export async function compileComixRemote(
  code,
  { includeTokens = true, includeParseTree = true } = {}
) {
  if (!isRemoteCompilerConfigured()) {
    const err = new Error('REMOTE_NOT_CONFIGURED');
    err.code = 'REMOTE_NOT_CONFIGURED';
    throw err;
  }

  let res;
  try {
    res = await fetchWithTimeout(
      `${getApiBase()}/compile`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          code,
          includeTokens,
          includeParseTree,
        }),
      },
      8000
    );
  } catch (networkErr) {
    const err = new Error(
      networkErr?.name === 'AbortError'
        ? 'Tiempo de espera agotado al conectar con el compilador.'
        : 'No se pudo conectar con el servidor Spring Boot.'
    );
    err.code = 'NETWORK_UNAVAILABLE';
    throw err;
  }

  return parseCompilerResponse(res);
}

export async function validateComixRemote(code) {
  if (!isRemoteCompilerConfigured()) {
    const err = new Error('REMOTE_NOT_CONFIGURED');
    err.code = 'REMOTE_NOT_CONFIGURED';
    throw err;
  }

  let res;
  try {
    res = await fetchWithTimeout(
      `${getApiBase()}/validate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          code,
          includeTokens: false,
          includeParseTree: false,
        }),
      },
      6000
    );
  } catch (networkErr) {
    const err = new Error(
      networkErr?.name === 'AbortError'
        ? 'Tiempo de espera agotado al validar.'
        : 'No se pudo conectar con el servidor Spring Boot.'
    );
    err.code = 'NETWORK_UNAVAILABLE';
    throw err;
  }

  return parseCompilerResponse(res);
}
