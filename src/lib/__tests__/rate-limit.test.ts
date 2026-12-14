/**
 * @jest-environment node
 */
import { enforceRateLimit, getClientIp, RATE_LIMITS } from "../rate-limit";

jest.mock("@/lib/spotify", () => ({
  getSpotifyPlaylists: jest.fn(async () => []),
  getAllPlaylistTracks: jest.fn(async () => []),
}));
jest.mock("@/lib/tidal", () => ({
  searchTrackByISRC: jest.fn(async () => null),
  searchTrackByName: jest.fn(async () => null),
  searchTrackCandidates: jest.fn(async () => []),
  createPlaylist: jest.fn(async () => "p1"),
  addTracksToPlaylist: jest.fn(async () => true),
}));
jest.mock("@/lib/tidal-auth", () => ({ getValidUserAccessToken: jest.fn(async () => "token") }));
jest.mock("@/lib/logger", () => ({ logStart: () => () => undefined }));

const req = (path: string, ip: string, body?: unknown) =>
  new Request(`http://localhost${path}`, {
    method: body ? "POST" : "GET",
    headers: { "x-forwarded-for": `${ip}, 10.0.0.1` },
    body: body ? JSON.stringify(body) : undefined,
  });

describe("enforceRateLimit", () => {
  it("usa la primera IP de x-forwarded-for", () => {
    expect(getClientIp(req("/", "203.0.113.1"))).toBe("203.0.113.1");
    expect(getClientIp(new Request("http://localhost/"))).toBe("unknown");
  });

  it("responde 429 con Retry-After al superar el tope y no mezcla IP ni rutas", () => {
    const max = RATE_LIMITS["tidal-create-playlist"];
    for (let i = 0; i < max; i++) {
      expect(enforceRateLimit(req("/", "203.0.113.2"), "tidal-create-playlist")).toBeNull();
    }
    const limited = enforceRateLimit(req("/", "203.0.113.2"), "tidal-create-playlist");
    expect(limited?.status).toBe(429);
    expect(Number(limited?.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect(Number(limited?.headers.get("Retry-After"))).toBeLessThanOrEqual(60);
    expect(enforceRateLimit(req("/", "203.0.113.3"), "tidal-create-playlist")).toBeNull();
    expect(enforceRateLimit(req("/", "203.0.113.2"), "tidal-add-tracks")).toBeNull();
  });
});

describe("todas las rutas de datos aplican el límite", () => {
  const ID = "37i9dQZF1DXcBWIGoYBM5M";
  const routes: Array<[keyof typeof RATE_LIMITS, () => Promise<Response>]> = [
    ["spotify-playlists", async () => (await import("@/app/api/playlists/route")).GET(req("/", "198.51.100.1"))],
    [
      "spotify-tracks",
      async () =>
        (await import("@/app/api/spotify/playlist/[id]/tracks/route")).GET(req("/", "198.51.100.1"), {
          params: Promise.resolve({ id: ID }),
        }),
    ],
    [
      "tidal-search",
      async () => (await import("@/app/api/tidal/search/route")).GET(req("/?isrc=GBUM71029604", "198.51.100.1")),
    ],
    [
      "tidal-search-by-name",
      async () => (await import("@/app/api/tidal/search-by-name/route")).GET(req("/?name=a&artist=b", "198.51.100.1")),
    ],
    [
      "tidal-search-candidates",
      async () =>
        (await import("@/app/api/tidal/search-candidates/route")).GET(req("/?name=a&artist=b", "198.51.100.1")),
    ],
    [
      "tidal-create-playlist",
      async () =>
        (await import("@/app/api/tidal/create-playlist/route")).POST(req("/", "198.51.100.1", { title: "Mi lista" })),
    ],
    [
      "tidal-add-tracks",
      async () =>
        (await import("@/app/api/tidal/add-tracks/route")).POST(
          req("/", "198.51.100.1", { playlistId: "p1", trackIds: ["1"] })
        ),
    ],
  ];

  it("cubre todos los topes definidos", () => {
    expect(routes.map(([b]) => b).sort()).toEqual(Object.keys(RATE_LIMITS).sort());
  });

  it.each(routes)("%s", async (bucket, call) => {
    for (let i = 0; i < RATE_LIMITS[bucket]; i++) expect((await call()).status).not.toBe(429);
    const res = await call();
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).not.toBeNull();
  });
});
