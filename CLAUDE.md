# Reglas de la app de ZaraMapa

Para Claude y para cualquier persona que trabaje en el repositorio. Resumen: el detalle está en `docs/normas.md`, la arquitectura en el README y la distribución en `docs/distribucion.md`.

- Expo cambia mucho entre versiones: consulta la documentación de la que se usa (https://docs.expo.dev/versions/v58.0.0/) y añade dependencias con `npx expo install`.
- Solo Android, y solo por GitHub. Google Play llegará más adelante; en iPhone se usa la web. La App Store no está prevista, pero no cierres esa puerta. No añadas compilación de iOS ni publicación en tiendas sin que se pida.
- Desde el proyecto de la app solo se edita este repositorio. Los demás de ZaraMapa se pueden leer, preguntando antes; sus cambios se hacen en el proyecto de Claude «Code:ZaraMapa».
- Ramas desde `develop`, Conventional Commits en español y PR con squash. `main` es producción y solo avanza si la persona responsable lo pide.
- Commits concisos que expliquen el qué y el porqué, solo con el nombre y el correo de la persona responsable configurados en Git: sin `Co-authored-by` ni otra referencia a la IA, tampoco en el mensaje del squash. Su uso se puede mencionar en la descripción del PR o en el README.
- Nada de `amend`, `rebase` ni `push --force` sin que lo confirme antes la persona responsable.
- `dominio` no depende de nada; `aplicacion`, solo de `dominio`; `interfaz` no importa `datos`. Las implementaciones se eligen en `src/composicion.ts`.
- Una capa nueva es un archivo en `src/datos/capas/` más su registro, con su test en `tests/`.
- Las copias de la web y de la marca (`sincronizado.lock.json` y `marca.lock.json`) no se editan aquí.
- Solo los colores de `src/marca/tema.ts` y los iconos de la marca; nunca emojis. Única excepción: el panel de llegadas. Un estado nunca se indica solo con el color, y lo que se toca mide al menos 44 px.
- El repositorio y la app son públicos: nada de claves, datos personales, contenido de ZaraMapa sin publicar ni detalles técnicos o de seguridad de los entornos.
- En `develop` se puede fusionar avisando y comprobando después el APK de pruebas.
- Toca solo los archivos necesarios, lee solo lo relevante y pregunta en una frase cuando falte un dato.
- Responde en español a quien escriba en español, con explicaciones sencillas y capturas en tamaño móvil.
- Antes de terminar: `npm run comprobar` sin errores.
