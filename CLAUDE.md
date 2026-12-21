# Reglas de la app de ZaraMapa

Para Claude y para cualquier persona que trabaje en el repositorio. Arquitectura y flujo: README.

- Expo cambia mucho entre versiones: consulta la documentación de la que se usa (https://docs.expo.dev/versions/v58.0.0/) y añade dependencias con `npx expo install`.
- Ramas desde `develop`, Conventional Commits en español y PR con squash. `main` es producción y solo avanza si la persona responsable lo pide.
- `dominio` no depende de nada; `aplicacion`, solo de `dominio`; `interfaz` no importa `datos`. Las implementaciones se eligen en `src/composicion.ts`.
- Una capa nueva es un archivo en `src/datos/capas/` más su registro, con su test en `tests/`.
- Las copias de la web y de la marca (`sincronizado.lock.json`) no se editan aquí.
- Solo los colores de `src/marca/tema.ts` y los iconos de la marca; nunca emojis. Única excepción: el panel de llegadas. Un estado nunca se indica solo con el color, y lo que se toca mide al menos 44 px.
- El repositorio es público: nada de claves, datos personales ni contenido de ZaraMapa sin publicar.
- Antes de terminar: `npm run comprobar` sin errores.
