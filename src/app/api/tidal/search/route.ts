import { searchTrackByISRC } from "@/lib/tidal";
import { isValidISRC } from "@/lib/guardrails";
import { logStart } from "@/lib/logger";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const done = logStart("/api/tidal/search", request);
  const url = new URL(request.url);
  const isrc = url.searchParams.get("isrc");

  // Guardrail: límite de peticiones por IP
  const limited = enforceRateLimit(request, "tidal-search");
  if (limited) {
    done(429, { error: "rate_limited" });
    return limited;
  }

  if (!isrc) {
    done(400, { error: "missing_isrc" });
    return Response.json({ error: "ISRC requerido" }, { status: 400 });
  }

  // Guardrail: el ISRC debe tener formato válido (12 chars) antes de tocar la API externa
  if (!isValidISRC(isrc)) {
    done(400, { error: "invalid_isrc" });
    return Response.json({ error: "ISRC con formato inválido" }, { status: 400 });
  }

  try {
    const result = await searchTrackByISRC(isrc);
    if (result) {
      done(200, { found: true });
      return Response.json({ tidalId: result.tidalId, title: result.title, artist: result.artist });
    }
    done(404, { found: false });
    return Response.json({ tidalId: null }, { status: 404 });
  } catch (err) {
    done(500, { error: "search_failed" });
    return Response.json({ error: "Error en la búsqueda" }, { status: 500 });
  }
}