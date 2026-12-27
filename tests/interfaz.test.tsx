import { Linking } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { BarraPestanas } from "../src/interfaz/componentes/BarraPestanas";
import { Ficha } from "../src/interfaz/componentes/Ficha";
import { PanelCapas } from "../src/interfaz/componentes/PanelCapas";
import { SelectorOpcion } from "../src/interfaz/componentes/SelectorOpcion";
import { ProveedorServicios } from "../src/interfaz/servicios";
import { CatalogoCapas } from "../src/aplicacion/catalogoCapas";
import { GestorCapas } from "../src/aplicacion/gestorCapas";
import { GestorConfiguracion } from "../src/aplicacion/gestorConfiguracion";
import { GestorNotificaciones } from "../src/aplicacion/gestorNotificaciones";
import { Publicaciones } from "../src/aplicacion/publicaciones";
import type { Contenido } from "../src/aplicacion/puertos";
import { paginaVisor } from "../src/interfaz/componentes/paginaVisor";
import { destinoEnVideo, paginaVideo } from "../src/interfaz/componentes/paginaVideo";
import { VideosPost } from "../src/interfaz/componentes/VideosPost";
import { PantallaPost } from "../src/interfaz/pantallas/PantallaPost";
import type { Configuracion } from "../src/dominio/configuracion";
import type { Post } from "../src/dominio/infografia";
import { InvitacionAviso } from "../src/interfaz/componentes/InvitacionAviso";
import { FormularioAlertas } from "../src/interfaz/componentes/FormularioAlertas";
import { PantallaInfografias } from "../src/interfaz/pantallas/PantallaInfografias";
import { SeccionNotificaciones } from "../src/interfaz/componentes/SeccionNotificaciones";
import { AvisoVersion } from "../src/interfaz/componentes/AvisoVersion";
import {
  AlmacenMemoria,
  CONFIGURACION,
  NotificacionesFalsas,
  capaFalsa,
  elemento,
  TEMA,
} from "./apoyo";

jest.mock("react-native-webview", () => ({ WebView: () => null }));
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

test("la barra tiene las cinco secciones y avisa del cambio", async () => {
  const alCambiar = jest.fn();
  await render(
    <ProveedorServicios servicios={serviciosFalsos(new NotificacionesFalsas())}>
      <BarraPestanas activa="mapa" alCambiar={alCambiar} />
    </ProveedorServicios>,
  );
  expect(screen.getAllByRole("tab")).toHaveLength(5);
  await fireEvent.press(screen.getByText("Infografías"));
  expect(alCambiar).toHaveBeenCalledWith("infografias");
});

const configuracionFija = (cambios: Partial<Configuracion> = {}) =>
  new GestorConfiguracion({ publicada: async () => ({}) }, new AlmacenMemoria(), {
    ...CONFIGURACION,
    ...cambios,
  });

test("una sección apagada a distancia sale de la barra; el mapa no se puede apagar", async () => {
  const servicios = {
    ...serviciosFalsos(new NotificacionesFalsas()),
    configuracion: configuracionFija({ secciones: { apagadas: ["alertas", "mapa"] } }),
  };
  await render(
    <ProveedorServicios servicios={servicios}>
      <BarraPestanas activa="mapa" alCambiar={jest.fn()} />
    </ProveedorServicios>,
  );
  expect(screen.queryByText("Alertas")).toBeNull();
  expect(screen.getByText("Mapa")).toBeTruthy();
  expect(screen.getAllByRole("tab")).toHaveLength(4);
});

test("el aviso de versión nueva sale solo si esta es anterior a la recomendada", async () => {
  const descarga = "https://pruebas.example/app.apk";
  const aviso = (recomendada: number) => (
    <ProveedorServicios
      servicios={{
        ...serviciosFalsos(new NotificacionesFalsas()),
        configuracion: configuracionFija({ version: { recomendada, descarga } }),
      }}
    >
      <AvisoVersion />
    </ProveedorServicios>
  );
  const { unmount } = await render(aviso(0));
  expect(screen.queryByText("Hay una versión nueva")).toBeNull();
  await unmount();
  await render(aviso(1_000_000));
  const abrir = jest.spyOn(Linking, "openURL").mockResolvedValue();
  await fireEvent.press(screen.getByText("Descargar"));
  expect(abrir).toHaveBeenCalledWith(descarga);
  await fireEvent.press(screen.getByLabelText("Cerrar aviso"));
  expect(screen.queryByText("Hay una versión nueva")).toBeNull();
});

