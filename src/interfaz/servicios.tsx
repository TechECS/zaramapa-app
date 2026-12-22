import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import type { EstadoCapas } from "../aplicacion/gestorCapas";
import type { EstadoNotificaciones } from "../aplicacion/gestorNotificaciones";
import type { Servicios } from "../composicion";
import type { Configuracion } from "../dominio/configuracion";
import { compilacion } from "./entorno";

const Contexto = createContext<Servicios | null>(null);

export function ProveedorServicios(props: { servicios: Servicios; children: ReactNode }) {
  return <Contexto.Provider value={props.servicios}>{props.children}</Contexto.Provider>;
}

export function useServicios(): Servicios {
  const servicios = useContext(Contexto);
  if (!servicios) throw new Error("Falta ProveedorServicios");
  return servicios;
}

export function useEstadoCapas(): EstadoCapas {
  const { gestor } = useServicios();
  return useSyncExternalStore(gestor.suscribir, gestor.leer);
}

export function useEstadoNotificaciones(): EstadoNotificaciones {
  const { notificaciones } = useServicios();
  return useSyncExternalStore(notificaciones.suscribir, notificaciones.leer);
}

export function useConfiguracion(): Configuracion {
  const { configuracion } = useServicios();
  return useSyncExternalStore(configuracion.suscribir, configuracion.leer);
}

/** De dónde se descarga la versión nueva, o nada si esta es la recomendada. */
export function useVersionNueva(): string | null {
  const { recomendada, descarga } = useConfiguracion().version;
  return compilacion < recomendada ? descarga : null;
}
