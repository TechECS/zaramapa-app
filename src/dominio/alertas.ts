/** Lista de espera de las alertas para periodistas. Las claves son las que entiende la web. */
interface Opcion {
  clave: string;
  nombre: string;
}

export const TIPOS_ALERTA = [
  { clave: "accidente", nombre: "Accidentes" },
  { clave: "corte", nombre: "Cortes de carretera" },
  { clave: "obras", nombre: "Obras" },
  { clave: "retencion", nombre: "Retenciones" },
  { clave: "meteo", nombre: "Meteorología adversa" },
  { clave: "obstaculo", nombre: "Obstáculos y averías" },
  { clave: "evento", nombre: "Eventos y manifestaciones" },
] as const satisfies readonly Opcion[];

export const ZONAS_ALERTA = [
  { clave: "ciudad", nombre: "Ciudad de Zaragoza" },
  { clave: "provincia", nombre: "Provincia de Zaragoza" },
] as const satisfies readonly Opcion[];

export const PLANES_ALERTA = [
  { clave: "mensual", nombre: "Mensual", precio: "3,50 €/mes", nota: "Sin permanencia" },
  { clave: "anual", nombre: "Anual", precio: "35 €/año", nota: "Equivale a 2,92 €/mes" },
] as const satisfies readonly (Opcion & { precio: string; nota: string })[];

export type TipoAlerta = (typeof TIPOS_ALERTA)[number]["clave"];
export type ZonaAlerta = (typeof ZONAS_ALERTA)[number]["clave"];
export type PlanAlerta = (typeof PLANES_ALERTA)[number]["clave"];

export interface SolicitudAlertas {
  email: string;
  tipos: TipoAlerta[];
  zona: ZonaAlerta;
  plan: PlanAlerta;
  medio: string;
  comentario: string;
  consentimiento: boolean;
}

/** Los mismos límites que aplica la web. */
export const MAXIMOS = { email: 254, medio: 120, comentario: 500 } as const;
const EMAIL = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

/** Lo primero que falta por corregir, o null si se puede enviar. */
export function revisarSolicitud(s: SolicitudAlertas): string | null {
  if (!s.tipos.length) return "Marca al menos un tipo de evento.";
  if (!EMAIL.test(s.email.trim())) return "Escribe un correo válido.";
  if (!s.consentimiento) return "Acepta que guardemos tu correo para poder avisarte.";
  return null;
}
