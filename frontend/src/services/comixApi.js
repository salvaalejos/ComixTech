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

export async function compileComixRemote(
  code,
  { includeTokens = true, includeParseTree = true } = {}
) {
  if (!isRemoteCompilerConfigured()) {
    throw new Error('REMOTE_NOT_CONFIGURED');
  }

  const res = await fetchWithTimeout(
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

  const contentType = res.headers.get('content-type') || '';
  if ((!res.ok && res.status !== 400) || !contentType.includes('application/json')) {
    throw new Error(`HTTP ${res.status}`);
  }

  return res.json();
}

export async function validateComixRemote(code) {
  if (!isRemoteCompilerConfigured()) {
    throw new Error('REMOTE_NOT_CONFIGURED');
  }

  const res = await fetchWithTimeout(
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

  const contentType = res.headers.get('content-type') || '';
  if ((!res.ok && res.status !== 400) || !contentType.includes('application/json')) {
    throw new Error(`HTTP ${res.status}`);
  }

  return res.json();
}
