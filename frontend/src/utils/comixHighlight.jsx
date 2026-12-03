import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';

const KEYWORDS = new Set([
  'arquitectura',
  'sinapsis',
  'ajustar',
  'entrenar',
  'converger',
  'evaluar',
  'activar',
  'recalibrar',
  'descartar',
  'ingestar',
  'proyectar',
]);

const TYPES = new Set(['indice', 'peso', 'tensor', 'corpus', 'pulso']);
const PULSES = new Set(['activo', 'inactivo']);

const TOKEN_REGEX =
  /("(?:[^"\\]|\\.)*")|(🐒|🐵)|(<-|->|~>|>=|<=|==|!=|&&|\|\||[@^!+\-*/%<>])|(\b\d+(?:\.\d+(?:[eE][+-]?\d+)?)?\b)|(\b[a-zA-Z_][a-zA-Z0-9_]*\b)|([:;,[\]])/g;

function highlightFragment(fragment, keyPrefix) {
  if (!fragment) return null;

  const tokens = [];
  let lastIndex = 0;
  let match;
  TOKEN_REGEX.lastIndex = 0;

  while ((match = TOKEN_REGEX.exec(fragment)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(
        <span key={`${keyPrefix}-t-${lastIndex}`} className="text-slate-200">
          {fragment.slice(lastIndex, match.index)}
        </span>
      );
    }

    const [full, str, groupEmoji, op, num, word, delim] = match;
    const key = `${keyPrefix}-${match.index}`;

    if (str) {
      tokens.push(
        <span key={key} className="text-emerald-300">
          {str}
        </span>
      );
    } else if (groupEmoji) {
      tokens.push(
        <span key={key} className="text-amber">
          {groupEmoji}
        </span>
      );
    } else if (op) {
      tokens.push(
        <span key={key} className="font-semibold text-amber">
          {op}
        </span>
      );
    } else if (num) {
      tokens.push(
        <span key={key} className="text-sky-300">
          {num}
        </span>
      );
    } else if (word) {
      if (KEYWORDS.has(word)) {
        tokens.push(
          <span key={key} className="font-semibold text-rose-400">
            {word}
          </span>
        );
      } else if (TYPES.has(word)) {
        tokens.push(
          <span key={key} className="font-medium text-amber">
            {word}
          </span>
        );
      } else if (PULSES.has(word)) {
        tokens.push(
          <span key={key} className="font-semibold text-cyan-300">
            {word}
          </span>
        );
      } else {
        tokens.push(
          <span key={key} className="text-slate-100">
            {word}
          </span>
        );
      }
    } else if (delim) {
      tokens.push(
        <span
          key={key}
          className={delim === ';' || delim === ':' ? 'font-bold text-amber' : 'text-slate-400'}
        >
          {delim}
        </span>
      );
    } else {
      tokens.push(
        <span key={key} className="text-slate-200">
          {full}
        </span>
      );
    }

    lastIndex = TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < fragment.length) {
    tokens.push(
      <span key={`${keyPrefix}-end`} className="text-slate-200">
        {fragment.slice(lastIndex)}
      </span>
    );
  }

  return tokens;
}

/**
 * Resalta un archivo completo de Comix (.cmx) según Comix.g4 (ANTLR 4.13.1):
 * - Comentario multilínea: 🍌 seguido de salto de línea ... 🍌
 * - Comentario de una línea: 🍌 texto hasta fin de línea
 * - Agrupación de expresiones: 🐒 ... 🐵
 */
