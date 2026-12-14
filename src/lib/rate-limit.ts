import { checkRateLimit } from "./guardrails";

/**
 * Límite de peticiones por IP y minuto de cada ruta que consulta Spotify o TIDAL.
 * La propia web hace como mucho unas 2 peticiones por segundo al migrar, así que
 * estos topes frenan el abuso sin cortar una migración normal.
 */
export const RATE_LIMITS = {
  "spotify-playlists": 30,
  "spotify-tracks": 60,
  "tidal-search": 120,
  "tidal-search-by-name": 120,
  "tidal-search-candidates": 120,
  "tidal-create-playlist": 20,
  "tidal-add-tracks": 120,
} as const;

const WINDOW_MS = 60_000;

export function getClientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/**
 * Devuelve una respuesta 429 con `Retry-After` si la IP supera el tope de la ruta,
 * o `null` si la petición puede seguir.
 */
export function enforceRateLimit(request: Request, bucket: keyof typeof RATE_LIMITS): Response | null {
  const result = checkRateLimit(`${bucket}:${getClientIp(request)}`, RATE_LIMITS[bucket], WINDOW_MS);
  if (result.allowed) return null;

  const retryAfter = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
  return Response.json(
    { error: "Demasiadas peticiones. Inténtalo en un minuto." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}
