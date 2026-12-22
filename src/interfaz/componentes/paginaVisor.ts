import type { Figura } from "../../dominio/infografia";
import { COLOR } from "../../marca/tema";

const AMPLIACION_MAXIMA = 12;
const AMPLIACION_DOBLE_TOQUE = 3;

/**
 * Gestos del visor: un dedo mueve la imagen en cualquier dirección, dos la amplían desde donde se pellizca y dos toques
 * seguidos la acercan o la devuelven a su sitio.
 */
const GESTOS = `
const img = document.querySelector("img");
const dedos = new Map();
let s = 1, x = 0, y = 0, ancho = 1, alto = 1, previo = null, velocidad = null, inercia = 0;
let toque = null, movido = false;

const entre = (v, a, b) => Math.min(Math.max(v, a), b);
// Lo que cabe en la pantalla se centra; lo que no, no se puede separar de sus bordes
const ajustar = (p, lado, pantalla) =>
  lado * s <= pantalla ? (pantalla - lado * s) / 2 : entre(p, pantalla - lado * s, 0);
function pintar() {
  x = ajustar(x, ancho, innerWidth);
  y = ajustar(y, alto, innerHeight);
  img.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")";
}
function medir() {
  const { naturalWidth: w, naturalHeight: h } = img;
  if (!w || !h) return;
  const k = Math.min(innerWidth / w, innerHeight / h);
  ancho = w * k;
  alto = h * k;
  img.style.width = ancho + "px";
  img.style.height = alto + "px";
  pintar();
}
function ampliar(nueva, cx, cy) {
  nueva = entre(nueva, 1, ${AMPLIACION_MAXIMA});
  const k = nueva / s;
  x = cx - (cx - x) * k;
  y = cy - (cy - y) * k;
  s = nueva;
  pintar();
}
// Mientras se mueve se reutiliza el dibujo, que es fluido; al parar se vuelve a dibujar nítido a ese tamaño
function mover(si) { img.style.willChange = si ? "transform" : "auto"; }
function parar() { cancelAnimationFrame(inercia); inercia = 0; }

function centro() {
  const [a, b = a] = [...dedos.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), t: performance.now() };
}
addEventListener("pointerdown", (e) => {
  parar();
  mover(true);
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (dedos.size === 1) movido = false;
  else movido = true;
  previo = centro();
  velocidad = null;
});
addEventListener("pointermove", (e) => {
  const dedo = dedos.get(e.pointerId);
  if (!dedo) return;
  dedo.x = e.clientX;
  dedo.y = e.clientY;
  const c = centro();
  const dx = c.x - previo.x, dy = c.y - previo.y;
  if (!movido && Math.hypot(dx, dy) < 6) return;
  movido = true;
  x += dx;
  y += dy;
  if (dedos.size > 1 && previo.d > 0) ampliar((s * c.d) / previo.d, c.x, c.y);
  else pintar();
  const dt = Math.max(c.t - previo.t, 1);
  const v = velocidad || { x: 0, y: 0 };
  velocidad = { x: v.x * 0.6 + (dx / dt) * 0.4, y: v.y * 0.6 + (dy / dt) * 0.4, t: c.t };
  previo = c;
});
function deslizar() {
  let antes = performance.now();
  const paso = (ahora) => {
    const dt = Math.min(ahora - antes, 40);
    antes = ahora;
    x += velocidad.x * dt;
    y += velocidad.y * dt;
    pintar();
    const freno = Math.pow(0.996, dt);
    velocidad.x *= freno;
    velocidad.y *= freno;
    if (Math.hypot(velocidad.x, velocidad.y) > 0.02) inercia = requestAnimationFrame(paso);
    else mover(false);
  };
  inercia = requestAnimationFrame(paso);
}
function soltar(e) {
  if (!dedos.delete(e.pointerId)) return;
  if (dedos.size) {
    previo = centro();
    velocidad = null;
    return;
  }
  const ahora = performance.now();
  if (movido) {
    toque = null;
    if (velocidad && ahora - velocidad.t < 60) return deslizar();
  } else if (toque && ahora - toque.t < 300 && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) < 40) {
    toque = null;
    ampliar(s > 1.05 ? 1 : ${AMPLIACION_DOBLE_TOQUE}, e.clientX, e.clientY);
  } else toque = { x: e.clientX, y: e.clientY, t: ahora };
  mover(false);
}
addEventListener("pointerup", soltar);
addEventListener("pointercancel", soltar);
addEventListener("resize", medir);
img.addEventListener("load", medir);
if (img.complete) medir();

// Primero la imagen, que ya está lista; cuando llega el dibujo vectorial, la sustituye sin moverla
const { vector } = img.dataset;
if (vector) {
  const nitida = new Image();
  nitida.onload = () => { img.src = vector; };
  nitida.src = vector;
}
`;

const escapar = (texto: string) =>
  texto
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

/** Página que enseña una figura a pantalla completa. Es web para poder ampliar los SVG sin que pierdan nitidez. */
export function paginaVisor({ imagen, vector, descripcion }: Figura): string {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
html,body{margin:0;height:100%;overflow:hidden;background:${COLOR.crema};touch-action:none;user-select:none;-webkit-user-select:none}
img{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none}
</style></head>
<body><img src="${escapar(imagen)}" alt="${escapar(descripcion)}"${vector ? ` data-vector="${escapar(vector)}"` : ""}>
<script>${GESTOS}</script></body></html>`;
}