test("la ficha enseña los datos fijos y los que llegan en directo", async () => {
  const capa = capaFalsa("bus", {
    detalle: async () => [
      {
        tipo: "panel",
        titulo: "Próximas llegadas",
        vacio: "",
        llegadas: [{ linea: "35", destino: "Parque Goya", tiempos: ["Ahora"] }],
      },
    ],
  });
  const parada = {
    ...elemento("Hernán Cortés"),
    distintivos: [{ texto: "Abierta", tono: "bien" as const }],
  };
  await render(<Ficha capa={capa} elemento={parada} alCerrar={jest.fn()} />);
  expect(screen.getByText("Hernán Cortés")).toBeTruthy();
  expect(screen.getByText("Abierta")).toBeTruthy();
  expect(await screen.findByText("Parque Goya")).toBeTruthy();
});

function serviciosFalsos(
  notificaciones: NotificacionesFalsas,
  catalogo = new CatalogoCapas([]),
  gestor = new GestorCapas(catalogo, new AlmacenMemoria(), async () => []),
  contenido: Contenido = { infografias: [], capas: [] },
) {
  return {
    configuracion: configuracionFija(),
    catalogo,
    gestor,
    ubicacion: { actual: async () => ({ estado: "sin-permiso" as const }) },
    publicaciones: new Publicaciones({ publicado: async () => contenido }, catalogo),
    notificaciones: new GestorNotificaciones([TEMA], notificaciones, new AlmacenMemoria()),
    alertas: { apuntar: jest.fn(async () => undefined) },
  };
}

test("el panel enciende una capa al tocarla", async () => {
  const catalogo = new CatalogoCapas([capaFalsa("bus", { nombre: "Autobús" })]);
  const gestor = new GestorCapas(catalogo, new AlmacenMemoria(), async () => []);
  const servicios = serviciosFalsos(new NotificacionesFalsas(), catalogo, gestor);
  await render(
    <ProveedorServicios servicios={servicios}>
      <PanelCapas visible base="mapa" alElegirBase={jest.fn()} alCerrar={jest.fn()} />
    </ProveedorServicios>,
  );
  await fireEvent.press(screen.getByText("Autobús"));
  expect(gestor.leer().activas).toEqual(["bus"]);
  await fireEvent.press(screen.getByText("Quitar todas las capas"));
  expect(gestor.leer().activas).toEqual([]);
});

test("el selector enseña lo elegido y se pliega al cambiar", async () => {
  const alElegir = jest.fn();
  const opciones = [
    { clave: "g95", nombre: "Gasolina 95" },
    { clave: "diesel", nombre: "Diésel" },
  ];
  await render(
    <SelectorOpcion
      capa={capaFalsa("gasolineras", { opciones })}
      elegida="g95"
      alElegir={alElegir}
    />,
  );
  expect(screen.queryByText("Diésel")).toBeNull();
  await fireEvent.press(screen.getByText("Gasolina 95"));
  await fireEvent.press(screen.getByText("Diésel"));
  expect(alElegir).toHaveBeenCalledWith("diesel");
  expect(screen.queryByText("Diésel")).toBeNull();
});

test("el aviso se activa al tocarlo y, sin permiso, se explica cómo darlo", async () => {
  const servicio = new NotificacionesFalsas();
  servicio.permiso = false;
  await render(
    <ProveedorServicios servicios={serviciosFalsos(servicio)}>
      <SeccionNotificaciones />
    </ProveedorServicios>,
  );
  await fireEvent.press(screen.getByRole("switch"));
  expect(await screen.findByText("Abrir ajustes")).toBeTruthy();
  expect(screen.getByRole("switch")).not.toBeChecked();

  servicio.permiso = true;
  await fireEvent.press(screen.getByRole("switch"));
  expect(screen.getByRole("switch")).toBeChecked();
  expect(screen.queryByText("Abrir ajustes")).toBeNull();
});

