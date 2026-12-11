// Monopoly "Nuestro 2026" — interfaz: inicio, sala de espera, tablero, dados, panel y ventanas.
import { C, COL, GRUPO, ESQ, PRECIO, IMG } from "./datos.js";
import * as R from "./reglas.js";
import { red, online } from "./red.js";

const $ = (s) => document.querySelector(s);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dinero = (x) => "$" + Math.round(x).toLocaleString("es-ES");
const leer = (st, k) => { try { return JSON.parse(st.getItem(k)); } catch (e) { return null; } };
const guardar = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch (e) {} };
const borrar = (st, k) => { try { st.removeItem(k); } catch (e) {} };
const azar6 = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % 6); };

/* ---------- sonido ---------- */
let ac, conSonido = leer(localStorage, "monopoly-sonido") !== false;
const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
function tono(f, d = .08, v = .03, tipo = "sine", t0 = 0, f2) {
  if (!conSonido) return;
  try { const a = ctx(), o = a.createOscillator(), g = a.createGain(); o.type = tipo; const t = a.currentTime + t0; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05); } catch (e) {}
}
const clic = () => { tono(1400 + Math.random() * 200, .04, .025, "triangle"); tono(180, .06, .03, "sine"); };
const ding = () => [784, 988, 1319].forEach((f, i) => tono(f, .5, .025, "sine", i * .09));
const caja = () => [1568, 2093, 2637].forEach((f, i) => tono(f, .18, .02, "square", i * .06));
const volteo = () => tono(260, .3, .03, "sine", 0, 900);
const mal = () => tono(220, .35, .03, "sawtooth", 0, 140);
function ruidoDados() { for (let k = 0; k < 11; k++) tono(180 + Math.random() * 380, .05, .035, "triangle", k * .085 + Math.random() * .03); tono(140, .12, .04, "sine", 1.0); }

/* ---------- miniaturas y fichas (recortadas de las hojas sobre fondo azul) ---------- */
async function cargar(url) { const im = new Image(); im.crossOrigin = "anonymous"; im.src = url; await im.decode(); return im; }
function quitarAzul(x, w, h) {
  const d = x.getImageData(0, 0, w, h), px = d.data;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2], m = Math.max(r, g), az = b - m;
    if (b > 100 && az > 60) px[i + 3] = 0;
    else if (b > 70 && az > 25) { px[i + 3] = Math.max(0, 255 - (az - 25) * 7); px[i + 2] = m + 8; }
    else if (az > 8) px[i + 2] = m + 6;
  }
  x.putImageData(d, 0, 0); return d;
}
// xs: bordes de columna opcionales en fracciones del ancho (p. ej. [0, .44, 1]) cuando las piezas no están centradas en su mitad
async function cortar(url, cols, filas, y0 = 0, y1 = 1, xs = null) {
  const im = await cargar(url); const W = 1500, H = Math.round(im.naturalHeight * W / im.naturalWidth);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(im, 0, 0, W, H); const px = quitarAzul(x, W, H).data;
  const out = [], cw = W / cols, zy0 = H * y0, ch = H * (y1 - y0) / filas;
  for (let f = 0; f < filas; f++) for (let k = 0; k < cols; k++) {
    const X0 = Math.round(xs ? xs[k] * W : k * cw), Y0 = Math.round(zy0 + f * ch), X1 = Math.round(xs ? xs[k + 1] * W : X0 + cw), Y1 = Math.round(Y0 + ch);
    let a = X1, b = Y1, A = X0, Bb = Y0;
    for (let y = Y0; y < Y1; y += 2) for (let xx = X0; xx < X1; xx += 2) if (px[(y * W + xx) * 4 + 3] > 90) { if (xx < a) a = xx; if (xx > A) A = xx; if (y < b) b = y; if (y > Bb) Bb = y; }
    if (A <= a) { out.push(""); continue; }
    a = Math.max(0, a - 6); b = Math.max(0, b - 6); A = Math.min(W, A + 6); Bb = Math.min(H, Bb + 6);
    const lado = Math.max(A - a, Bb - b), e = document.createElement("canvas"); e.width = e.height = lado;
    e.getContext("2d").drawImage(c, a, b, A - a, Bb - b, (lado - (A - a)) / 2, (lado - (Bb - b)) / 2, A - a, Bb - b);
    out.push(e.toDataURL("image/webp", .9));
  }
  return out;
}
const HOJAS = {}, PIEZAS = {}; let FICHAS = {};
const mini = (i) => { const c = C[i]; return c && c.s && HOJAS[c.s[0]] ? HOJAS[c.s[0]][c.s[1]] || "" : ""; };
const fichasListas = Promise.all([
  cortar(IMG.fichas, 3, 1, 0, .37).then((f) => { FICHAS.perro = f[0]; FICHAS.coche = f[1]; FICHAS.sombrero = f[2]; }),
  IMG.princesa ? cortar(IMG.princesa, 1, 1).then((f) => { FICHAS.princesa = f[0]; }) : null,
].map((p) => Promise.resolve(p).catch((e) => console.warn("fichas", e))));
const imagenesListas = (async () => {
  try {
    const [a, b, c] = await Promise.all([cortar(IMG.hojaA, 3, 3), cortar(IMG.hojaB, 3, 3), cortar(IMG.hojaC, 3, 3)]);
    HOJAS.A = a; HOJAS.B = b; HOJAS.C = c;
  } catch (e) { console.warn("miniaturas", e); }
  try { HOJAS.D = await cortar(IMG.hojaD, 3, 1); } catch (e) {}
  try { HOJAS.E = await cortar(IMG.hojaE, 3, 1); } catch (e) {}
  if (!HOJAS.D && HOJAS.A) HOJAS.D = [HOJAS.A[5]];
  if (IMG.piezas) try { const [c, h] = await cortar(IMG.piezas, 2, 1, 0, 1, [0, .44, 1]); PIEZAS.casa = c; PIEZAS.hotel = h; } catch (e) { console.warn("piezas", e); }
})();
const piezaHTML = (tipo, cls = "") => (PIEZAS[tipo] ? `<img class="${tipo} ${cls}" src="${PIEZAS[tipo]}" alt="">` : `<span class="pieza ${tipo} ${cls}">${tipo === "hotel" ? "🏨" : "🏠"}</span>`);
const fichaHTML = (f) => (FICHAS[f] ? `<img src="${FICHAS[f]}" alt="">` : `<span class="emoF">${f === "princesa" ? "👑" : "🎲"}</span>`);

/* ---------- identidad y estado ---------- */
// online: el navegador recuerda quién eres; en modo prueba cada pestaña es un jugador distinto
// para probar online con dos pestañas del mismo navegador: añade &yo=2 a la URL de la segunda
const almacen = online ? localStorage : sessionStorage;
const perfil = (new URLSearchParams(location.search).get("yo") || "").replace(/[^a-z0-9]/gi, "").slice(0, 8);
const CLAVE_YO = "monopoly-yo" + (perfil ? "-" + perfil : ""), CLAVE_SALA = "monopoly-sala" + (perfil ? "-" + perfil : "");
const yo = leer(almacen, CLAVE_YO) || {};
if (!yo.id) yo.id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
if (!yo.nombre) yo.nombre = (online && leer(localStorage, "monopoly-nombre")) || "";
if (!R.FICHAS.includes(yo.ficha)) yo.ficha = "perro";
const recordarYo = () => { guardar(almacen, CLAVE_YO, yo); guardar(localStorage, "monopoly-nombre", yo.nombre); };

let code = null, S = null, version = 0, yoK = -1, vistos = 0, cola = Promise.resolve(), dejarDeEscuchar = null;
let tableroListo = false, ocupado = false, animando = false;
let posVis = [], gateVis = [], dineroVis = [];

function mostrar(id) { ["inicio", "espera", "juego"].forEach((x) => $("#" + x).classList.toggle("oculto", x !== id)); if (id === "juego") medir(); }
function avisoGlobal(t, ms = 2600) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(avisoGlobal.t); avisoGlobal.t = setTimeout(() => a.classList.remove("ver"), ms); }

/* =================================================================== */
/*  INICIO                                                              */
/* =================================================================== */
function pintarFichasInicio() {
  const box = $("#fichasIn");
  box.innerHTML = R.FICHAS.map((f) => `<button data-f="${f}" class="${f === yo.ficha ? "si" : ""}">${fichaHTML(f)}<small>${R.NOMBRE_FICHA[f].replace(/^(El|La) /, "")}</small></button>`).join("");
  box.querySelectorAll("button:not(:disabled)").forEach((b) => (b.onclick = () => { yo.ficha = b.dataset.f; clic(); pintarFichasInicio(); }));
}
function pedirNombre() {
  const n = $("#nombreIn").value.trim().replace(/\s+/g, " ").slice(0, 16);
  if (!n) { $("#errInicio").textContent = "Escribe tu nombre primero."; $("#nombreIn").focus(); mal(); return null; }
  yo.nombre = n; recordarYo(); return n;
}
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const nuevoCodigo = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), (x) => LETRAS[x % LETRAS.length]).join("");

