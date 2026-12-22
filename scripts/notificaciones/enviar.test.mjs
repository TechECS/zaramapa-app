import assert from "node:assert/strict";
import { generateKeyPairSync, createVerify } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { crearMensaje, enviar, leerCuenta, TEMAS } from "./enviar.mjs";

const AVISO = {
  entorno: "pruebas",
  tema: "infografias",
  titulo: " Nueva infografía ",
  texto: "Ya puedes verla.",
  enlace: "/infografias/",
};

test("prepara el mensaje para el tema de su entorno", () => {
  const mensaje = crearMensaje(AVISO);
  assert.equal(mensaje.topic, "pruebas-infografias");
  assert.deepEqual(mensaje.notification, { title: "Nueva infografía", body: "Ya puedes verla." });
  assert.deepEqual(mensaje.data, { enlace: "https://zgz.techecs.eu/infografias/" });
  assert.equal(mensaje.android.notification.channel_id, "infografias");
});

test("el enlace es opcional", () => {
  assert.deepEqual(crearMensaje({ ...AVISO, enlace: "" }).data, {});
});

test("dice todo lo que hay que corregir", () => {
  const malo = { entorno: "otro", tema: "x", titulo: "a".repeat(51), enlace: "https://ejemplo.es" };
  assert.throws(() => crearMensaje(malo), /entorno.*tema.*51 caracteres.*falta el texto/);
});

test("el enlace es de la web de su entorno", () => {
  const enlace = "https://www.zaramapa.es/infografias/";
  assert.equal(crearMensaje({ ...AVISO, entorno: "produccion", enlace }).data.enlace, enlace);
  for (const malo of [enlace, "https://zgz.techecs.eu.ejemplo.com/", "//ejemplo.com/"])
    assert.throws(() => crearMensaje({ ...AVISO, enlace: malo }), /debe ser una página de/);
});

test("un secreto mal pegado se explica sin mostrarlo", () => {
  assert.throws(() => leerCuenta(""), /falta el secreto/);
  assert.throws(
    () => leerCuenta("clave-privada"),
    (e) => !e.message.includes("clave-privada"),
  );
  assert.throws(() => leerCuenta("{}"), /cuenta de servicio/);
});

test("firma la petición y, si no se pide enviar, solo comprueba", async (t) => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const cuenta = {
    project_id: "proyecto",
    client_email: "envio@ejemplo",
    private_key: privateKey.export({ type: "pkcs8", format: "pem" }),
  };
  const pedidas = [];
  t.mock.method(globalThis, "fetch", async (url, opciones) => {
    pedidas.push({ url, ...opciones });
    return Response.json(url.includes("oauth2") ? { access_token: "acceso" } : { name: "ok" });
  });

  await enviar(crearMensaje(AVISO), cuenta, false);
  await enviar(crearMensaje(AVISO), cuenta, true);

  const [contenido, firma] = pedidas[0].body.get("assertion").split(/\.(?=[^.]*$)/);
  assert.ok(
    createVerify("RSA-SHA256").update(contenido).verify(publicKey, firma, "base64url"),
    "la firma no corresponde a la clave",
  );
  assert.equal(pedidas[1].url, "https://fcm.googleapis.com/v1/projects/proyecto/messages:send");
  assert.equal(pedidas[1].headers.Authorization, "Bearer acceso");
  assert.equal(JSON.parse(pedidas[1].body).validate_only, true);
  assert.equal(JSON.parse(pedidas[3].body).validate_only, false);
});

test("el workflow ofrece todos los temas", () => {
  const yml = readFileSync(
    new URL("../../.github/workflows/enviar-aviso.yml", import.meta.url),
    "utf8",
  );
  const opciones = /tema:[\s\S]*?options: \[(.*?)\]/.exec(yml)?.[1].split(/,\s*/);
  assert.deepEqual(opciones, TEMAS);
});
