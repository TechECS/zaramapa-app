# Contenido que la app recibe de la web

La app lee un solo archivo, `contenido.json`, de la web de su entorno. Lo genera la web al publicar, solo con lo ya publicado: así una infografía nueva o una capa de Explorar aparecen sin actualizar la app. Si cambia este formato, hay que cambiar también `src/datos/contenidoWeb.ts`.

```json
{
  "infografias": [
    {
      "titulo": "Título",
      "resumen": "Una o dos frases.",
      "fecha": "2030-01-01",
      "tema": "Movilidad",
      "firma": "Por Nombre Apellido",
      "url": "/infografias/2030-01-ejemplo/",
      "imagen": "/assets/og/2030-01-ejemplo.png",
      "figura": {
        "imagen": "/assets/infografias/2030-01-ejemplo.webp",
        "vector": "/assets/infografias/ejemplo.svg",
        "ancho": 1728,
        "alto": 2448,
        "alt": "Descripción para quien no la ve.",
        "pie": "Fuente de los datos."
      },
      "cuerpo": "Texto en **Markdown**.",
      "mapa": "capas=bizi,aparcabicis&vista=41.6488,-0.8891,13",
      "videos": [{ "id": "abcdefghijk", "titulo": "Título del vídeo" }],
      "tiktok": "https://www.tiktok.com/…"
    }
  ],
  "capas": [
    {
      "clave": "ejemplo",
      "nombre": "Ejemplo",
      "icono": "map",
      "grupo": "Movilidad",
      "descripcion": "Qué muestra.",
      "fuente": "Organismo",
      "licencia": "CC BY 4.0",
      "actualizacion": "Datos de 2030",
      "leyenda": [{ "color": "#E05A36", "texto": "Alta" }],
      "datos": "/data/app/ejemplo.geojson"
    }
  ]
}
```

- Las direcciones pueden ser rutas de la web. Las que apunten a otra web se descartan, salvo los enlaces del texto y `tiktok`.
- Obligatorios en una infografía: `titulo`, `fecha`, `url` e `imagen`. Sin `cuerpo`, la app la abre en el navegador, como hasta ahora.
- `figura.imagen` va en PNG o WebP, a unos 1.700 px de ancho: los SVG de la web pesan demasiado para dibujarlos dentro del post. `figura.vector`, opcional, es ese SVG: se usa al ampliar, para leer los detalles sin que pierdan nitidez.
- `cuerpo` es el Markdown del post: `##`, `###`, listas con `-`, `>`, negrita, cursiva, enlaces e imágenes en una línea propia, `![descripción](ruta "pie")`. La lista del apartado `## Fuentes` sale en letra pequeña. El HTML no se muestra.
- `mapa` es el mismo texto que usa el enlace de la web. Las capas del día a día se piden con la clave de la web. Una que la app no conozca se ignora.
- `videos`, opcional, son los vídeos de YouTube ya publicados, en orden. Se van añadiendo a lo largo del mes y salen al volver a abrir el post. `id` es el identificador de YouTube, de 11 caracteres; sin él o sin `titulo`, el vídeo se descarta.
- `capas` va en orden: la primera se dibuja encima.

## Datos de una capa

Un GeoJSON (WGS84) en el que cada elemento ya lleva su aspecto y su ficha. La app no necesita saber nada de cada capa:

| Propiedad   | Qué es                                                                       |
| ----------- | ---------------------------------------------------------------------------- |
| `titulo`    | Título de la ficha. Obligatorio                                              |
| `subtitulo` | Segunda línea de la ficha                                                    |
| `filas`     | Datos de la ficha: `[["Superficie", "3,2 ha"]]`, con los números ya escritos |
| `color`     | Relleno o, en una línea, su color. Obligatorio                               |
| `borde`     | Color del borde                                                              |
| `opacidad`  | Del relleno, de 0 a 1                                                        |
| `grosor`    | Del borde o de la línea, en px                                               |
| `radio`     | De un punto, en px                                                           |
| `icono`     | Glifo de la marca que se dibuja dentro de un punto y en su ficha             |
| `trazo`     | Línea discontinua: `[raya, hueco]`, en px                                    |
| `enlace`    | Botón de la ficha: `{ "texto": "…", "url": "https://…" }`                    |

Los elementos se dibujan en el orden del archivo. Los colores son los de la guía de marca.