$("#btnCrear").onclick = async () => {
  $("#errInicio").textContent = ""; if (!pedirNombre()) return;
  const b = $("#btnCrear"); b.disabled = true;
  try {
    for (let k = 0; k < 5; k++) {
      const c = nuevoCodigo(), s = R.salaNueva(c, yo);
      if (await red.crear(c, s)) return entrar(c, s, 1);
    }
    throw new Error("sin código");
  } catch (e) { console.error(e); $("#errInicio").textContent = "No se pudo crear la partida. Revisa la conexión."; }
  finally { b.disabled = false; }
};
$("#btnUnirse").onclick = async () => {
  $("#errInicio").textContent = "";
  const c = $("#codigoIn").value.trim().toUpperCase();
  if (!/^[A-Z]{6}$/.test(c)) { $("#errInicio").textContent = "El código tiene 6 letras."; mal(); return; }
  if (!pedirNombre()) return;
  const b = $("#btnUnirse"); b.disabled = true;
  try {
    for (let k = 0; k < 5; k++) {
      const r = await red.cargar(c);
      if (!r) { $("#errInicio").textContent = "No hay ninguna partida con ese código."; mal(); return; }
      if (r.state.j.some((p) => p.id === yo.id)) return entrar(c, r.state, r.version);
      const s = structuredClone(r.state), err = R.unirse(s, yo);
      if (err) { $("#errInicio").textContent = err; mal(); if (r.state.fase === "sala") pintarFichasInicio(); return; }
      const v = await red.guardar(c, r.version, s);
      if (v) return entrar(c, s, v);
    }
    $("#errInicio").textContent = "La sala está muy concurrida, inténtalo otra vez.";
  } catch (e) { console.error(e); $("#errInicio").textContent = "No se pudo entrar. Revisa la conexión."; }
  finally { b.disabled = false; }
};
$("#codigoIn").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#btnUnirse").click(); });
$("#nombreIn").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#btnCrear").click(); });

function entrar(c, s, v) {
  code = c; S = null; version = 0; vistos = 0;
  guardar(almacen, CLAVE_SALA, c);
  history.replaceState(null, "", location.pathname + "?sala=" + c + (perfil ? "&yo=" + perfil : "") + (online ? "" : location.search.includes("prueba=1") ? "&prueba=1" : ""));
  if (dejarDeEscuchar) dejarDeEscuchar();
  dejarDeEscuchar = red.escuchar(c, (st, ver) => aplicar(st, ver));
  aplicar(s, v, true);
}
function salir() {
  if (dejarDeEscuchar) dejarDeEscuchar(); dejarDeEscuchar = null;
  code = null; S = null; version = 0; tableroListo = false; $("#tablero").innerHTML = "";
  borrar(almacen, CLAVE_SALA); history.replaceState(null, "", location.pathname + (perfil ? "?yo=" + perfil : ""));
  cerrarModal(); $("#nombreIn").value = yo.nombre; pintarFichasInicio(); mostrar("inicio");
}
// por si el tiempo real se pierde algo: comprobación periódica
setInterval(async () => { if (!code || ocupado) return; try { const r = await red.cargar(code); if (r && r.version > version) aplicar(r.state, r.version); } catch (e) {} }, online ? 5000 : 2500);

/* =================================================================== */
/*  SALA DE ESPERA                                                      */
/* =================================================================== */
function pintarEspera(s) {
  mostrar("espera"); $("#cargando").classList.add("fuera");
  $("#codigoSala").textContent = s.code;
  const host = s.j.find((p) => p.id === s.host) || s.j[0];
  const filas = s.j.map((p) => `<li><span class="pt" style="background:${p.color}"></span>${fichaHTML(p.ficha)}<span>${esc(p.nombre)}${p.id === yo.id ? " (tú)" : ""}</span>${p.id === s.host ? "<em>anfitrión</em>" : ""}</li>`);
  for (let k = s.j.length; k < R.MAX_J; k++) filas.push(`<li class="vacio">Esperando jugador…</li>`);
  $("#listaEspera").innerHTML = filas.join("");
  const soyHost = s.host === yo.id;
  $("#btnEmpezar").classList.toggle("oculto", !soyHost);
  $("#btnEmpezar").disabled = s.j.length < 2;
  $("#notaEspera").innerHTML = (soyHost
    ? (s.j.length < 2 ? "Comparte el código. Cuando llegue al menos otro jugador, pulsa <b>¡Empezar!</b>" : "¡Listos! Pulsa <b>¡Empezar!</b> cuando estéis todos.")
    : `Esperando a que <b>${esc(host.nombre)}</b> empiece la partida…`)
    + (online ? "" : "<br><br><b>Modo prueba</b> (sin Supabase): abre el enlace de invitación en otra pestaña de este navegador para el segundo jugador.");
}
$("#btnEmpezar").onclick = () => actuar((s) => R.empezar(s));
$("#btnCopiar").onclick = async () => {
  const link = location.origin + location.pathname + "?sala=" + code;
  try { await navigator.clipboard.writeText(link); avisoGlobal("Enlace copiado ✓"); } catch (e) { avisoGlobal(link, 6000); }
};
$("#btnSalirSala").onclick = async () => {
  if (S && S.fase === "sala") await actuar((s) => { s.j = s.j.filter((p) => p.id !== yo.id); s.j.forEach((p, k) => (p.color = R.COLORES_J[k])); if (s.host === yo.id && s.j[0]) s.host = s.j[0].id; });
  salir();
};

/* =================================================================== */
/*  SINCRONIZACIÓN                                                      */
/* =================================================================== */
function aplicar(s, v, primera = false) {
  if (v <= version) return;
  const previo = S; S = s; version = v; yoK = s.j.findIndex((p) => p.id === yo.id);
  if (primera) vistos = s.n;   // al entrar o recargar no se repiten jugadas antiguas
  cola = cola.then(() => procesar(previo, s)).catch((e) => console.error(e));
}
async function actuar(fn) {
  if (ocupado || !S || !code) return;
  ocupado = true;
  try {
    const s = structuredClone(S); fn(s);
    if (JSON.stringify(s) === JSON.stringify(S)) return;
    const v = await red.guardar(code, version, s);
    if (v == null) { avisoGlobal("Otro jugador se adelantó. Actualizando…"); const r = await red.cargar(code); if (r) aplicar(r.state, r.version); }
    else aplicar(s, v);
  } catch (e) { console.error(e); avisoGlobal("No se pudo guardar la jugada. Revisa la conexión.", 4000); }
  finally { ocupado = false; }
}

async function procesar(previo, s) {
  if (s.fase === "sala") { pintarEspera(s); vistos = s.n; return; }
  if (!tableroListo) {
    $("#cargando").classList.remove("fuera");
    await Promise.all([fichasListas, imagenesListas]);
    construirTablero(); crearFichas(s); tableroListo = true;
    posVis = s.j.map((p) => p.pos); gateVis = s.j.map((p) => p.enGate); dineroVis = s.j.map((p) => p.dinero);
    $("#cargando").classList.add("fuera");
    mostrar("juego"); colocarTodas();
  }
  mostrar("juego");
  const nuevos = s.ev.filter((e) => e.n > vistos);
  if (nuevos.length) {
    animando = true; pintarCentro(s); pintarJugadores(s);
    for (const e of nuevos) { await verEvento(e, s); vistos = e.n; }
    animando = false;
  }
  pintarTodo(s);
}

