/** Texto que se puede poner en una página sin que se interprete como HTML. */
export const escapar = (texto: string) =>
  texto
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
