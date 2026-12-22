import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import type { EstadoCapas } from "../aplicacion/gestorCapas";
import type { EstadoNotificaciones } from "../aplicacion/gestorNotificaciones";
import type { Servicios } from "../composicion";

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
