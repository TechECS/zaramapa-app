import type { Bloque, Fila, Tono } from "../dominio/capa";

export const cadena = (v: unknown): string =>
  v == null || typeof v === "object" || /^null$/i.test(String(v).trim()) ? "" : String(v).trim();

/** «PLAZA DEL PILAR» → «Plaza Del Pilar». El texto que ya mezcla mayúsculas no se toca. */
export function nombrePropio(v: unknown): string {
  const s = cadena(v);
  return s === s.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(s)
    ? s.toLowerCase().replace(/(^|[\s(-])\S/g, (c) => c.toUpperCase())
    : s;
}

/** Bloque de filas sin las que no tienen valor. Si no queda ninguna, no hay bloque. */
export function filas(
  pares: readonly (readonly [string, unknown])[],
  resaltes: Record<string, Tono> = {},
): Bloque[] {
  const con: Fila[] = pares
    .map(([etiqueta, v]) => ({ etiqueta, valor: cadena(v), resalte: resaltes[etiqueta] }))
    .filter((f) => f.valor);
  return con.length ? [{ tipo: "filas", filas: con }] : [];
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** «2026-10-06» → «6 oct 2026» */
export function fechaCorta(iso?: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  const mes = m && MESES[Number(m[2]) - 1];
  return m && mes ? `${Number(m[3])} ${mes} ${m[1]}` : "";
}

/** Día de hoy en Madrid, AAAA-MM-DD. */
export const hoyEnMadrid = (): string =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
