import type { Video } from "../../dominio/infografia";
import { COLOR } from "../../marca/tema";
import { escapar } from "./html";

/** Reproductor con privacidad mejorada, el mismo que usa la web. */
const REPRODUCTOR = "https://www.youtube-nocookie.com/embed/";

/** Página que reproduce un Short, tan grande como quepa en vertical. */
export function paginaVideo({ id, titulo }: Video): string {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
html,body{margin:0;height:100%;overflow:hidden;background:${COLOR.marino}}
body{display:grid;place-items:center}
iframe{display:block;border:0;width:min(100vw,calc(100vh * 9 / 16));height:min(100vh,calc(100vw * 16 / 9))}
</style></head>
<body><iframe src="${REPRODUCTOR}${id}?autoplay=1&amp;playsinline=1&amp;rel=0" title="${escapar(titulo)}"
allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen
referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;
}

/** Dentro solo se carga el reproductor. Sus enlaces a YouTube se abren fuera, y lo demás se descarta. */
export function destinoEnVideo(url: string, web: string): "dentro" | "fuera" | "nada" {
  if (url === `${web}/` || url.startsWith("about:") || url.startsWith(REPRODUCTOR)) return "dentro";
  return /^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//.test(url) ? "fuera" : "nada";
}
