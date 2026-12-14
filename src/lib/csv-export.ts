/**
 * Escribe una celda de CSV segura para Excel, LibreOffice y Google Sheets.
 * Una celda que empieza por = + - @ (o por tabulador o salto de línea) puede
 * ejecutarse como fórmula: se le antepone un apóstrofo para que sea texto.
 */
export function toCsvCell(value: unknown): string {
  const text = String(value ?? "");
  const safe = /^\s*[=+\-@]|^[\t\r\n]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(rows: unknown[][]): string {
  return rows.map((row) => row.map(toCsvCell).join(";")).join("\n");
}
