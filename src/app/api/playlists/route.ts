import { getSpotifyPlaylists } from "@/lib/spotify";
import { logStart } from "@/lib/logger";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const done = logStart("/api/playlists", request);

  // Guardrail: límite de peticiones por IP
  const limited = enforceRateLimit(request, "spotify-playlists");
  if (limited) {
    done(429, { error: "rate_limited" });
    return limited;
  }

  try {
    const playlists = await getSpotifyPlaylists();
    done(200, { count: playlists.length });
    return Response.json({ playlists });
  } catch {
    done(500, { error: "fetch_failed" });
    return Response.json({ error: "No se pudieron obtener las playlists" }, { status: 500 });
  }
}
