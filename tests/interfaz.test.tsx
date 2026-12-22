import { fireEvent, render, screen } from "@testing-library/react-native";
import { BarraPestanas } from "../src/interfaz/componentes/BarraPestanas";
import { Ficha } from "../src/interfaz/componentes/Ficha";
import { PanelCapas } from "../src/interfaz/componentes/PanelCapas";
import { SelectorOpcion } from "../src/interfaz/componentes/SelectorOpcion";
import { ProveedorServicios } from "../src/interfaz/servicios";
import { CatalogoCapas } from "../src/aplicacion/catalogoCapas";
import { GestorCapas } from "../src/aplicacion/gestorCapas";
import { AlmacenMemoria, capaFalsa, elemento } from "./apoyo";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

test("la barra tiene las cuatro secciones y avisa del cambio", async () => {
  const alCambiar = jest.fn();
  await render(<BarraPestanas activa="mapa" alCambiar={alCambiar} />);
  expect(screen.getAllByRole("tab")).toHaveLength(4);
  await fireEvent.press(screen.getByText("Infografías"));
  expect(alCambiar).toHaveBeenCalledWith("infografias");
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

test("el panel enciende una capa al tocarla", async () => {
  const catalogo = new CatalogoCapas([capaFalsa("bus", { nombre: "Autobús" })]);
  const gestor = new GestorCapas(catalogo, new AlmacenMemoria(), []);
  const servicios = {
    catalogo,
    gestor,
    ubicacion: { actual: async () => ({ estado: "sin-permiso" as const }) },
    contenido: { infografias: async () => [] },
  };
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