export function highlightComixDocument(code) {
  const lines = String(code ?? '').replace(/\r\n?/g, '\n').split('\n');
  let inBlockComment = false;

  return lines.map((line, lineIdx) => {
    if (!line) {
      return [<span key={`${lineIdx}-empty`}>&nbsp;</span>];
    }

    const parts = [];
    const chars = Array.from(line);
    let cursor = 0;

    while (cursor < chars.length) {
      if (inBlockComment) {
        const closeIdx = chars.indexOf('🍌', cursor);
        if (closeIdx === -1) {
          parts.push(
            <span key={`${lineIdx}-bc-${cursor}`} className="text-slate-400">
              {chars.slice(cursor).join('')}
            </span>
          );
          cursor = chars.length;
        } else {
          parts.push(
            <span key={`${lineIdx}-bc-${cursor}`} className="text-slate-400">
              {chars.slice(cursor, closeIdx + 1).join('')}
            </span>
          );
          inBlockComment = false;
          cursor = closeIdx + 1;
        }
        continue;
      }

      // Buscar siguiente 🍌 fuera de cadenas "..."
      let inStr = false;
      let bananaIdx = -1;
      for (let j = cursor; j < chars.length; j += 1) {
        if (chars[j] === '"' && chars[j - 1] !== '\\') {
          inStr = !inStr;
        } else if (!inStr && chars[j] === '🍌') {
          bananaIdx = j;
          break;
        }
      }

      if (bananaIdx === -1) {
        const chunk = chars.slice(cursor).join('');
        parts.push(
          <React.Fragment key={`${lineIdx}-code-${cursor}`}>
            {highlightFragment(chunk, `${lineIdx}-${cursor}`)}
          </React.Fragment>
        );
        cursor = chars.length;
      } else {
        if (bananaIdx > cursor) {
          const before = chars.slice(cursor, bananaIdx).join('');
          parts.push(
            <React.Fragment key={`${lineIdx}-code-${cursor}`}>
              {highlightFragment(before, `${lineIdx}-${cursor}`)}
            </React.Fragment>
          );
        }

        const restAfterBanana = chars.slice(bananaIdx + 1).join('');
        parts.push(
          <span key={`${lineIdx}-cm-${bananaIdx}`} className="text-slate-400">
            {chars.slice(bananaIdx).join('')}
          </span>
        );

        // Regla Comix.g4: si tras 🍌 solo hay espacios hasta el salto de línea, abre bloque multilínea
        if (/^[ \t]*$/.test(restAfterBanana)) {
          inBlockComment = true;
        }
        cursor = chars.length;
      }
    }

    return parts;
  });
}

/**
 * Bloque de código técnico Comix (.cmx) sobre #0B1221 plano y afilado.
 * Sin puntitos de ventana Mac, sin bordes redondeados y sin sombras.
 */
export function ComixCodeBlock({
  code,
  filename,
  spec = 'Comix.g4',
  copyable = true,
  onTryInPlayground,
  tryLabel = 'Probar en editor',
}) {
  const [copied, setCopied] = useState(false);
  const renderedLines = highlightComixDocument(code);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard no disponible
    }
  };

  return (
    <div className="editor-surface border bg-editor text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5 font-mono text-xs">
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate font-semibold text-slate-200">{filename}</span>
          <span className="border-l border-slate-700 pl-3 text-[11px] uppercase tracking-wider text-slate-400">
            {spec}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {onTryInPlayground && (
            <button
              type="button"
              onClick={onTryInPlayground}
              className="inline-flex items-center gap-1.5 border border-amber/70 bg-amber/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber transition-colors hover:bg-amber hover:text-[#0F1A30]"
            >
              <Terminal className="h-3 w-3" aria-hidden="true" />
              {tryLabel}
            </button>
          )}
          {copyable && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 border border-slate-700 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-300 transition-colors hover:border-amber hover:text-amber"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  Copiar
                </>
              )}
            </button>
          )}
        </div>
      </div>
      <pre className="comix-editor-scroll overflow-x-auto p-4 font-mono text-xs leading-6 sm:text-[13px]">
        <code>
          {renderedLines.map((lineNodes, idx) => (
            <div key={idx} className="flex">
              <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-slate-500">
                {idx + 1}
              </span>
              <span className="flex-1 whitespace-pre">{lineNodes}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
