import { AlertasWeb } from "../src/datos/alertasWeb";
import { ClienteFetch } from "../src/datos/clienteHttp";
import type { SolicitudAlertas } from "../src/dominio/alertas";

const WEB = "https://pruebas.example";
const SOLICITUD: SolicitudAlertas = {
  email: " ana@medio.example ",
  tipos: ["corte"],
  zona: "provincia",
  plan: "mensual",
  medio: "",
  comentario: "",
  consentimiento: true,
};

const original = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = original;
});

function responder(cuerpo: string, status = 200) {
  const falso = jest.fn(async (_url: string, _opciones: RequestInit) => ({
    ok: status < 400,
    status,
    json: async () => JSON.parse(cuerpo),
  }));
  globalThis.fetch = falso as unknown as typeof fetch;
  return falso;
}
const apuntar = () => new AlertasWeb(new ClienteFetch(), WEB).apuntar(SOLICITUD);

test("apunta en la lista de espera de la web de su entorno", async () => {
  const peticion = responder('{"ok":true}');
  await apuntar();
  const [url, opciones] = peticion.mock.calls[0]!;
  expect(url).toBe(`${WEB}/api/lista-espera`);
  expect(opciones.method).toBe("POST");
  expect(JSON.parse(opciones.body as string)).toEqual({
    ...SOLICITUD,
    email: "ana@medio.example",
  });
});

test("enseña el motivo que da el servidor", async () => {
  responder('{"error":"El correo no parece válido"}', 400);
  await expect(apuntar()).rejects.toThrow("El correo no parece válido");
});

test("una respuesta que no lo confirma no cuenta como enviada", async () => {
  responder("<html></html>");
  await expect(apuntar()).rejects.toThrow("sin confirmarlo");
});
