// Envía un aviso a los teléfonos apuntados a un tema, con la API HTTP v1 de Firebase Cloud Messaging.
//   https://firebase.google.com/docs/cloud-messaging/send/v1-api
// Lo lanza el workflow «Enviar aviso». Sin ENVIAR=true, Firebase solo comprueba el mensaje y no lo entrega.
import { Buffer } from "node:buffer";
import { createSign } from "node:crypto";
import { appendFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const PERMISO = "https://www.googleapis.com/auth/firebase.messaging";
const VIGENCIA = `${7 * 24 * 3600}s`; // un teléfono apagado más de una semana ya no lo recibe
const MAXIMO = { titulo: 50, texto: 150 };
const leerJson = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), "utf8"));
const ENTORNOS = leerJson("../../entornos.json");
export const TEMAS = leerJson("../../src/dominio/temas.json").map(({ clave }) => clave);

/** Admite la ruta (/infografias/…) o la dirección entera. Nulo si no es de la web: la app no la abriría. */
function resolverEnlace(enlace, web) {
  if (!URL.canParse(enlace, web)) return null;
  const { origin, href } = new URL(enlace, web);
  return origin === web ? href : null;
}

/** Comprueba los datos y prepara el mensaje. Lanza un error con todo lo que haya que corregir. */
export function crearMensaje({ entorno, tema, titulo = "", texto = "", enlace = "" }) {
  const limpio = { titulo: titulo.trim(), texto: texto.trim(), enlace: enlace.trim() };
  const errores = [];
  const web = Object.hasOwn(ENTORNOS, entorno) ? ENTORNOS[entorno].web : null;
  if (!web) errores.push(`el entorno «${entorno}» no existe`);
  if (!TEMAS.includes(tema)) errores.push(`el tema «${tema}» no existe`);
  for (const [campo, maximo] of Object.entries(MAXIMO)) {
    const largo = [...limpio[campo]].length;
    if (!largo) errores.push(`falta el ${campo}`);
    if (largo > maximo) errores.push(`el ${campo} tiene ${largo} caracteres y caben ${maximo}`);
  }
  const enlaceFinal = web && limpio.enlace ? resolverEnlace(limpio.enlace, web) : null;
  if (web && limpio.enlace && !enlaceFinal) errores.push(`el enlace debe ser una página de ${web}`);
  if (errores.length) throw new Error(errores.join("; "));

  return {
    topic: `${entorno}-${tema}`,
    notification: { title: limpio.titulo, body: limpio.texto },
    data: enlaceFinal ? { enlace: enlaceFinal } : {},
    // La etiqueta hace que un aviso repetido sustituya al anterior en vez de acumularse
    android: { ttl: VIGENCIA, notification: { channel_id: tema, tag: tema } },
  };
}

export function leerCuenta(json) {
  if (!json) throw new Error("falta el secreto FIREBASE_CUENTA_SERVICIO");
  let cuenta;
  try {
    cuenta = JSON.parse(json);
  } catch {
    // El error original citaría parte de la clave
    throw new Error("FIREBASE_CUENTA_SERVICIO no es un JSON válido: pega el archivo entero");
  }
  if (!cuenta?.project_id || !cuenta.client_email || !cuenta.private_key)
    throw new Error("FIREBASE_CUENTA_SERVICIO no es el archivo de una cuenta de servicio");
  return cuenta;
}

async function pedir(url, opciones) {
  const respuesta = await fetch(url, { ...opciones, signal: AbortSignal.timeout(20_000) });
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (respuesta.ok) return cuerpo;
  const motivo = cuerpo.error_description ?? cuerpo.error?.message ?? "sin detalles";
  throw new Error(`Google respondió ${respuesta.status}: ${motivo}`);
}

async function pedirAcceso({ client_email, private_key }) {
  const url = "https://oauth2.googleapis.com/token";
  const ahora = Math.floor(Date.now() / 1000);
  const parte = (objeto) => Buffer.from(JSON.stringify(objeto)).toString("base64url");
  const datos = { iss: client_email, scope: PERMISO, aud: url, iat: ahora, exp: ahora + 600 };
  const contenido = `${parte({ alg: "RS256", typ: "JWT" })}.${parte(datos)}`;
  const firma = createSign("RSA-SHA256").update(contenido).sign(private_key, "base64url");
  const { access_token } = await pedir(url, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${contenido}.${firma}`,
    }),
  });
  return access_token;
}

export async function enviar(mensaje, cuenta, deVerdad) {
  const acceso = await pedirAcceso(cuenta);
  return pedir(
    `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(cuenta.project_id)}/messages:send`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${acceso}`, "Content-Type": "application/json" },
      body: JSON.stringify({ validate_only: !deVerdad, message: mensaje }),
    },
  );
}

async function principal({ ENTORNO, TEMA, TITULO, TEXTO, ENLACE, ENVIAR, ...entorno }) {
  const deVerdad = ENVIAR === "true";
  const mensaje = crearMensaje({
    entorno: ENTORNO,
    tema: TEMA,
    titulo: TITULO,
    texto: TEXTO,
    enlace: ENLACE,
  });
  await enviar(mensaje, leerCuenta(entorno.FIREBASE_CUENTA_SERVICIO), deVerdad);
  const resultado = deVerdad
    ? `Aviso enviado a «${mensaje.topic}».`
    : `Todo correcto. No se ha enviado nada: para enviarlo, repite marcando «Enviar de verdad».`;
  console.log(resultado);
  if (entorno.GITHUB_STEP_SUMMARY) appendFileSync(entorno.GITHUB_STEP_SUMMARY, `${resultado}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  principal(process.env).catch((e) => {
    console.log(`::error::${e.message}`);
    process.exitCode = 1;
  });
