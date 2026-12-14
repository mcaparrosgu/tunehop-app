import { fetchWithRetry } from "../fetch-retry";

const reply = (status: number, retryAfter?: string) =>
  ({ status, headers: { get: () => retryAfter ?? null } }) as unknown as Response;

describe("fetchWithRetry", () => {
  const original = global.fetch;
  afterEach(() => {
    global.fetch = original;
  });

  it("espera lo que pide Retry-After y reintenta", async () => {
    const wait = jest.fn(async () => undefined);
    global.fetch = jest.fn().mockResolvedValueOnce(reply(429, "7")).mockResolvedValueOnce(reply(200));
    expect((await fetchWithRetry("/x", undefined, wait)).status).toBe(200);
    expect(wait).toHaveBeenCalledWith(7000);
  });

  it("sin Retry-After espera 1, 2 y 4 segundos y se rinde", async () => {
    const wait = jest.fn(async () => undefined);
    global.fetch = jest.fn().mockResolvedValue(reply(429));
    expect((await fetchWithRetry("/x", undefined, wait)).status).toBe(429);
    expect(wait.mock.calls.map((c: unknown[]) => c[0])).toEqual([1000, 2000, 4000]);
    expect(global.fetch).toHaveBeenCalledTimes(4);
  });

  it("no reintenta otros errores", async () => {
    global.fetch = jest.fn().mockResolvedValue(reply(500));
    expect((await fetchWithRetry("/x")).status).toBe(500);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