/* =================================================================== */
/*  TABLERO                                                             */
/* =================================================================== */
const LADO = 12.2, ES = 1.6;
let U = 60;
function celda(i) {
  if (i === 0) return [11, 11]; if (i < 10) return [11, 11 - i]; if (i === 10) return [11, 1];
  if (i < 20) return [21 - i, 1]; if (i === 20) return [1, 1]; if (i < 30) return [1, i - 19]; if (i === 30) return [1, 11]; return [i - 29, 11];
}
const lado = (i) => (i <= 10 ? "abj" : i < 20 ? "izq" : i <= 30 ? "arr" : "der");
const colorDe = (i) => COL[C[i].g] || "#cdbf9f";
function construirTablero() {
  const tab = $("#tablero"); tab.innerHTML = "";
  C.forEach((c, i) => {
    const [r, k] = celda(i), d = document.createElement("div");
    d.className = "sp " + lado(i) + (ESQ.includes(i) ? " esq" : ""); d.dataset.i = i;
    d.style.gridRow = r; d.style.gridColumn = k;
    let h = "";
    if (i === 10) h = `<div class="gate"><div class="emo">✈️🔒</div><div class="nom">EN EL GATE</div><div class="reglas">dobles · $50 · 3 turnos</div></div><div class="visita">DE VISITA</div>`;
    else if (ESQ.includes(i)) h = `<div class="nom">${c.n}</div><div class="emo">${c.emo}</div>${i === 0 ? '<div class="precio">Cobra $200 al pasar<br>$400 si caes aquí</div>' : ""}`;
    else if (COL[c.g]) h = `<div class="color" style="background:${COL[c.g]}"><div class="casas"></div></div><div class="nom">${c.n}</div><div class="mini" style="background-image:url('${mini(i)}')"></div><div class="precio">$${c.p}</div>`;
    else if (c.g) h = `<div class="sinColor"></div><div class="nom">${c.g === "avion" ? "✈ " : c.g === "tren" ? "🚆 " : ""}${c.n}</div>${c.g === "servicio" ? `<div class="emo">${c.emo}</div>` : `<div class="mini" style="background-image:url('${mini(i)}')"></div>`}<div class="precio">$${c.p}</div>`;
    else h = `<div class="sinColor"></div><div class="nom">${c.n}</div><div class="emo">${c.emo}</div>${c.paga ? `<div class="precio">Paga $${c.paga}</div>` : '<div class="precio">&nbsp;</div>'}`;
    d.innerHTML = `<div class="in">${h}</div>`;
    d.onclick = () => { if (R.esComprable(i)) abrirTitulo(i, "info"); else pista(d, c.n); };
    d.onmouseenter = () => pista(d, c.n + (S && S.dueno[i] != null ? " · de " + S.j[S.dueno[i]].nombre : ""));
    d.onmouseleave = () => $("#pista").classList.remove("ver");
    tab.appendChild(d);
  });
  const ce = document.createElement("div"); ce.id = "centro";
  ce.innerHTML = `<div class="mazo m1">❓<br>SORPRESA</div><div class="mazo m2">💌<br>COFRE DE<br>RECUERDOS</div>
    <div class="banda"><b>NUESTRO 2026</b><i>Amanda &amp; Francis</i></div>
    <div id="turnoInd"></div>
    <div id="dados">${cubo(0)}${cubo(1)}</div>
    <div id="total"></div>
    <div id="deuda" class="oculto"></div>
    <div id="acciones"></div>`;
  tab.appendChild(ce);
  const d = (S && S.dados) || [5, 2]; ponerDados(d, false);
}
function pista(el, txt) { const p = $("#pista"), r = el.getBoundingClientRect(); p.textContent = txt; p.style.left = r.left + r.width / 2 + "px"; p.style.top = r.top + "px"; p.classList.add("ver"); clearTimeout(pista.t); pista.t = setTimeout(() => p.classList.remove("ver"), 1800); }

function medir() {
  const z = $("#zona").getBoundingClientRect(), estrecho = innerWidth <= 900;
  const w = estrecho ? innerWidth : z.width, h = estrecho ? innerWidth : z.height;
  U = Math.max(22, Math.min(w * .95, h * .95) / LADO);
  document.documentElement.style.setProperty("--u", U + "px");
  if (tableroListo) colocarTodas();
}
addEventListener("resize", medir);

/* ---------- fichas sobre el tablero ---------- */
function crearFichas(s) {
  document.querySelectorAll(".tok").forEach((t) => t.remove());
  s.j.forEach((p, k) => {
    const t = document.createElement("div"); t.className = "tok"; t.dataset.k = k; t.style.setProperty("--c", p.color);
    t.innerHTML = `<div class="sombra"></div><div class="aro"></div><div class="pie">${fichaHTML(p.ficha)}</div>`;
    $("#tablero").appendChild(t);
  });
}
function punto(i, k, enGate) {
  const n = S ? S.j.length : 1, off = (k - (n - 1) / 2) * .3;
  const [r, c] = celda(i), p = (m) => (m === 1 ? ES / 2 : m === 11 ? LADO - ES / 2 : ES + (m - 2) + .5);
  const x = p(c), y = p(r);
  if (i === 10) return enGate ? [1.02 + off * .7, 11.42] : [.85 + off, 12.12];
  if (ESQ.includes(i)) return [x + off, y + .55];
  if (r === 11) return [x + off * .8, LADO - ES - .14];   // por fuera de la casilla, hacia el centro, para no tapar los dibujos
  if (r === 1) return [x + off * .8, ES + 1.08];
  if (c === 1) return [ES + .66 + off, y + .42];
  return [LADO - ES - .66 + off, y + .42];
}
function colocar(k, salto = false, lento = false) {
  const t = document.querySelector(`.tok[data-k="${k}"]`); if (!t || !S) return;
  const [x, y] = punto(posVis[k], k, gateVis[k]);
  t.classList.toggle("lento", lento);
  t.style.left = x * U + "px"; t.style.top = y * U + "px";
  t.style.display = S.j[k] && S.j[k].quiebra ? "none" : "";
  if (salto) { t.classList.remove("salto"); void t.offsetWidth; t.classList.add("salto"); }
}
const colocarTodas = () => { if (S) S.j.forEach((p, k) => colocar(k)); };
function brillo(i) { const d = document.querySelector(`.sp[data-i="${i}"]`); if (!d) return; d.classList.add("activa"); setTimeout(() => d.classList.remove("activa"), 1600); }
function pintarDuenos(s) {
  document.querySelectorAll(".sp").forEach((d) => {
    const i = +d.dataset.i, k = s.dueno[i], m = d.querySelector(".marca");
    d.classList.toggle("hipo", !!s.hip[i]);
    if (k == null) { if (m) m.remove(); return; }
    if (m && m.dataset.k == k) return;
    if (m) m.remove();
    const e = document.createElement("div"); e.className = "marca"; e.dataset.k = k; e.style.setProperty("--c", s.j[k].color); e.innerHTML = fichaHTML(s.j[k].ficha);
    d.querySelector(".in").appendChild(e);
  });
}
// casas: 0–4 casas verdes en fila sobre la barra de color, 5 = un hotel rojo centrado
function pintarCasas(mapa, nuevas = {}) {
  document.querySelectorAll(".sp .color .casas").forEach((box) => {
    const i = +box.closest(".sp").dataset.i, n = mapa[i] || 0, antes = nuevas[i];
    if (box.dataset.n == n && antes == null) return;
    box.dataset.n = n;
    box.innerHTML = n === R.HOTEL ? piezaHTML("hotel", antes != null ? "cae" : "")
      : Array.from({ length: n }, (_, k) => piezaHTML("casa", antes != null && (antes === R.HOTEL || k >= antes) ? "cae" : "")).join("");
  });
}
let casasVis = {};

/* ---------- dados 3D ---------- */
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const cara = (v) => `<div class="cr c${v}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => (PIPS[v].includes(x) ? "<i></i>" : "<span></span>")).join("")}</div>`;
const cubo = (k) => `<div class="cubo" data-k="${k}">${[1, 2, 3, 4, 5, 6].map(cara).join("")}</div>`;
const GIRO = { 1: [0, 0], 2: [90, 0], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 6: [0, -180] };
const vueltas = [[0, 0], [0, 0]];
function ponerDados(d, rodar) {
  document.querySelectorAll(".cubo").forEach((c, k) => {
    if (rodar) { vueltas[k][0] += 2 + Math.floor(Math.random() * 2); vueltas[k][1] += 2 + Math.floor(Math.random() * 2); }
    const [gx, gy] = GIRO[d[k]];
    c.style.transition = rodar ? "" : "none";
    c.style.transform = `rotateX(${gx + 360 * vueltas[k][0]}deg) rotateY(${gy + 360 * vueltas[k][1]}deg)`;
  });
}
async function rodarDados(d) {
  $("#total").innerHTML = ""; ruidoDados(); ponerDados(d, true);
  await espera(1200);
  const dob = d[0] === d[1];
  $("#total").innerHTML = `Total: ${d[0] + d[1]}${dob ? ' <span class="dob">¡Dobles!</span>' : ""}`;
  if (dob) ding();
  await espera(dob ? 650 : 300);
}

