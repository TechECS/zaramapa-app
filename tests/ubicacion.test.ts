import * as Location from "expo-location";
import { UbicacionDispositivo } from "../src/datos/ubicacionDispositivo";

jest.mock("expo-location", () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getLastKnownPositionAsync: jest.fn(async () => null),
  getCurrentPositionAsync: jest.fn(),
}));
const actual = jest.mocked(Location.getCurrentPositionAsync);

test("da la posición del teléfono", async () => {
  actual.mockResolvedValueOnce({ coords: { latitude: 41.6, longitude: -0.8 } } as never);
  expect(await new UbicacionDispositivo().actual()).toEqual({
    estado: "ok",
    posicion: { lat: 41.6, lng: -0.8 },
  });
});

test("si el teléfono no la da a tiempo, lo dice en vez de seguir esperando", async () => {
  jest.useFakeTimers();
  actual.mockReturnValueOnce(new Promise(() => undefined));
  const resultado = new UbicacionDispositivo().actual();
  await jest.advanceTimersByTimeAsync(15_000);
  expect(await resultado).toEqual({ estado: "no-disponible" });
  jest.useRealTimers();
});
