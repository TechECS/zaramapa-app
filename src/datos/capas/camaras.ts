import type { ClienteHttp } from "../../aplicacion/puertos";
import { ZMCamaras } from "../../compartido";
import type { Capa } from "../../dominio/capa";
import { FUENTES } from "../fuentes";

export function capaCamaras(http: ClienteHttp): Capa {
  return {
    clave: "camaras",
    nombre: "Cámaras",
    icono: "camera",
    categoria: "Tráfico y aparcamiento",
    fuente: "DGT (CC BY)",
    async cargar() {
      const camaras = ZMCamaras.camaras(await http.json(FUENTES.copia("camaras-dgt")));
      return {
        elementos: camaras.map((c) => ({
          id: c.url,
          lat: c.lat,
          lng: c.lon,
          marcador: "camera-naranja",
          titulo: `${c.road} · km ${c.km}`,
          subtitulo: c.dir ? `Cámara de tráfico, sentido ${c.dir}` : "Cámara de tráfico",
        })),
      };
    },
    // El identificador es la dirección de la imagen: aquí se pide siempre la foto actual
    async detalle({ id, titulo }) {
      return [
        {
          tipo: "imagen",
          url: ZMCamaras.sinCache(id, Date.now()),
          descripcion: `Cámara de tráfico de la ${titulo}`,
        },
      ];
    },
  };
}