/* ---------- billetes ---------- */
const BILLETES = [[500, "#8e0d22", "#fff4dc"], [100, "#e0bb6c"], [50, "#e992ad"], [20, "#a8d5b0"], [10, "#f6d1dc"], [5, "#a9d8f2"], [1, "#fbf3e4"]];
function desglose(x) { let r = Math.max(0, Math.round(x)); return BILLETES.map(([v]) => { const n = Math.floor(r / v); r -= n * v; return n; }); }
function billetesHTML(x) { const n = desglose(x); return BILLETES.map(([v, b, t], k) => `<div class="bil${n[k] ? "" : " cero"}" style="--b:${b};--t:${t || "#3b1a14"}">$${v}<b>${n[k]}</b></div>`).join(""); }
function zonaDe(k) { if (k == null) return $("#dados"); return document.querySelector(`.jug[data-k="${k}"] .billetes`) || $("#dados"); }
function volar(de, a, x) {
  const A = zonaDe(de).getBoundingClientRect(), B = zonaDe(a).getBoundingClientRect();
  const [v, b, t] = BILLETES.find(([v]) => v <= x) || BILLETES[6];
  const n = Math.min(6, 1 + Math.floor(Math.log10(Math.max(1, x)) * 1.6));
  caja();
  for (let k = 0; k < n; k++) {
    const e = document.createElement("div"); e.className = "vuela"; e.style.setProperty("--b", b); e.style.setProperty("--t", t || "#3b1a14"); e.textContent = "$" + v;
    document.body.appendChild(e);
    const x0 = A.left + A.width / 2 - 23 + (Math.random() - .5) * 30, y0 = A.top + A.height / 2 - 13, x1 = B.left + B.width / 2 - 23 + (Math.random() - .5) * 30, y1 = B.top + B.height / 2 - 13;
    const an = e.animate([{ transform: `translate(${x0}px,${y0}px) rotate(${(Math.random() - .5) * 40}deg) scale(.7)`, opacity: 0 },
      { opacity: 1, offset: .15 }, { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 60}px) rotate(${(Math.random() - .5) * 60}deg) scale(1.1)`, offset: .5 },
      { transform: `translate(${x1}px,${y1}px) rotate(0) scale(.8)`, opacity: .2 }], { duration: 850, delay: k * 90, easing: "cubic-bezier(.4,0,.3,1)", fill: "both" });
    an.onfinish = () => e.remove();
  }
}
function moverDinero(de, a, x) {
  if (de != null) dineroVis[de] -= x; if (a != null) dineroVis[a] += x;
  volar(de, a, x);
  setTimeout(() => S && pintarJugadores(S), 650);
}

/* ---------- avisos sobre el tablero ---------- */
function aviso(txt, color) {
  const box = $("#avisos"), e = document.createElement("div"); e.className = "av"; e.textContent = txt; if (color) e.style.setProperty("--c", color);
  box.appendChild(e); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => e.remove(), 3800);
}

/* =================================================================== */
/*  EVENTOS (lo que pasa en cada jugada)                                */
/* =================================================================== */
const resumenLado = (l) => [...l.props.map((i) => C[i].n), l.dinero ? dinero(l.dinero) : "", l.pases ? `${l.pases} pase${l.pases > 1 ? "s" : ""} del gate` : ""].filter(Boolean).join(", ") || "nada";
const casasTxt = (n) => (n === R.HOTEL ? "hotel" : n + (n > 1 ? " casas" : " casa"));
function porQue(i, d) {   // "3 casas en Altea", "grupo completo en Cine (alquiler doble)"…
  const nom = C[i].n;
  if (!d) return `alquiler de ${nom}`;
  if (d.tipo === "c") return d.nivel ? `${casasTxt(d.nivel)} en ${nom}` : d.completo ? `${nom} con el grupo completo (alquiler doble)` : `alquiler de ${nom}`;
  if (d.tipo === "t") return `${d.n} ${d.n > 1 ? "estaciones/aeropuertos" : "estación/aeropuerto"} (${nom})${d.doble ? " ×2 por la carta" : ""}`;
  return `${d.mult}× los dados (${d.suma}) en ${nom}`;
}
function textoEvento(e, s) {
  const n = (k) => (s.j[k] ? s.j[k].nombre : "?"), x = (v) => dinero(v);
  switch (e.tipo) {
    case "inicio": return `¡Empieza la partida! Sale ${n(e.j)}.`;
    case "dados": return `${n(e.j)} saca ${e.d[0]} + ${e.d[1]} = ${e.d[0] + e.d[1]}${e.d[0] === e.d[1] ? " (¡dobles!)" : ""}.`;
    case "salida": return e.doble ? `¡${n(e.j)} cae justo en la Salida y cobra el doble: ${x(e.x)}!` : `${n(e.j)} pasa por la Salida y cobra ${x(e.x)}.`;
    case "oferta": return `🤝 ${n(e.de)} propone un intercambio a ${n(e.a)}.`;
    case "ofertaCancelada": return `${n(e.de)} retira su oferta a ${n(e.a)}.`;
    case "rechazo": return e.motivo ? `La oferta de ${n(e.de)} ya no era válida: ${e.motivo}` : `${n(e.a)} rechaza el intercambio de ${n(e.de)}.`;
    case "trato": return `🤝 Trato hecho: ${n(e.de)} da ${resumenLado(e.dar)} y ${n(e.a)} da ${resumenLado(e.pedir)}.`;
    case "pago":
      if (e.motivo === "carta") return e.de != null && e.a != null ? `${n(e.de)} paga ${x(e.x)} a ${n(e.a)}.` : e.a != null ? `${n(e.a)} cobra ${x(e.x)}.` : `${n(e.de)} paga ${x(e.x)} al banco.`;
      if (e.motivo.startsWith("alquiler:")) return `${n(e.de)} paga ${x(e.x)} a ${n(e.a)}: ${porQue(+e.motivo.slice(9), e.det)}.`;
      if (e.motivo === "gate") return `${n(e.de)} paga ${x(e.x)} para salir del gate.`;
      if (e.motivo === "reparaciones") return `${n(e.de)} paga ${x(e.x)} de reparaciones.`;
      return `${n(e.de)} paga ${x(e.x)}: ${e.motivo}.`;
    case "deuda": return `${n(e.de)} debe ${x(e.x)} y no tiene efectivo: tiene que vender casas, hipotecar o declararse en bancarrota.`;
    case "compra": return `${n(e.j)} compra ${C[e.c].n} por ${x(e.x)}.`;
    case "noCompra": return `${n(e.j)} decide no comprar ${C[e.c].n}.`;
    case "carta": { const c = R.CARTAS[e.mazo][e.idx]; return `${n(e.j)} roba ${e.mazo === "sorpresa" ? "Sorpresa" : "Cofre"}: «${c.txt}» → ${c.ef}`; }
    case "reparaciones": return e.x ? `Reparaciones: ${n(e.j)} paga ${x(e.x)} (${e.casas} casa${e.casas === 1 ? "" : "s"}, ${e.hoteles} hotel${e.hoteles === 1 ? "" : "es"}).` : `Reparaciones: ${n(e.j)} no tiene casas ni hoteles, no paga nada.`;
    case "gate": return e.motivo === "aeropuerto" ? `¡Al aeropuerto! ${n(e.j)} se va directo al gate.` : e.motivo === "dobles" ? `¡Tres dobles seguidos! ${n(e.j)} se va al gate.` : `${n(e.j)} se va al gate.`;
    case "saleGate": return { dobles: `¡Dobles! ${n(e.j)} sale del gate.`, paga: `${n(e.j)} paga $50 y sale del gate.`, pase: `${n(e.j)} usa su pase prioritario y sale del gate.`, tercer: `Tercer turno en el gate: ${n(e.j)} tiene que pagar $50 y sale.` }[e.como];
    case "sigueGate": return `Sin dobles: ${n(e.j)} sigue en el gate (${e.intentos}/3).`;
    case "hipoteca": return `${n(e.j)} hipoteca ${C[e.c].n} y recibe ${x(e.x)}.`;
    case "deshipoteca": return `${n(e.j)} deshipoteca ${C[e.c].n} por ${x(e.x)}.`;
    case "obras": return `${n(e.j)} ${e.x >= 0 ? "construye" : "vende al banco"}: ${e.cambios.map(([i, , b]) => `${C[i].n} → ${b === R.HOTEL ? "hotel" : b ? b + (b > 1 ? " casas" : " casa") : "sin casas"}`).join(", ")} (${e.x >= 0 ? "−" : "+"}${x(Math.abs(e.x))}).`;
    case "hipotecada": return `${n(e.j)} cae en ${C[e.c].n}, pero está hipotecada: no paga alquiler.`;
    case "quiebra": return `${n(e.j)} está en bancarrota y queda eliminado.` + (e.a != null ? ` Sus propiedades pasan a ${n(e.a)}.` : " Sus propiedades vuelven al banco.");
    case "turno": return `Turno de ${n(e.j)}.`;
    case "fin": return `🏆 ¡${n(e.j)} gana la partida!`;
    default: return null;
  }
}
async function verEvento(e, s) {
  const t = textoEvento(e, s), col = (k) => (s.j[k] ? s.j[k].color : null);
  switch (e.tipo) {
    case "inicio": aviso(t, col(e.j)); ding(); await espera(900); break;
    case "dados": await rodarDados(e.d); break;
    case "mov": {
      for (const x of e.ruta) { posVis[e.j] = x; gateVis[e.j] = false; colocar(e.j, true); clic(); await espera(230); }
      brillo(e.ruta[e.ruta.length - 1]); await espera(250); break;
    }
    case "salida": aviso(t, col(e.j)); moverDinero(null, e.j, e.x); if (e.doble) ding(); await espera(e.doble ? 900 : 500); break;
    case "oferta": case "ofertaCancelada": case "rechazo": aviso(t, col(e.de)); await espera(400); break;
    case "trato": {
      aviso(t, col(e.de)); ding();
      e.dar.props.forEach((i) => (duenosVis[i] = e.a)); e.pedir.props.forEach((i) => (duenosVis[i] = e.de)); pintarDuenos({ ...s, dueno: duenosVis });
      if (e.dar.dinero) moverDinero(e.de, e.a, e.dar.dinero); if (e.pedir.dinero) moverDinero(e.a, e.de, e.pedir.dinero);
      await espera(1000); break;
    }
    case "pago": if (e.motivo !== "carta") aviso(t, col(e.de)); moverDinero(e.de, e.a, e.x); await espera(900); break;
    case "deuda": aviso(t, col(e.de)); mal(); await espera(900); break;
    case "compra": aviso(t, col(e.j)); moverDinero(e.j, null, e.x); duenosVis[e.c] = e.j; pintarDuenos({ ...s, dueno: duenosVis }); await espera(800); break;
    case "noCompra": aviso(t); await espera(500); break;
    case "carta": await verCarta(e, s); break;
    case "gate": aviso(t, col(e.j)); mal(); posVis[e.j] = 10; gateVis[e.j] = true; colocar(e.j, true, true); await espera(1000); break;
    case "saleGate": aviso(t, col(e.j)); gateVis[e.j] = false; colocar(e.j, true); ding(); await espera(700); break;
    case "sigueGate": aviso(t, col(e.j)); await espera(900); break;
    case "hipoteca": aviso(t, col(e.j)); moverDinero(null, e.j, e.x); await espera(600); break;
    case "deshipoteca": aviso(t, col(e.j)); moverDinero(e.j, null, e.x); await espera(600); break;
    case "hipotecada": aviso(t, col(e.j)); await espera(800); break;
    case "reparaciones": if (!e.x) { aviso(t, col(e.j)); await espera(600); } break;
    case "obras": {
      aviso(t, col(e.j)); const nuevas = {};
      e.cambios.forEach(([i, a, b]) => { if (b) casasVis[i] = b; else delete casasVis[i]; if (b > a) nuevas[i] = a; });
      pintarCasas(casasVis, nuevas); if (Object.keys(nuevas).length) { clic(); setTimeout(clic, 180); }
      moverDinero(e.x >= 0 ? e.j : null, e.x >= 0 ? null : e.j, Math.abs(e.x)); await espera(900); break;
    }
    case "quiebra": aviso(t, col(e.j)); mal(); await espera(1200); break;
    case "turno": aviso(e.j === yoK ? `¡Te toca, ${s.j[e.j].nombre}! 🎲` : t, col(e.j)); if (e.j === yoK) ding(); await espera(300); break;
    case "fin": break;
  }
}
// dueños "visibles" mientras se anima (los del estado anterior más lo que se ha ido comprando)
let duenosVis = {};

/* =================================================================== */
/*  PANEL Y CENTRO                                                      */
/* =================================================================== */
function pintarTodo(s) {
  dineroVis = s.j.map((p) => p.dinero); posVis = s.j.map((p) => p.pos); gateVis = s.j.map((p) => p.enGate); duenosVis = { ...s.dueno }; casasVis = { ...(s.casas || {}) };
  $("#codigoJuego").textContent = s.code; $("#modoJuego").textContent = online ? "online" : "modo prueba";
  pintarJugadores(s); pintarDuenos(s); pintarCasas(casasVis); colocarTodas(); pintarCentro(s); pintarLog(s);
  if (modalTipo === "obras") abrirObras(obrasGrupo, true);
  const o = s.oferta;
  if (o && o.a === yoK && modalTipo !== "ofertaRecibida" && ofertaVista !== o.n && !modalTipo) { ofertaVista = o.n; verOferta(); }
  if (modalTipo === "ofertaRecibida" && !(o && o.a === yoK)) cerrarModal();
  document.querySelectorAll(".tok").forEach((t) => t.classList.toggle("turno", s.fase === "juego" && +t.dataset.k === s.turno));
  if (s.fase === "fin") return pantallaFinal(s);
  const pe = s.pendiente;
  if (pe && pe.tipo === "comprar" && s.turno === yoK && modalTipo !== "comprar" && compraVista !== s.n) { compraVista = s.n; abrirTitulo(pe.c, "comprar"); }
  if (modalTipo === "comprar" && !(pe && pe.tipo === "comprar" && s.turno === yoK)) cerrarModal();
  if (modalTipo === "info") abrirTitulo(modalInfo, "info");   // refresca botones de hipoteca
}
let compraVista = -1;

function pintarJugadores(s) {
  const box = $("#jugadores");
  box.innerHTML = s.j.map((p, k) => {
    const din = dineroVis[k] ?? p.dinero;
    const grupos = R.ORDEN_GRUPOS.map((g) => {
      const mias = R.GRUPOS[g].filter((i) => s.dueno[i] === k); if (!mias.length) return "";
      return `<div class="grupoMini" title="${GRUPO[g] || (g === "transporte" ? "Estaciones y aeropuertos" : "Servicios")}">${mias.map((i) =>
        `<button class="mc${s.hip[i] ? " hip" : ""}" data-i="${i}" style="--g:${colorDe(i)}" title="${esc(C[i].n)}${s.hip[i] ? " (hipotecada)" : ""}"><span>${g === "transporte" ? (C[i].g === "avion" ? "✈" : "🚆") : g === "servicio" ? C[i].emo : ""}</span></button>`).join("")}</div>`;
    }).join("");
    const estado = p.quiebra ? "en bancarrota" : [p.enGate ? `🔒 en el gate (${p.intentos}/3)` : "", p.pases.length ? `🎫 pase ×${p.pases.length}` : ""].filter(Boolean).join(" · ");
    return `<div class="jug caja${s.fase === "juego" && s.turno === k ? " turno" : ""}${p.quiebra ? " fuera" : ""}" data-k="${k}" style="--c:${p.color}">
      <div class="f${k !== yoK && yoK >= 0 && s.fase === "juego" && !p.quiebra && !s.j[yoK].quiebra ? " tratable" : ""}" title="${k !== yoK ? "Proponer un intercambio a " + esc(p.nombre) : ""}">${fichaHTML(p.ficha)}${k !== yoK && s.fase === "juego" && !p.quiebra ? '<span class="trueque">🤝</span>' : ""}</div>
      <div class="n"><span>${esc(p.nombre)}</span>${k === yoK ? "<small>(tú)</small>" : ""}</div>
      <div class="d"><span class="dinero" data-v="${din}">${dinero(din)}</span><em>${estado}</em></div>
      <div class="billetes">${billetesHTML(din)}</div>
      <div class="props">${grupos}</div>${k === yoK ? botonesObras(s, k) : ""}</div>`;
  }).join("");
  box.querySelectorAll(".mc").forEach((b) => (b.onclick = () => abrirTitulo(+b.dataset.i, "info")));
  box.querySelectorAll(".jug .f.tratable").forEach((f) => (f.onclick = () => { clic(); abrirTrato(+f.closest(".jug").dataset.k); }));
  box.querySelectorAll(".btnObras").forEach((b) => (b.onclick = () => { clic(); abrirObras(b.dataset.g); }));
  box.querySelectorAll(".dinero").forEach((d) => {
    const k = +d.closest(".jug").dataset.k, antes = pintarJugadores.antes[k], v = +d.dataset.v;
    if (antes != null && antes !== v) d.classList.add(v > antes ? "sube" : "baja");
    pintarJugadores.antes[k] = v;
  });
}
pintarJugadores.antes = [];
function botonesObras(s, k) {
  const gs = R.COLORES.filter((g) => R.GRUPOS[g].every((i) => s.dueno[i] === k));
  if (!gs.length || s.fase !== "juego") return "";
  const puede = R.quienActua(s) === k && !animando;
  return `<div class="btnsObras">${gs.map((g) => `<button class="btnObras" data-g="${g}" ${puede ? "" : "disabled title='Solo en tu turno'"} style="box-shadow:0 3px 0 #9b7030,inset 4px 0 0 ${COL[g]}">🏠 Construir · ${GRUPO[g].split(" ·")[0]}</button>`).join("")}</div>`;
}

/* ---------- intercambios ---------- */
let trato = null, ofertaVista = -1;
const ladoNuevo = () => ({ props: new Set(), dinero: 0, pases: 0 });
function pintarOferta(s) {
  let box = $("#ofertaBox");
  if (!box) { box = document.createElement("div"); box.id = "ofertaBox"; $("#deuda").after(box); }
  const o = s.oferta;
  if (!o || s.fase !== "juego") { box.className = "oculto"; box.innerHTML = ""; return; }
  box.className = "";
  const de = s.j[o.de].nombre, a = s.j[o.a].nombre;
  box.innerHTML = o.de === yoK ? `🤝 Esperando a que ${esc(a)} responda a tu oferta… <button class="enlace" id="ofCancelar">Retirar oferta</button>`
    : o.a === yoK ? `🤝 ${esc(de)} te propone un intercambio. <button class="enlace" id="ofVer">Ver oferta</button>`
    : `🤝 ${esc(de)} ha propuesto un intercambio a ${esc(a)}.`;
  const c = $("#ofCancelar"); if (c) c.onclick = () => actuar((st) => R.cancelarOferta(st, yoK));
  const v = $("#ofVer"); if (v) v.onclick = () => verOferta();
}
function miniCarta(i, s, sel, bloqueada, motivo) {
  const g = R.grupoDe(i), ico = g === "transporte" ? (C[i].g === "avion" ? "✈" : "🚆") : g === "servicio" ? C[i].emo : "";
  return `<button class="mt${sel ? " sel" : ""}${s.hip[i] ? " hipo" : ""}" data-i="${i}" ${bloqueada ? `disabled title="${esc(motivo)}"` : ""} style="--g:${colorDe(i)}">
    <span class="banda"></span><span class="im" style="background-image:url('${mini(i)}')">${!mini(i) ? ico : ""}</span><b>${C[i].n}</b><small>${s.hip[i] ? "hipotecada" : dinero(PRECIO[i])}</small></button>`;
}
function ladoHTML(s, k, l, editable, cual) {
  const p = s.j[k], props = R.propiedadesDe(s, k);
  const cartas = props.map((i) => {
    const conCasas = R.grupoConCasas(s, R.grupoDe(i));
    if (!editable && !l.props.has(i)) return "";
    return miniCarta(i, s, l.props.has(i), editable && conCasas, "Hay casas en este grupo: véndelas antes");
  }).join("");
  const dineroH = editable ? `<div class="din"><input type="range" min="0" max="${p.dinero}" step="10" value="${l.dinero}" data-lado="${cual}"><input type="number" min="0" max="${p.dinero}" step="1" value="${l.dinero}" data-lado="${cual}"></div>`
    : `<div class="din fija">${l.dinero ? dinero(l.dinero) : "—"}</div>`;
  const pasesH = p.pases.length || l.pases ? (editable
    ? `<div class="pas">🎫 Pases del gate: <button data-lado="${cual}" data-d="-1" ${l.pases ? "" : "disabled"}>−</button><b>${l.pases}</b><button data-lado="${cual}" data-d="1" ${l.pases < p.pases.length ? "" : "disabled"}>+</button> <small>de ${p.pases.length}</small></div>`
    : l.pases ? `<div class="pas">🎫 ${l.pases} pase${l.pases > 1 ? "s" : ""} del gate</div>` : "") : "";
  return `<div class="ladoT" style="--c:${p.color}"><div class="cabT"><span class="f">${fichaHTML(p.ficha)}</span><div><b>${k === yoK ? "Tú das" : esc(p.nombre) + " da"}</b><small>tiene ${dinero(p.dinero)}</small></div></div>
    <label>Dinero</label>${dineroH}
    <label>Propiedades ${editable ? "<small>(toca para elegir)</small>" : ""}</label><div class="cartasT">${cartas || '<span class="vacioT">' + (editable ? "Sin propiedades" : "Ninguna") + "</span>"}</div>${pasesH}</div>`;
}
const aPlano = (l) => ({ props: [...l.props], dinero: l.dinero, pases: l.pases });
function abrirTrato(k) {
  const s = S; if (!s || s.fase !== "juego" || yoK < 0 || k === yoK) return;
  if (s.oferta) { if (s.oferta.a === yoK) return verOferta(); avisoGlobal(s.oferta.de === yoK ? "Ya tienes una oferta enviada. Retírala para hacer otra." : "Hay otra oferta pendiente entre otros jugadores.", 3200); return; }
  if (!trato || trato.k !== k) trato = { k, dar: ladoNuevo(), pedir: ladoNuevo() };
  pintarTrato();
}
function pintarTrato() {
  const s = S, t = trato, k = t.k;
  abrirModal("trato", `<div class="trato"><button class="cerrar" aria-label="Cerrar">✕</button><h3>🤝 Intercambio con ${esc(s.j[k].nombre)}</h3>
    <div class="sub">Elige qué das y qué pides: dinero, propiedades (también hipotecadas) y pases del gate. Las propiedades de un grupo con casas no se pueden cambiar.</div>
    <div class="lados">${ladoHTML(s, yoK, t.dar, true, "dar")}<div class="flecha">⇄</div>${ladoHTML(s, k, t.pedir, true, "pedir")}</div>
    <div class="resumenT"><span id="trResumen"></span><span class="aviso" id="trError"></span><button class="btn llama" id="trEnviar">Enviar oferta</button></div></div>`);
  const m = $("#modal");
  m.querySelectorAll(".lados .mt").forEach((b) => (b.onclick = () => {
    const i = +b.dataset.i, lado = S.dueno[i] === yoK ? t.dar : t.pedir; clic();
    lado.props.has(i) ? lado.props.delete(i) : lado.props.add(i); b.classList.toggle("sel"); resumenTrato();
  }));
  m.querySelectorAll(".din input").forEach((inp) => (inp.oninput = () => {
    const l = t[inp.dataset.lado], max = +inp.max; l.dinero = Math.max(0, Math.min(max, Math.floor(+inp.value || 0)));
    inp.parentElement.querySelectorAll("input").forEach((o) => { if (o !== inp) o.value = l.dinero; }); resumenTrato();
  }));
  m.querySelectorAll(".pas button").forEach((b) => (b.onclick = () => { clic(); t[b.dataset.lado].pases += +b.dataset.d; pintarTrato(); }));
  $("#trEnviar").onclick = async () => {
    let err = null;
    await actuar((st) => { err = R.proponer(st, yoK, k, aPlano(t.dar), aPlano(t.pedir)); });
    if (err) { $("#trError").textContent = err; mal(); return; }
    trato = null; cerrarModal(); avisoGlobal("Oferta enviada 🤝");
  };
  resumenTrato();
}
function resumenTrato() {
  const s = S, t = trato; if (!t || !$("#trResumen")) return;
  const dar = aPlano(t.dar), pedir = aPlano(t.pedir);
  $("#trResumen").innerHTML = `Das: <b>${esc(resumenLado(dar))}</b> · Recibes: <b>${esc(resumenLado(pedir))}</b>`;
  const err = R.validarTrato(s, yoK, t.k, dar, pedir);
  $("#trError").textContent = err && !/vacía/.test(err) ? err : "";
  $("#trEnviar").disabled = !!err;
}
function verOferta() {
  const s = S, o = s && s.oferta; if (!o || o.a !== yoK) return;
  const comoSet = (l) => ({ props: new Set(l.props), dinero: l.dinero, pases: l.pases });
  const err = R.validarTrato(s, o.de, o.a, o.dar, o.pedir);
  abrirModal("ofertaRecibida", `<div class="trato"><button class="cerrar" aria-label="Cerrar">✕</button><h3>🤝 ${esc(s.j[o.de].nombre)} te propone un intercambio</h3>
    <div class="sub">Si aceptas, el cambio se hace al momento. Las propiedades hipotecadas siguen hipotecadas.</div>
    <div class="lados">${ladoHTML(s, o.de, comoSet(o.dar), false, "dar").replace(esc(s.j[o.de].nombre) + " da", esc(s.j[o.de].nombre) + " te da")}<div class="flecha">⇄</div>${ladoHTML(s, yoK, comoSet(o.pedir), false, "pedir").replace("Tú das", "Tú le das")}</div>
    <div class="resumenT"><span class="aviso">${err ? esc(err) : ""}</span><span></span>
      <div style="display:flex;gap:10px"><button class="btn sec" id="ofNo">Rechazar</button><button class="btn llama" id="ofSi" ${err ? "disabled" : ""}>Aceptar</button></div></div></div>`);
  $("#ofSi").onclick = () => { cerrarModal(); actuar((st) => R.responderOferta(st, yoK, true)); };
  $("#ofNo").onclick = () => { cerrarModal(); actuar((st) => R.responderOferta(st, yoK, false)); };
}

/* ---------- ventana de construir / vender ---------- */
let obrasGrupo = null, obrasPlan = {};
function abrirObras(g, refrescar = false) {
  const s = S; if (!s || yoK < 0) return;
  if (!refrescar || obrasGrupo !== g) { obrasGrupo = g; obrasPlan = {}; R.GRUPOS[g].forEach((i) => (obrasPlan[i] = R.nivel(s, i))); }
  const ids = R.GRUPOS[g], plan = obrasPlan, niveles = ids.map((i) => plan[i]), min = Math.min(...niveles), max = Math.max(...niveles);
  const deuda = s.pendiente && s.pendiente.tipo === "deuda", hip = ids.some((i) => s.hip[i]), miTurno = R.quienActua(s) === yoK;
  const ev = R.evaluarObras(s, yoK, g, plan), cambia = ids.some((i) => plan[i] !== R.nivel(s, i));
  const banco = R.enBanco({ casas: Object.assign({}, s.casas, Object.fromEntries(ids.map((i) => [i, plan[i]]))) });
  const filas = ids.map((i) => {
    const n = plan[i], puedeMas = miTurno && !deuda && !hip && n < R.HOTEL && n === min, puedeMenos = miTurno && n > 0 && n === max;
    const piezas = n === R.HOTEL ? piezaHTML("hotel") : Array.from({ length: n }, () => piezaHTML("casa")).join("");
    return `<div class="obra"><div class="im" style="background-image:url('${mini(i)}')"></div>
      <div><b>${C[i].n}</b><small>Casa ${dinero(R.precioCasa(i))} · alquiler ahora ${dinero(R.ALQ[i][n] * (n ? 1 : 2))}</small><div class="piezas">${piezas || "<small>sin casas</small>"}</div></div>
      <div class="ctl"><button data-i="${i}" data-d="-1" ${puedeMenos ? "" : "disabled"} aria-label="Quitar">−</button><span>${n === R.HOTEL ? "Hotel" : casasTxt(n).replace("0 casa", "0 casas")}</span><button data-i="${i}" data-d="1" ${puedeMas ? "" : "disabled"} aria-label="Añadir">+</button></div></div>`;
  }).join("");
  const coste = ev.coste || 0, falta = coste > s.j[yoK].dinero;
  const txt = !cambia ? "Sin cambios" : coste >= 0 ? `Coste: <b>${dinero(coste)}</b>` : `Recibes: <b>${dinero(-coste)}</b> (la mitad de lo que costaron)`;
  const err = ev.error || (falta ? `No te llega: tienes ${dinero(s.j[yoK].dinero)}.` : "") || (deuda ? "Con una deuda pendiente solo puedes vender." : "") || (hip ? "Deshipoteca el grupo para poder construir." : "") || (!miTurno ? "Solo puedes construir en tu turno." : "");
  abrirModal("obras", `<div class="obras"><button class="cerrar" aria-label="Cerrar">✕</button><h3>🏠 Construir</h3>
    <div class="sub">${GRUPO[g]} · construcción pareja (máximo 1 casa de diferencia) · 4 casas → hotel · banco: ${banco.casas} casas, ${banco.hoteles} hoteles</div>
    ${filas}<div class="resumen"><span>${txt}</span><span class="aviso">${err}</span>
    <button class="btn llama" id="mObras" ${!cambia || ev.error || falta || !miTurno ? "disabled" : ""}>Confirmar</button></div></div>`);
  document.querySelectorAll(".obra .ctl button").forEach((b) => (b.onclick = () => { clic(); obrasPlan[+b.dataset.i] += +b.dataset.d; abrirObras(g, true); }));
  $("#mObras").onclick = () => { const p = { ...obrasPlan }; cerrarModal(); actuar((st) => R.obras(st, yoK, g, p)); };
}

function boton(txt, fn, { cls = "", principal = false, disabled = false, tecla = "" } = {}) {
  const b = document.createElement("button"); b.className = "btn " + cls + (principal ? " principal llama" : ""); b.innerHTML = txt + (tecla ? `<kbd>${tecla}</kbd>` : "");
  b.disabled = disabled; b.onclick = (e) => { e.stopPropagation(); clic(); fn(b); }; $("#acciones").appendChild(b); return b;
}
function pintarCentro(s) {
  const acc = $("#acciones"), ind = $("#turnoInd"), deu = $("#deuda"); if (!acc) return;
  acc.innerHTML = ""; deu.classList.add("oculto");
  if (s.fase !== "juego") { ind.innerHTML = ""; return; }
  const p = s.j[s.turno], mio = s.turno === yoK;
  ind.style.setProperty("--c", p.color);
  ind.innerHTML = `${fichaHTML(p.ficha)}<span><small>Turno de</small><br>${mio ? "¡Tú, " + esc(p.nombre) + "!" : esc(p.nombre)}</span>`;
  if (animando) return;
  pintarOferta(s);
  const pe = s.pendiente, actor = R.quienActua(s);
  if (pe && pe.tipo === "deuda") {
    const d = s.j[pe.de], a = pe.a != null ? s.j[pe.a].nombre : pe.motivo === "carta:reparto" ? "los demás jugadores" : "el banco";
    deu.classList.remove("oculto");
    deu.innerHTML = `${esc(d.nombre)} debe <b>${dinero(pe.x)}</b> a ${esc(a)} y solo tiene ${dinero(d.dinero)}.` + (actor === yoK ? "<br>Vende casas (🏠 Construir) o hipoteca propiedades (toca tus cartas en el panel) hasta reunirlo." : "");
    if (actor === yoK) {
      boton(`Pagar ${dinero(pe.x)}`, () => actuar(R.pagarDeuda), { principal: true, disabled: d.dinero < pe.x });
      boton("Declararme en bancarrota", (b) => { if (b.dataset.ok) return actuar(R.bancarrota); b.dataset.ok = 1; b.textContent = "¿Seguro? Pulsa otra vez"; setTimeout(() => { delete b.dataset.ok; b.textContent = "Declararme en bancarrota"; }, 3500); }, { cls: "vino" });
    } else acc.innerHTML = `<span class="espera">Esperando a ${esc(d.nombre)}…</span>`;
    return;
  }
  if (pe && pe.tipo === "comprar") {
    if (mio) boton("Ver carta de título 🏠", () => abrirTitulo(pe.c, "comprar"), { principal: true });
    else acc.innerHTML = `<span class="espera">${esc(p.nombre)} está pensando si compra ${esc(C[pe.c].n)}…</span>`;
    return;
  }
  if (!mio) { acc.innerHTML = `<span class="espera">Esperando a ${esc(p.nombre)}…</span>`; return; }
  if (s.puedeTirar) {
    if (p.enGate) {
      boton("Tirar dados (buscar dobles) 🎲", tirar, { principal: true, tecla: "espacio" });
      boton(`Pagar ${dinero(R.MULTA_GATE)}`, () => actuar(R.pagarGate), { cls: "sec", disabled: p.dinero < R.MULTA_GATE });
      if (p.pases.length) boton("Usar pase 🎫", () => actuar(R.usarPase), { cls: "sec" });
    } else boton(s.dobles ? "¡Dobles! Tira otra vez 🎲" : "Tirar dados 🎲", tirar, { principal: true, tecla: "espacio" });
  } else boton("Terminar turno ▶", () => actuar(R.terminarTurno), { principal: true, tecla: "espacio" });
}
// en modo prueba se pueden trucar los dados desde la consola: window.dadosTrucados = [[3, 3], [1, 2]]
const tirada = () => (!online && Array.isArray(window.dadosTrucados) && window.dadosTrucados.length ? window.dadosTrucados.shift() : [azar6(), azar6()]);
const tirar = () => { const [a, b] = tirada(); actuar((s) => R.tirar(s, a, b)); };

function pintarLog(s) {
  $("#log").innerHTML = s.ev.slice().reverse().map((e) => textoEvento(e, s)).filter(Boolean).slice(0, 40).map((t) => `<li>${esc(t)}</li>`).join("");
}

document.addEventListener("keydown", (e) => {
  if (e.target.closest && e.target.closest("input")) return;
  if (e.code === "Escape" && modalTipo && modalTipo !== "fin") return cerrarModal();
  if (e.code !== "Space") return;
  e.preventDefault();
  if (modalTipo === "carta") return cerrarModal();
  if (modalTipo) return;
  const b = document.querySelector("#acciones .principal"); if (b && !b.disabled) b.click();
});
$("#btnSonido").onclick = () => { conSonido = !conSonido; guardar(localStorage, "monopoly-sonido", conSonido); $("#btnSonido").textContent = conSonido ? "🔊 Sonido" : "🔇 Sin sonido"; };
$("#btnSonido").textContent = conSonido ? "🔊 Sonido" : "🔇 Sin sonido";
$("#btnSalir").onclick = () => { const c = code; salir(); $("#codigoIn").value = c || ""; avisoGlobal(`Puedes volver con el código ${c}`, 4000); };

/* =================================================================== */
/*  VENTANAS                                                            */
/* =================================================================== */
let modalTipo = null, modalInfo = null, cerrarCarta = null;
function abrirModal(tipo, html, cerrable = true) {
  const m = $("#modal"); modalTipo = tipo; m.innerHTML = html; m.classList.remove("oculto");
  m.onclick = (e) => { if (cerrable && e.target === m) cerrarModal(); };
  m.querySelectorAll(".cerrar").forEach((b) => (b.onclick = cerrarModal));
}
function cerrarModal() {
  $("#modal").classList.add("oculto"); $("#modal").innerHTML = ""; const t = modalTipo; modalTipo = null;
  if (t === "carta" && cerrarCarta) { const f = cerrarCarta; cerrarCarta = null; f(); }
}

function tituloHTML(i, s) {
  const g = R.grupoDe(i), oscuro = ["marron", "rosa", "rojo", "verde", "azul"].includes(C[i].g);
  let filas;
  const k = s ? s.dueno[i] : null, activo = k != null && !s.hip[i];
  const nTr = activo ? R.GRUPOS.transporte.filter((x) => s.dueno[x] === k).length : 0, nv = activo ? R.nivel(s, i) : -1;
  const filaAhora = !activo ? -1 : nv > 0 ? nv + 1 : R.grupoCompleto(s, i, k) ? 1 : 0;   // 0 base, 1 grupo, 2–5 casas, 6 hotel
  const cls = (x) => (x === filaAhora ? ' class="ahora"' : "");
  if (g === "transporte") filas = R.ALQ_TRANSPORTE.map((v, x) => `<tr${x + 1 === nTr ? ' class="ahora"' : ""}><td>Con ${x + 1} ${x ? "estaciones/aeropuertos" : "estación/aeropuerto"}</td><td>${dinero(v)}</td></tr>`).join("");
  else if (g === "servicio") filas = `<tr><td colspan="2" class="nota" style="font-size:11.5px">Si tienes un servicio, el alquiler es <b>4×</b> lo que saquen los dados.<br><br>Si tienes los dos, <b>10×</b> los dados.</td></tr>`;
  else { const a = R.ALQ[i]; filas = `<tr class="base${filaAhora === 0 ? " ahora" : ""}"><td colspan="2">ALQUILER ${dinero(a[0])}</td></tr><tr${cls(1)}><td>Con el grupo completo</td><td>${dinero(a[0] * 2)}</td></tr>`
    + [1, 2, 3, 4].map((n) => `<tr${cls(n + 1)}><td>Con ${n} casa${n > 1 ? "s" : ""}</td><td>${dinero(a[n])}</td></tr>`).join("") + `<tr${cls(6)}><td>Con hotel</td><td>${dinero(a[5])}</td></tr>`; }
  const pie = g === "transporte" || g === "servicio" ? "" : `<div class="nota">Casas ${dinero(R.precioCasa(i))} cada una · Hotel ${dinero(R.precioCasa(i))} más 4 casas</div>`;
  return `<div class="titulo${s && s.hip[i] ? " hip" : ""}" style="--g:${colorDe(i)};--gt:${oscuro ? "#fff" : "#1d1d1d"}">
    <div class="cab"><small>TÍTULO DE PROPIEDAD</small><h3>${C[i].n}</h3></div>
    <table>${filas}<tr class="sep"><td>Valor de hipoteca</td><td>${dinero(R.valorHipoteca(i))}</td></tr><tr><td>Para deshipotecar</td><td>${dinero(R.costeDeshipotecar(i))}</td></tr></table>${pie}</div>`;
}
function abrirTitulo(i, modo) {
  const s = S; if (!s) return;
  const img = mini(i), ilu = img ? `<div class="ilu" style="background-image:url('${img}')"></div>` : `<div class="ilu">${C[i].emo || "🏠"}</div>`;
  let info = "", acc = "";
  if (modo === "comprar") {
    const p = s.j[yoK], precio = PRECIO[i], llega = p.dinero >= precio;
    info = `Has caído en <b>${C[i].n}</b>. ¿La compras por <b>${dinero(precio)}</b>?<br>` + (llega ? `Te quedarían ${dinero(p.dinero - precio)}.` : `<span class="aviso">No te llega: tienes ${dinero(p.dinero)}. Puedes hipotecar algo antes (toca tus cartas en el panel).</span>`)
      + `<br><small>Sin subastas: si no la compras, se queda en el banco.</small>`;
    acc = `<button class="btn llama" id="mComprar" ${llega ? "" : "disabled"}>Comprar por ${dinero(precio)}</button><button class="btn sec" id="mNo">No comprar</button>`;
  } else {
    modalInfo = i;
    const k = s.dueno[i], soyActor = R.quienActua(s) === yoK && yoK >= 0;
    info = k == null ? `Sin dueño: está en el banco. Precio ${dinero(PRECIO[i])}.` : `Dueño: <b style="color:${s.j[k].color}">${esc(s.j[k].nombre)}</b>${s.hip[i] ? " · <b>hipotecada</b> (no cobra alquiler)" : ""}.`;
    if (k === yoK && soyActor && s.fase === "juego") {
      const deuda = s.pendiente && s.pendiente.tipo === "deuda";
      const conCasas = R.grupoConCasas(s, R.grupoDe(i));
      if (!s.hip[i]) acc = `<button class="btn" id="mHip" ${conCasas ? "disabled" : ""}>Hipotecar (+${dinero(R.valorHipoteca(i))})</button>` + (conCasas ? `<span class="aviso" style="align-self:center">Vende antes las casas del grupo.</span>` : "");
      else acc = `<button class="btn" id="mDes" ${s.j[yoK].dinero < R.costeDeshipotecar(i) || deuda ? "disabled" : ""}>Deshipotecar (−${dinero(R.costeDeshipotecar(i))})</button>`;
      info += `<br><small>A la manera de Francis: el banco te da la mitad y para recuperarla pagas el precio completo.</small>`;
    }
  }
  abrirModal(modo, `<div class="escritura">${modo === "info" ? '<button class="cerrar" aria-label="Cerrar">✕</button>' : ""}${ilu}<div class="lado">${tituloHTML(i, s)}<div class="info">${info}</div><div class="acc" style="display:flex;gap:10px;flex-wrap:wrap">${acc}</div></div></div>`, modo === "info");
  const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = () => { clic(); fn(); }; };
  on("mComprar", () => { cerrarModal(); actuar(R.comprar); });
  on("mNo", () => { cerrarModal(); actuar(R.noComprar); });
  on("mHip", () => actuar((s) => R.hipotecar(s, yoK, i)));
  on("mDes", () => actuar((s) => R.deshipotecar(s, yoK, i)));
}

function verCarta(e, s) {
  return new Promise((ok) => {
    const sor = e.mazo === "sorpresa", c = R.CARTAS[e.mazo][e.idx], fondo = sor ? "#ffe4a8" : "#f6d1dc";
    const html = `<div class="naipe3d"><div class="naipeIn" style="--fondo:${fondo}">
      <div class="cara1"><div class="ico">${sor ? "❓" : "💌"}</div><h3>${sor ? "Sorpresa" : "Cofre de recuerdos"}</h3><p>${esc(c.txt)}</p><div class="efecto">${esc(c.ef)}</div>
        <div class="quien">Para ${esc(s.j[e.j].nombre)}</div><button class="btn sec" id="mVale">¡Vale!</button></div>
      <div class="cara2"><div class="ico">${sor ? "❓" : "💌"}</div>${sor ? "SORPRESA" : "COFRE"}</div></div></div>`;
    cerrarCarta = ok; abrirModal("carta", html, true);
    volteo(); setTimeout(() => { const n = document.querySelector(".naipeIn"); if (n) n.classList.add("ver"); }, 350);
    $("#mVale").onclick = () => cerrarModal();
    setTimeout(() => { if (cerrarCarta === ok) cerrarModal(); }, 7000);
  });
}

function pantallaFinal(s) {
  if (modalTipo === "fin") return;
  const g = s.j[s.ganador];
  abrirModal("fin", `<div class="final">${fichaHTML(g.ficha)}<h2>¡${esc(g.nombre)} gana la partida!</h2>
    <p style="font:600 18px var(--redonda);color:#6a4a3a">${s.ganador === yoK ? "¡Enhorabuena! El tablero de 2026 es tuyo. 🏆" : "Buen viaje… ¡la revancha está a una tirada!"}</p>
    <button class="btn llama" id="mFin" style="margin-top:18px">Volver al inicio</button></div>`, false);
  $("#mFin").onclick = salir; confeti(); ding();
}
function confeti(n = 110) {
  const cs = ["#e3262b", "#1fa64a", "#ffe23d", "#1b4aa3", "#f29421", "#d6338a", "#a9d8f2", "#e0bb6c"];
  for (let i = 0; i < n; i++) { const c = document.createElement("div"); c.className = "confeti"; c.style.left = Math.random() * 100 + "vw"; c.style.background = cs[i % cs.length];
    c.style.setProperty("--dx", (Math.random() - .5) * 160 + "px"); c.style.setProperty("--r", Math.random() * 900 + "deg"); c.style.animationDuration = 3 + Math.random() * 3 + "s"; c.style.animationDelay = Math.random() * 1.5 + "s";
    document.body.appendChild(c); setTimeout(() => c.remove(), 8000); }
}

/* =================================================================== */
/*  ARRANQUE: si recargas, vuelves a tu partida                         */
/* =================================================================== */
(async () => {
  $("#notaModo").innerHTML = online ? "" : "<b>Modo prueba</b>: aún sin Supabase. Para jugar dos, abre el enlace de la sala en otra pestaña de este navegador.";
  $("#nombreIn").value = yo.nombre;
  await fichasListas; pintarFichasInicio();
  const q = (new URLSearchParams(location.search).get("sala") || leer(almacen, CLAVE_SALA) || "").toUpperCase();
  if (/^[A-Z]{6}$/.test(q)) {
    $("#codigoIn").value = q;
    try { const r = await red.cargar(q); if (r && r.state.j.some((p) => p.id === yo.id)) { entrar(q, r.state, r.version); return; } } catch (e) {}
  }
  mostrar("inicio"); $("#cargando").classList.add("fuera");
  if (!yo.nombre) $("#nombreIn").focus();
})();
