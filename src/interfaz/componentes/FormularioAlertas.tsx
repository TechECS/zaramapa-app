import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  MAXIMOS,
  PLANES_ALERTA,
  revisarSolicitud,
  TIPOS_ALERTA,
  ZONAS_ALERTA,
  type SolicitudAlertas,
  type TipoAlerta,
} from "../../dominio/alertas";
import { COLOR } from "../../marca/tema";
import { web } from "../entorno";
import { useServicios } from "../servicios";
import { Aviso } from "./Aviso";
import { BotonEnlace } from "./BotonEnlace";
import { Campo } from "./Campo";
import { Casilla } from "./Casilla";
import { ElegirOpciones } from "./ElegirOpciones";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

const VACIA: SolicitudAlertas = {
  email: "",
  tipos: [],
  zona: "ciudad",
  plan: "mensual",
  medio: "",
  comentario: "",
  consentimiento: false,
};

type Envio = { fase: "rellenando"; error?: string } | { fase: "enviando" } | { fase: "hecho" };

/** Apunta a la lista de espera de las alertas para periodistas. */
export function FormularioAlertas() {
  const { alertas } = useServicios();
  const [datos, setDatos] = useState(VACIA);
  const [envio, setEnvio] = useState<Envio>({ fase: "rellenando" });
  const enviando = envio.fase === "enviando";
  const error = envio.fase === "rellenando" ? envio.error : undefined;
  const plan = PLANES_ALERTA.find(({ clave }) => clave === datos.plan)!;

  const cambiar = (cambios: Partial<SolicitudAlertas>) => {
    if (enviando) return;
    setDatos((antes) => ({ ...antes, ...cambios }));
    setEnvio({ fase: "rellenando" });
  };
  const alternarTipo = (tipo: TipoAlerta) =>
    cambiar({
      tipos: datos.tipos.includes(tipo)
        ? datos.tipos.filter((t) => t !== tipo)
        : [...datos.tipos, tipo],
    });

  const enviar = async () => {
    if (enviando) return;
    const falta = revisarSolicitud(datos);
    if (falta) return setEnvio({ fase: "rellenando", error: falta });
    setEnvio({ fase: "enviando" });
    try {
      await alertas.apuntar(datos);
      setEnvio({ fase: "hecho" });
    } catch (e) {
      setEnvio({
        fase: "rellenando",
        error: `No se ha podido enviar: ${(e as Error).message}. Prueba otra vez en unos minutos.`,
      });
    }
  };

  if (envio.fase === "hecho") {
    return (
      <View style={estilos.tarjeta} accessibilityLiveRegion="polite">
        <Aviso
          icono="check"
          titulo="¡Apuntado!"
          texto={`Te escribiremos a ${datos.email.trim()} en cuanto el servicio esté disponible. No se te ha cobrado nada.`}
        />
      </View>
    );
  }

  return (
    <View style={estilos.tarjeta}>
      <View style={estilos.textos}>
        <Texto variante="subtitulo">Avísame cuando esté disponible</Texto>
        <Texto variante="nota">
          El servicio aún no se puede contratar. Déjanos tu correo y te escribiremos en cuanto abra,
          con estos precios de lanzamiento.
        </Texto>
      </View>
      <View style={estilos.textos}>
        <ElegirOpciones
          titulo="¿Qué plan te interesaría?"
          opciones={PLANES_ALERTA}
          elegidas={[datos.plan]}
          alPulsar={(clave) => cambiar({ plan: clave })}
        />
        <Texto variante="subtitulo">{plan.precio}</Texto>
        <Texto variante="nota">{plan.nota}</Texto>
      </View>
      <ElegirOpciones
        titulo="¿Qué eventos te interesan?"
        opciones={TIPOS_ALERTA}
        elegidas={datos.tipos}
        alPulsar={alternarTipo}
      />
      <ElegirOpciones
        titulo="Zona"
        opciones={ZONAS_ALERTA}
        elegidas={[datos.zona]}
        alPulsar={(clave) => cambiar({ zona: clave })}
      />
      <Campo
        nombre="Correo electrónico"
        value={datos.email}
        onChangeText={(email) => cambiar({ email })}
        editable={!enviando}
        maxLength={MAXIMOS.email}
        placeholder="nombre@medio.es"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Campo
        nombre="Medio u organización (opcional)"
        value={datos.medio}
        onChangeText={(medio) => cambiar({ medio })}
        editable={!enviando}
        maxLength={MAXIMOS.medio}
        autoComplete="organization"
      />
      <Campo
        nombre="¿Echas en falta algún tipo de aviso? (opcional)"
        value={datos.comentario}
        onChangeText={(comentario) => cambiar({ comentario })}
        editable={!enviando}
        maxLength={MAXIMOS.comentario}
        multiline
      />
      <Casilla
        texto="Acepto que ZaraMapa guarde mi correo y mis preferencias solo para avisarme del lanzamiento de este servicio."
        marcada={datos.consentimiento}
        alCambiar={(consentimiento) => cambiar({ consentimiento })}
      />
      <BotonEnlace
        texto="Política de privacidad"
        icono="info"
        url={`${web}/privacidad/#lista-espera`}
      />
      {!!error && (
        <View style={estilos.error} accessibilityLiveRegion="assertive">
          <Texto>{error}</Texto>
        </View>
      )}
      <View style={estilos.enviar}>
        <Pastilla
          activa
          icono="bell"
          texto={enviando ? "Enviando…" : "Avisarme cuando esté disponible"}
          cargando={enviando}
          alPulsar={() => void enviar()}
        />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    gap: 20,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLOR.linea,
    backgroundColor: COLOR.blanco,
  },
  textos: { gap: 6 },
  error: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLOR["naranja-oscuro"],
    backgroundColor: COLOR["fondo-mal"],
  },
  enviar: { alignItems: "center" },
});