test("si la compilación no puede recibir avisos, no se ofrecen", async () => {
  await render(
    <ProveedorServicios servicios={serviciosFalsos(new NotificacionesFalsas(false))}>
      <SeccionNotificaciones />
    </ProveedorServicios>,
  );
  expect(screen.queryByRole("switch")).toBeNull();
});

test("la invitación activa el aviso, lo confirma y no vuelve a salir", async () => {
  const servicios = serviciosFalsos(new NotificacionesFalsas());
  const invitacion = (
    <ProveedorServicios servicios={servicios}>
      <InvitacionAviso tema="a" titulo="Entérate" texto="Prueba" />
    </ProveedorServicios>
  );
  const { unmount } = await render(invitacion);
  await fireEvent.press(screen.getByText("Avisarme"));
  expect(screen.getByText("Aviso activado")).toBeTruthy();
  expect(servicios.notificaciones.leer().activos).toEqual(["a"]);

  await unmount();
  await render(invitacion);
  expect(screen.queryByText("Entérate")).toBeNull();
});

test("sin infografías, el aviso sigue a la vista aunque ya esté activado", async () => {
  const tema = { ...TEMA, clave: "infografias" };
  const notificaciones = new GestorNotificaciones(
    [tema],
    new NotificacionesFalsas(),
    new AlmacenMemoria(),
  );
  await notificaciones.alternar("infografias");
  await render(
    <ProveedorServicios
      servicios={{ ...serviciosFalsos(new NotificacionesFalsas()), notificaciones }}
    >
      <PantallaInfografias alAbrir={jest.fn()} />
    </ProveedorServicios>,
  );
  expect(await screen.findByText("Entérate de la primera infografía")).toBeTruthy();
  expect(screen.getByText("Aviso activado")).toBeTruthy();
});

const INFOGRAFIA = {
  id: "1",
  titulo: "Los puentes",
  resumen: "",
  fecha: "2027-01-01",
  imagen: "https://pruebas.example/a.png",
  url: "https://pruebas.example/1/",
};
const POST: Post = {
  tema: "Movilidad",
  firma: "",
  cuerpo: [{ tipo: "parrafo", trozos: [{ texto: "El texto del post" }] }],
  videos: [],
  mapa: { capas: ["zonas"], url: "https://pruebas.example/?capas=zonas" },
};

test("la lista abre el post y su botón lleva al mapa con sus capas", async () => {
  const infografia = { ...INFOGRAFIA, post: POST };
  const contenido = { infografias: [infografia], capas: [capaFalsa("zonas")] };
  const servicios = serviciosFalsos(new NotificacionesFalsas(), undefined, undefined, contenido);
  const alAbrir = jest.fn();
  await render(
    <ProveedorServicios servicios={servicios}>
      <PantallaInfografias alAbrir={alAbrir} />
    </ProveedorServicios>,
  );
  expect(await screen.findByText("Movilidad · 1 de enero de 2027")).toBeTruthy();
  await fireEvent.press(screen.getByText("Los puentes"));
  expect(alAbrir).toHaveBeenCalledWith(infografia);

  const alVerMapa = jest.fn();
  await render(
    <ProveedorServicios servicios={servicios}>
      <PantallaPost
        infografia={infografia}
        post={POST}
        alVerMapa={alVerMapa}
        alVolver={jest.fn()}
      />
    </ProveedorServicios>,
  );
  expect(screen.getByText("El texto del post")).toBeTruthy();
  await fireEvent.press(screen.getByText("Ver en el mapa"));
  expect(alVerMapa).toHaveBeenCalledWith(POST.mapa);
});

