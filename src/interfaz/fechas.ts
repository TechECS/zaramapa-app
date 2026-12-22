const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** «2027-01-01» → «1 de enero de 2027» */
export function fechaLarga(iso: string): string {
  const [anio, mes, dia] = iso.split("-").map(Number);
  const nombre = MESES[(mes ?? 0) - 1];
  return nombre && dia ? `${dia} de ${nombre} de ${anio}` : "";
}
