import { toCsv, toCsvCell } from "../csv-export";

describe("toCsvCell", () => {
  it.each(["=HYPERLINK(\"http://x.test\")", "+1+1", "-2+3", "@SUM(A1)", "\t=1", "\r=1", "  =1+1"])(
    "neutraliza la fórmula %j",
    (value) => expect(toCsvCell(value).startsWith(`"'`)).toBe(true)
  );

  it("no toca los nombres normales", () => {
    expect(toCsvCell("Bohemian Rhapsody")).toBe('"Bohemian Rhapsody"');
    expect(toCsvCell("AC/DC - Back in Black")).toBe('"AC/DC - Back in Black"');
    expect(toCsvCell("")).toBe('""');
    expect(toCsvCell(undefined)).toBe('""');
  });

  it("escapa comillas y conserva el separador dentro de la celda", () => {
    expect(toCsv([["a", 'di "hola"; ya'], ["=1", "b"]])).toBe('"a";"di ""hola""; ya"\n"\'=1";"b"');
  });
});