test("«Explorar Zaragoza» enseña las capas publicadas", async () => {
  const zonas = capaFalsa("zonas", { categoria: "Explorar Zaragoza", grupo: "Historia" });
  const catalogo = new CatalogoCapas([]);
  const gestor = new GestorCapas(catalogo, new AlmacenMemoria(), async () => []);
  const contenido = { infografias: [], capas: [zonas] };
  await render(
    <ProveedorServicios
      servicios={serviciosFalsos(new NotificacionesFalsas(), catalogo, gestor, contenido)}
    >
      <PanelCapas visible base="mapa" alElegirBase={jest.fn()} alCerrar={jest.fn()} />
    </ProveedorServicios>,
  );
  await fireEvent.press(screen.getByText("Explorar Zaragoza"));
  expect(await screen.findByText("Historia")).toBeTruthy();
  await fireEvent.press(screen.getByText("zonas"));
  expect(gestor.leer().activas).toEqual(["zonas"]);
});

test("el formulario de alertas dice qué falta, envía lo elegido y lo confirma", async () => {
  const servicios = serviciosFalsos(new NotificacionesFalsas());
  await render(
    <ProveedorServicios servicios={servicios}>
      <FormularioAlertas />
    </ProveedorServicios>,
  );
  const enviar = () => fireEvent.press(screen.getByText("Avisarme cuando esté disponible"));
  await enviar();
  expect(screen.getByText("Marca al menos un tipo de evento.")).toBeTruthy();
  await fireEvent.press(screen.getByText("Obras"));
  await fireEvent.press(screen.getByText("Anual"));
  expect(screen.getByText("35 €/año")).toBeTruthy();
  await enviar();
  expect(screen.getByText("Escribe un correo válido.")).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText("Correo electrónico"), "ana@medio.example");
  await enviar();
  expect(servicios.alertas.apuntar).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("checkbox"));

  servicios.alertas.apuntar.mockRejectedValueOnce(new Error("no hay conexión con el servidor"));
  await enviar();
  expect(await screen.findByText(/No se ha podido enviar: no hay conexión/)).toBeTruthy();
  await enviar();
  expect(await screen.findByText("¡Apuntado!")).toBeTruthy();
  expect(servicios.alertas.apuntar).toHaveBeenLastCalledWith({
    email: "ana@medio.example",
    tipos: ["obras"],
    zona: "ciudad",
    plan: "anual",
    medio: "",
    comentario: "",
    consentimiento: true,
  });
});

test("el visor usa el SVG si lo hay y no deja que un texto se cuele como HTML", () => {
  const figura = { imagen: "https://pruebas.example/a.webp", descripcion: '"><script>', pie: "" };
  expect(paginaVisor(figura)).not.toContain("data-vector=");
  expect(paginaVisor(figura)).toContain('alt="&quot;&gt;&lt;script&gt;"');
  const vector = "https://pruebas.example/a.svg";
  expect(paginaVisor({ ...figura, vector })).toContain(`data-vector="${vector}"`);
});

test("los vídeos del post se abren y se cierran sin salir de la app", async () => {
  const videos = [{ id: "abcdefghij1", titulo: "Primero" }];
  const { unmount } = await render(<VideosPost videos={[]} />);
  expect(screen.queryByText("En vídeo")).toBeNull();
  await unmount();

  await render(<VideosPost videos={videos} />);
  expect(screen.getByText("En vídeo")).toBeTruthy();
  expect(screen.queryByLabelText("Cerrar el vídeo")).toBeNull();
  await fireEvent.press(screen.getByLabelText("Ver el vídeo: Primero"));
  await fireEvent.press(screen.getByLabelText("Cerrar el vídeo"));
  expect(screen.queryByLabelText("Cerrar el vídeo")).toBeNull();
});

test("el visor de vídeo solo carga el reproductor y abre fuera los enlaces a YouTube", () => {
  const web = "https://pruebas.example";
  const pagina = paginaVideo({ id: "abcdefghij1", titulo: '"><script>' });
  expect(pagina).toContain("https://www.youtube-nocookie.com/embed/abcdefghij1?");
  expect(pagina).not.toContain("<script>");
  const destino = (url: string) => destinoEnVideo(url, web);
  expect(destino(`${web}/`)).toBe("dentro");
  expect(destino("https://www.youtube-nocookie.com/embed/abcdefghij1?rel=0")).toBe("dentro");
  expect(destino("https://www.youtube.com/shorts/abcdefghij1")).toBe("fuera");
  expect(destino("https://otra.example/")).toBe("nada");
});
