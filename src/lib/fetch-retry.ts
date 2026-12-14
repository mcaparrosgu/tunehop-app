const MAX_RETRIES = 3;

/**
 * `fetch` que respeta el límite de peticiones: ante un 429 espera lo que indique
 * `Retry-After` (o 1, 2 y 4 segundos) y reintenta hasta 3 veces.
 */
export async function fetchWithRetry(
  input: string,
  init?: RequestInit,
  wait: (ms: number) => Promise<unknown> = (ms) => new Promise((r) => setTimeout(r, ms))
): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(input, init);
    if (res.status !== 429 || attempt >= MAX_RETRIES || init?.signal?.aborted) return res;
    const retryAfter = parseInt(res.headers.get("Retry-After") ?? "", 10);
    await wait(Number.isNaN(retryAfter) ? 1000 * 2 ** attempt : retryAfter * 1000);
  }
}
