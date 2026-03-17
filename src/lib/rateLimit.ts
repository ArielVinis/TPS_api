/**
 * Rate limiter em memória (janela fixa por chave).
 * Uso: limitar chamadas ao endpoint de geração de análise por usuário.
 * Em múltiplas instâncias, use Redis ou similar para limite distribuído.
 */

interface WindowState {
  count: number;
  windowStartMs: number;
}

const store = new Map<string, WindowState>();

export interface RateLimitResult {
  allowed: boolean;
  /** Segundos até o próximo período (para header Retry-After) */
  retryAfterSeconds?: number;
  /** Requisições já usadas na janela atual */
  current: number;
  /** Limite máximo na janela */
  limit: number;
}

/**
 * Verifica se a chave (ex.: userId) está dentro do limite na janela de tempo.
 * Se permitido, incrementa o contador da janela atual.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const state = store.get(key);

  if (!state) {
    store.set(key, { count: 1, windowStartMs: now });
    return { allowed: true, current: 1, limit };
  }

  const elapsed = now - state.windowStartMs;
  if (elapsed >= windowMs) {
    store.set(key, { count: 1, windowStartMs: now });
    return { allowed: true, current: 1, limit };
  }

  if (state.count >= limit) {
    const retryAfterSeconds = Math.ceil((windowMs - elapsed) / 1000);
    return {
      allowed: false,
      retryAfterSeconds,
      current: state.count,
      limit,
    };
  }

  state.count += 1;
  return { allowed: true, current: state.count, limit };
}

/** Limpa entradas antigas (evita crescimento infinito do Map). Chamar periodicamente. */
export function pruneRateLimitStore(maxAgeMs: number = 2 * 60 * 1000): void {
  const now = Date.now();
  for (const [key, state] of store.entries()) {
    if (now - state.windowStartMs > maxAgeMs) {
      store.delete(key);
    }
  }
}
