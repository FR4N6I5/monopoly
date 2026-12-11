// Motor del juego: funciones puras que modifican el estado `s`.
// Solo el jugador al que le toca actuar aplica la acción y guarda el estado nuevo (red.js),
// así cada jugada se valida una sola vez.
import { C, PRECIO, N } from "./datos.js";

export const DINERO_INICIAL = 1500, SALIDA = 200, MULTA_GATE = 50, GATE = 10, MAX_J = 4;
export const FICHAS = ["perro", "coche", "sombrero"];          // el barco llega en el paso 2
export const NOMBRE_FICHA = { perro: "El perrito", coche: "El coche", sombrero: "El sombrero", barco: "El barco" };
export const COLORES_J = ["#e8789b", "#3b6fd8", "#2fa36b", "#e0a43a"];

export const GRUPOS = {
  marron: [1, 3], celeste: [6, 8, 9], rosa: [11, 13, 14], naranja: [16, 18, 19],
  rojo: [21, 23, 24], amarillo: [26, 27, 29], verde: [31, 32, 34], azul: [37, 39],
  transporte: [5, 15, 25, 35], servicio: [12, 28],
};
export const ORDEN_GRUPOS = ["marron", "celeste", "rosa", "naranja", "rojo", "amarillo", "verde", "azul", "transporte", "servicio"];

// alquileres de cada calle: [solar, 1 casa, 2, 3, 4, hotel]
export const ALQ = {
  1: [2, 10, 30, 90, 160, 250], 3: [4, 20, 60, 180, 320, 450],
  6: [6, 30, 90, 270, 400, 550], 8: [6, 30, 90, 270, 400, 550], 9: [8, 40, 100, 300, 450, 600],
  11: [10, 50, 150, 450, 625, 750], 13: [10, 50, 150, 450, 625, 750], 14: [12, 60, 180, 500, 700, 900],
  16: [14, 70, 200, 550, 750, 950], 18: [14, 70, 200, 550, 750, 950], 19: [16, 80, 220, 600, 800, 1000],
  21: [18, 90, 250, 700, 875, 1050], 23: [18, 90, 250, 700, 875, 1050], 24: [20, 100, 300, 750, 925, 1100],
  26: [22, 110, 330, 800, 975, 1150], 27: [22, 110, 330, 800, 975, 1150], 29: [24, 120, 360, 850, 1025, 1200],
  31: [26, 130, 390, 900, 1100, 1275], 32: [26, 130, 390, 900, 1100, 1275], 34: [28, 150, 450, 1000, 1200, 1400],
  37: [35, 175, 500, 1100, 1300, 1500], 39: [50, 200, 600, 1400, 1700, 2000],
};
export const precioCasa = (i) => (i < 10 ? 50 : i < 20 ? 100 : i < 30 ? 150 : 200);
export const CASAS_BANCO = 32, HOTELES_BANCO = 12, HOTEL = 5;   // casas[i]: 0–4 casas, 5 = hotel
export const COLORES = ["marron", "celeste", "rosa", "naranja", "rojo", "amarillo", "verde", "azul"];
export const ALQ_TRANSPORTE = [25, 50, 100, 200];
// hipoteca a la manera de Francis: el banco da la mitad, deshipotecar cuesta el precio completo
export const valorHipoteca = (i) => PRECIO[i] / 2;
export const costeDeshipotecar = (i) => PRECIO[i];

export const grupoDe = (i) => { const g = C[i].g; return g === "tren" || g === "avion" ? "transporte" : g; };
export const esComprable = (i) => !!PRECIO[i];

/* ---------- tarjetas (textos de Francis) ----------
   txt: lo que dice la carta · ef: lo que hace el juego (se muestra debajo) */
export const CARTAS = {
  // Suerte (chance) → mazo "Sorpresa"
  sorpresa: [
    { txt: "Estás muy caliente, avanza hasta la propiedad Porto Moniz.", ef: "Avanza hasta Porto Moniz. Si pasas por la Salida, cobra $200.", ir: 32 },
    { txt: "Enhorabuena, eres el que más quiere en la relación: avanza hasta la Salida y cobra $400.", ef: "Avanza hasta la Salida y cobra $400.", salida400: true },
    { txt: "Vete a esquiar, avanza hasta Sierra Nevada.", ef: "Avanza hasta Sierra Nevada. Si pasas por la Salida, cobra $200.", ir: 14 },
    { txt: "Ve a la estación más cercana y paga el doble de alquiler si tiene dueño.", ef: "Avanza a la estación o aeropuerto más cercano. Si tiene dueño, le pagas el doble; si no, puedes comprarlo.", transporte: true },
    { txt: "Ve a la estación más cercana y paga el doble de alquiler si tiene dueño.", ef: "Avanza a la estación o aeropuerto más cercano. Si tiene dueño, le pagas el doble; si no, puedes comprarlo.", transporte: true },
    { txt: "¡Sushi Time!", ef: "Avanza hasta Sushi Cero. Si pasas por la Salida, cobra $200.", ir: 12 },
    { txt: "Eres el más guapo de la relación, cobra $50.", ef: "Cobra $50.", x: 50 },
    { txt: "Como eres tan ladrón, ten esto por si lo necesitas…", ef: "Sal gratis del gate. Guárdala hasta que la necesites.", libre: true },
    { txt: "¿A dónde tan deprisa?", ef: "Retrocede 3 casillas.", atras: 3 },
    { txt: "Ese culo tiene que ser ilegal.", ef: "Ve directo al gate. No pasas por la Salida ni cobras $200.", gate: true },
    { txt: "¡Hey, hey, listillo! Jódete…", ef: "Reparaciones: paga $25 por cada casa y $100 por cada hotel.", rep: [25, 100] },
    { txt: "Me debes un beso… y $15.", ef: "Paga una multa de $15.", x: -15 },
    { txt: "Ve a visitar a Luis…", ef: "Viaja a Murcia. Si pasas por la Salida, cobra $200.", ir: 37 },
    { txt: "Comiste açaí sin mí…", ef: "Paga $50 al otro jugador (a cada uno si sois más).", cada: -50 },
    { txt: "Eres tan sexy que te lo mereces…", ef: "Cobra $150.", x: 150 },
  ],
  // Caja de comunidad (community chest) → mazo "Cofre de recuerdos"
  cofre: [
    { txt: "Fuiste a un concurso de la mejor pareja y ganaste.", ef: "Cobra $100.", x: 100 },
    { txt: "Ganaste una competencia de buenos chistes.", ef: "Cobra $50.", x: 50 },
    { txt: "Vas por la calle y pisas una caca de perro… ¡pero al lado hay un billete!", ef: "Cobra $10.", x: 10 },
    { txt: "Sobrepensaste y no lo dijiste.", ef: "Paga $50.", x: -50 },
    { txt: "Tu pareja no puede vivir sin ti.", ef: "Sal gratis del gate. Guárdala hasta que la necesites.", libre: true },
    { txt: "Tu pareja tiene que besarte… y pagarte también.", ef: "Cobra $10.", x: 10 },
    { txt: "Hace tiempo que no le envías nudes.", ef: "Ve directo al gate. No pasas por la Salida ni cobras $200.", gate: true },
    { txt: "Te quitaron un abrigo, así que tienes que comprarte uno nuevo. Aquí tienes.", ef: "Cobra $20.", x: 20 },
    { txt: "Fueron a jugar a los bolos sin ti: aquí tienes dinero para tu venganza.", ef: "Cobra $100.", x: 100 },
    { txt: "Fuiste el que más besos dio en el día.", ef: "Cobra $100.", x: 100 },
    { txt: "Perdiste la competencia de más besos en el día.", ef: "Paga $100.", x: -100 },
    { txt: "A veces hace bien regresar a donde todo empezó.", ef: "Avanza hasta la Salida y cobra $200.", ir: 0 },
    { txt: "Cuando eres el que más quiere, pasan cosas buenas…", ef: "Cobra $200.", x: 200 },
    { txt: "Le debes un café a tu pareja.", ef: "Paga $50 al otro jugador (a cada uno si sois más).", cada: -50 },
    { txt: "Reparaciones de año nuevo.", ef: "Paga $40 por cada casa y $115 por cada hotel.", rep: [40, 115] },
    { txt: "Tu pareja se olvidó de vuestro mesaniversario.", ef: "Cobra $25.", x: 25 },
  ],
};

const barajar = (n, rnd) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };

/* ---------- estado ---------- */
export function salaNueva(code, yo) {
  return { v: 2, code, fase: "sala", host: yo.id, j: [jugadorNuevo(yo, 0)], dueno: {}, hip: {}, casas: {}, turno: 0, dobles: 0, dados: null,
    puedeTirar: true, pendiente: null, mazos: null, ev: [], n: 0, ganador: null };
}
export function jugadorNuevo(yo, k) {
  return { id: yo.id, nombre: yo.nombre, ficha: yo.ficha, color: COLORES_J[k % 4], dinero: DINERO_INICIAL, pos: 0,
    enGate: false, intentos: 0, pases: [], quiebra: false };
}
export function unirse(s, yo) {   // devuelve un texto de error o null
  if (s.j.some((p) => p.id === yo.id)) return null;
  if (s.fase !== "sala") return "Esta partida ya ha empezado.";
  if (s.j.length >= MAX_J) return "La sala está llena (máximo 4).";
  if (s.j.some((p) => p.ficha === yo.ficha)) return "Esa ficha ya la tiene otro jugador. Elige otra.";
  s.j.push(jugadorNuevo(yo, s.j.length));
  return null;
}
export function empezar(s, rnd = Math.random) {
  if (s.fase !== "sala" || s.j.length < 2) return;
  s.fase = "juego"; s.turno = Math.floor(rnd() * s.j.length); s.puedeTirar = true; s.dobles = 0;
  s.mazos = { sorpresa: barajar(CARTAS.sorpresa.length, rnd), cofre: barajar(CARTAS.cofre.length, rnd) };
  evento(s, { tipo: "inicio", j: s.turno });
}

/* ---------- utilidades ---------- */
function evento(s, e) { s.n++; s.ev.push({ ...e, n: s.n }); if (s.ev.length > 60) s.ev.splice(0, s.ev.length - 60); }
const actual = (s) => s.j[s.turno];
export const propiedadesDe = (s, k) => Object.keys(s.dueno).filter((i) => s.dueno[i] === k).map(Number).sort((a, b) => a - b);
export const grupoCompleto = (s, i, k) => GRUPOS[grupoDe(i)].every((x) => s.dueno[x] === k);
export const nivel = (s, i) => (s.casas && s.casas[i]) || 0;
const valorVentaCasas = (i, n) => n * precioCasa(i) / 2;   // vender al banco devuelve la mitad (el hotel cuenta como 5 compras)
export const patrimonioLiquido = (s, k) => s.j[k].dinero + propiedadesDe(s, k).reduce((a, i) => a + valorVentaCasas(i, nivel(s, i)) + (s.hip[i] ? 0 : valorHipoteca(i)), 0);
export function enBanco(s) {   // casas y hoteles que le quedan al banco
  let c = 0, h = 0; Object.values(s.casas || {}).forEach((n) => { if (n === HOTEL) h++; else c += n; });
  return { casas: CASAS_BANCO - c, hoteles: HOTELES_BANCO - h };
}
export const grupoConCasas = (s, g) => (GRUPOS[g] || []).some((i) => nivel(s, i) > 0);
export const puedeConstruirGrupo = (s, k, g) => COLORES.includes(g) && GRUPOS[g].every((i) => s.dueno[i] === k && !s.hip[i]);
// quién puede actuar ahora (para la interfaz y para validar)
export const quienActua = (s) => (s.fase !== "juego" ? -1 : s.pendiente && s.pendiente.tipo === "deuda" ? s.pendiente.de : s.turno);

export function alquiler(s, i, suma, mod = {}) {
  const k = s.dueno[i], g = grupoDe(i);
  if (k == null || s.hip[i]) return 0;
  if (g === "transporte") { const n = GRUPOS.transporte.filter((x) => s.dueno[x] === k).length; return ALQ_TRANSPORTE[n - 1] * (mod.doble ? 2 : 1); }
  if (g === "servicio") return suma * (mod.x10 || grupoCompleto(s, i, k) ? 10 : 4);
  const n = nivel(s, i);
  if (n > 0) return ALQ[i][n];
  return ALQ[i][0] * (grupoCompleto(s, i, k) ? 2 : 1);   // alquiler doble con el grupo completo y sin casas
}
// por qué se cobra ese alquiler (para el aviso)
export function detalleAlquiler(s, i, suma, mod = {}) {
  const k = s.dueno[i], g = grupoDe(i);
  if (g === "transporte") return { tipo: "t", n: GRUPOS.transporte.filter((x) => s.dueno[x] === k).length, doble: !!mod.doble };
  if (g === "servicio") return { tipo: "s", mult: mod.x10 || grupoCompleto(s, i, k) ? 10 : 4, suma };
  return { tipo: "c", nivel: nivel(s, i), completo: grupoCompleto(s, i, k) };
}

/* ---------- pagos, deudas y bancarrota ---------- */
// mueve dinero; a = índice de quien cobra o null (banco). Si no hay efectivo:
// - si puede hipotecar lo suficiente → queda una deuda pendiente (hipotecar y pagar, o declararse en bancarrota)
// - si ni así llega → bancarrota directa.
function pagar(s, de, a, x, motivo, luego, det) {
  const p = s.j[de];
  if (p.dinero >= x) { p.dinero -= x; if (a != null) s.j[a].dinero += x; evento(s, { tipo: "pago", de, a, x, motivo, det }); return true; }
  if (patrimonioLiquido(s, de) >= x) {
    s.pendiente = { tipo: "deuda", de, a, x, motivo, luego: luego || null, det: det || null };
    evento(s, { tipo: "deuda", de, a, x, motivo, det });
    return false;
  }
  quebrar(s, de, a);
  return false;
}
function quebrar(s, k, acreedor) {
  const p = s.j[k]; s.casas = s.casas || {};
  propiedadesDe(s, k).forEach((i) => { const n = nivel(s, i); if (n) { p.dinero += valorVentaCasas(i, n); delete s.casas[i]; } });
  if (acreedor != null && p.dinero > 0) s.j[acreedor].dinero += p.dinero;
  p.quiebra = true; p.enGate = false; p.dinero = 0;
  propiedadesDe(s, k).forEach((i) => { if (acreedor != null) s.dueno[i] = acreedor; else { delete s.dueno[i]; delete s.hip[i]; } });
  p.pases.forEach((c) => s.mazos[c.mazo].push(c.idx)); p.pases = [];
  evento(s, { tipo: "quiebra", j: k, a: acreedor });
  if (s.pendiente && s.pendiente.de === k) s.pendiente = null;
  if (s.oferta && (s.oferta.de === k || s.oferta.a === k)) s.oferta = null;
  const vivos = s.j.filter((x) => !x.quiebra);
  if (vivos.length === 1) { s.fase = "fin"; s.ganador = s.j.indexOf(vivos[0]); s.pendiente = null; evento(s, { tipo: "fin", j: s.ganador }); return; }
  if (k === s.turno) { s.pendiente = null; s.puedeTirar = false; pasarTurno(s); }
}

export function hipotecar(s, k, i) {
  if (quienActua(s) !== k || s.dueno[i] !== k || s.hip[i]) return;
  if (grupoConCasas(s, grupoDe(i))) return;   // primero hay que vender las casas del grupo
  s.hip[i] = true; s.j[k].dinero += valorHipoteca(i);
  evento(s, { tipo: "hipoteca", j: k, c: i, x: valorHipoteca(i) });
}
export function deshipotecar(s, k, i) {
  if (quienActua(s) !== k || s.dueno[i] !== k || !s.hip[i] || s.j[k].dinero < costeDeshipotecar(i)) return;
  if (s.pendiente && s.pendiente.tipo === "deuda") return;
  delete s.hip[i]; s.j[k].dinero -= costeDeshipotecar(i);
  evento(s, { tipo: "deshipoteca", j: k, c: i, x: costeDeshipotecar(i) });
}
export function pagarDeuda(s) {
  const d = s.pendiente; if (!d || d.tipo !== "deuda") return;
  const p = s.j[d.de]; if (p.dinero < d.x) return;
  s.pendiente = null;
  if (d.motivo === "carta:reparto") {   // "paga $50 a cada jugador"
    const otros = s.j.map((o, k) => k).filter((k) => k !== d.de && !s.j[k].quiebra), parte = d.x / otros.length;
    otros.forEach((k) => { p.dinero -= parte; s.j[k].dinero += parte; evento(s, { tipo: "pago", de: d.de, a: k, x: parte, motivo: "carta" }); });
  } else {
    p.dinero -= d.x; if (d.a != null) s.j[d.a].dinero += d.x;
    evento(s, { tipo: "pago", de: d.de, a: d.a, x: d.x, motivo: d.motivo, det: d.det });
  }
  if (d.luego && d.luego.mover) mover(s, d.luego.mover, d.luego.mover);
}
export function bancarrota(s) {
  const d = s.pendiente; if (!d || d.tipo !== "deuda") return;
  quebrar(s, d.de, d.a);
}

/* ---------- movimiento ---------- */
// mod.carta: el movimiento lo provoca una tarjeta (caer en la Salida así NO paga doble)
function mover(s, pasos, suma, mod) {
  const p = actual(s), ruta = [];
  let pos = p.pos, cobra = 0;
  for (let k = 0; k < Math.abs(pasos); k++) { pos = (pos + (pasos > 0 ? 1 : N - 1)) % N; ruta.push(pos); if (pos === 0 && pasos > 0) cobra++; }
  p.pos = pos; evento(s, { tipo: "mov", j: s.turno, ruta });
  if (cobra) {
    const doble = pos === 0 && pasos > 0 && !(mod && mod.carta);   // caer justo en la Salida con los dados: cobra el doble
    const x = SALIDA * cobra + (doble ? SALIDA : 0);
    p.dinero += x; evento(s, { tipo: "salida", j: s.turno, x, doble });
  }
  caer(s, suma, mod);
}
const irA = (s, destino, suma, mod) => mover(s, (destino - actual(s).pos + N) % N, suma, mod);
function alGate(s, motivo) {
  const p = actual(s); p.pos = GATE; p.enGate = true; p.intentos = 0; s.dobles = 0; s.puedeTirar = false;
  evento(s, { tipo: "gate", j: s.turno, motivo });
}

function caer(s, suma, mod = {}) {
  const p = actual(s), i = p.pos, c = C[i];
  if (i === 30) return alGate(s, "aeropuerto");
  if (c.paga) return void pagar(s, s.turno, null, c.paga, c.n);
  if (c.t === "suerte" || c.t === "cofre") return robar(s, c.t === "suerte" ? "sorpresa" : "cofre", suma);
  if (!esComprable(i)) return;
  const d = s.dueno[i];
  if (d == null) { s.pendiente = { tipo: "comprar", c: i }; return; }
  if (d === s.turno) return;
  if (s.hip[i]) { evento(s, { tipo: "hipotecada", j: s.turno, c: i }); return; }
  pagar(s, s.turno, d, alquiler(s, i, suma, mod), "alquiler:" + i, null, detalleAlquiler(s, i, suma, mod));
}

function robar(s, mazo, suma) {
  // partidas guardadas con otra versión del mazo: se vuelve a barajar
  if (s.mazos[mazo].some((x) => !CARTAS[mazo][x])) s.mazos[mazo] = barajar(CARTAS[mazo].length, Math.random).filter((x) => !s.j.some((o) => o.pases.some((c) => c.mazo === mazo && c.idx === x)));
  const m = s.mazos[mazo], idx = m.shift(), carta = CARTAS[mazo][idx], p = actual(s);
  if (!carta.libre) m.push(idx);   // el pase de salir del gate se lo queda el jugador
  evento(s, { tipo: "carta", mazo, idx, j: s.turno });
  if (carta.libre) { p.pases.push({ mazo, idx }); return; }
  if (carta.gate) return alGate(s, "carta");
  if (carta.x > 0) { p.dinero += carta.x; evento(s, { tipo: "pago", de: null, a: s.turno, x: carta.x, motivo: "carta" }); return; }
  if (carta.x < 0) return void pagar(s, s.turno, null, -carta.x, "carta");
  if (carta.cada > 0) {
    // cada jugador paga al de turno; si alguien no tiene efectivo, el banco hipoteca por él lo necesario
    s.j.forEach((o, k) => {
      if (k === s.turno || o.quiebra || s.fase !== "juego") return;
      if (o.dinero < carta.cada) autoHipotecar(s, k, carta.cada);
      if (o.dinero >= carta.cada) pagar(s, k, s.turno, carta.cada, "carta"); else quebrar(s, k, s.turno);
    });
    return;
  }
  if (carta.cada < 0) {
    const otros = s.j.map((o, k) => k).filter((k) => k !== s.turno && !s.j[k].quiebra);
    const total = -carta.cada * otros.length;
    if (p.dinero >= total) { otros.forEach((k) => pagar(s, s.turno, k, -carta.cada, "carta")); return; }
    return void pagar(s, s.turno, null, total, "carta:reparto");   // deuda con "todos": al pagarla se reparte
  }
  if (carta.rep) {   // reparaciones: por cada casa y cada hotel propios
    let casas = 0, hoteles = 0;
    propiedadesDe(s, s.turno).forEach((i) => { const n = nivel(s, i); if (n === HOTEL) hoteles++; else casas += n; });
    const total = casas * carta.rep[0] + hoteles * carta.rep[1];
    if (!total) { evento(s, { tipo: "reparaciones", j: s.turno, casas, hoteles, x: 0 }); return; }
    evento(s, { tipo: "reparaciones", j: s.turno, casas, hoteles, x: total });
    return void pagar(s, s.turno, null, total, "reparaciones");
  }
  if (carta.salida400) {   // a la Salida y cobra $400 en total (no 600)
    const antes = p.dinero; irA(s, 0, suma, { carta: true });
    const falta = 400 - (p.dinero - antes); if (falta > 0) { p.dinero += falta; evento(s, { tipo: "pago", de: null, a: s.turno, x: falta, motivo: "carta" }); }
    return;
  }
  if (carta.ir != null) return irA(s, carta.ir, suma, { carta: true });
  if (carta.atras) return mover(s, -carta.atras, suma, { carta: true });
  if (carta.transporte || carta.servicio) {
    const lista = GRUPOS[carta.transporte ? "transporte" : "servicio"]; let x = p.pos;
    do { x = (x + 1) % N; } while (!lista.includes(x));
    return irA(s, x, suma, carta.transporte ? { doble: true, carta: true } : { x10: true, carta: true });
  }
}
function autoHipotecar(s, k, x) {
  s.casas = s.casas || {};
  // primero vende casas (de la más alta, para mantener la construcción pareja), luego hipoteca
  for (let seguir = true; seguir && s.j[k].dinero < x;) {
    seguir = false;
    const conCasas = propiedadesDe(s, k).filter((i) => nivel(s, i) > 0).sort((a, b) => nivel(s, b) - nivel(s, a));
    if (conCasas.length) { const i = conCasas[0], n = nivel(s, i); s.casas[i] = n - 1; if (!s.casas[i]) delete s.casas[i]; s.j[k].dinero += precioCasa(i) / 2;
      evento(s, { tipo: "obras", j: k, cambios: [[i, n, n - 1]], x: -precioCasa(i) / 2 }); seguir = true; }
  }
  for (const i of propiedadesDe(s, k)) { if (s.j[k].dinero >= x) break; if (!s.hip[i]) { s.hip[i] = true; s.j[k].dinero += valorHipoteca(i); evento(s, { tipo: "hipoteca", j: k, c: i, x: valorHipoteca(i) }); } }
}

/* ---------- acciones del jugador de turno ---------- */
export function tirar(s, d1, d2) {
  if (s.fase !== "juego" || !s.puedeTirar || s.pendiente) return;
  const p = actual(s), suma = d1 + d2, dobles = d1 === d2, yo = s.turno;
  s.dados = [d1, d2]; evento(s, { tipo: "dados", j: s.turno, d: [d1, d2] });

  if (p.enGate) {
    s.puedeTirar = false;
    if (dobles) { p.enGate = false; p.intentos = 0; evento(s, { tipo: "saleGate", j: yo, como: "dobles" }); return mover(s, suma, suma); }
    p.intentos++;
    if (p.intentos >= 3) {   // tercer turno: paga $50 obligatorio y sale
      p.enGate = false; p.intentos = 0; evento(s, { tipo: "saleGate", j: yo, como: "tercer" });
      if (pagar(s, yo, null, MULTA_GATE, "gate", { mover: suma })) mover(s, suma, suma);
      return;
    }
    evento(s, { tipo: "sigueGate", j: yo, intentos: p.intentos });
    return;
  }

  if (dobles) {
    s.dobles++;
    if (s.dobles >= 3) return alGate(s, "dobles");
  } else s.dobles = 0;
  s.puedeTirar = dobles;
  mover(s, suma, suma);
  if (s.turno === yo && p.enGate) s.puedeTirar = false;
}

export function comprar(s) {
  const pe = s.pendiente; if (!pe || pe.tipo !== "comprar") return;
  const p = actual(s), precio = PRECIO[pe.c];
  if (p.dinero < precio) return;
  p.dinero -= precio; s.dueno[pe.c] = s.turno; s.pendiente = null;
  evento(s, { tipo: "compra", j: s.turno, c: pe.c, x: precio });
}
export function noComprar(s) {   // sin subastas: la casilla se queda en el banco
  const pe = s.pendiente; if (!pe || pe.tipo !== "comprar") return;
  s.pendiente = null; evento(s, { tipo: "noCompra", j: s.turno, c: pe.c });
}
export function pagarGate(s) {
  const p = actual(s); if (!p.enGate || !s.puedeTirar || s.pendiente || p.dinero < MULTA_GATE) return;
  p.enGate = false; p.intentos = 0; p.dinero -= MULTA_GATE;
  evento(s, { tipo: "pago", de: s.turno, a: null, x: MULTA_GATE, motivo: "gate" });
  evento(s, { tipo: "saleGate", j: s.turno, como: "paga" });
}
export function usarPase(s) {
  const p = actual(s); if (!p.enGate || !s.puedeTirar || s.pendiente || !p.pases.length) return;
  const c = p.pases.pop(); s.mazos[c.mazo].push(c.idx);
  p.enGate = false; p.intentos = 0;
  evento(s, { tipo: "saleGate", j: s.turno, como: "pase" });
}
function pasarTurno(s) {
  s.dobles = 0;
  let k = s.turno; do { k = (k + 1) % s.j.length; } while (s.j[k].quiebra);
  s.turno = k; s.puedeTirar = true; s.dados = null;
  evento(s, { tipo: "turno", j: k });
}
export function terminarTurno(s) {
  if (s.fase !== "juego" || s.pendiente || s.puedeTirar) return;
  pasarTurno(s);
}

/* ---------- casas y hoteles ---------- */
// plan = { casilla: nivel nuevo (0–5) } para las casillas de UN grupo. Devuelve { coste, error }.
export function evaluarObras(s, k, g, plan) {
  if (!COLORES.includes(g)) return { error: "Aquí no se construye." };
  const ids = GRUPOS[g];
  if (!ids.every((i) => s.dueno[i] === k)) return { error: "Necesitas el grupo completo." };
  const nuevo = ids.map((i) => (plan[i] != null ? plan[i] : nivel(s, i)));
  if (nuevo.some((n) => !Number.isInteger(n) || n < 0 || n > HOTEL)) return { error: "Nivel no válido." };
  if (Math.max(...nuevo) - Math.min(...nuevo) > 1) return { error: "Construcción pareja: máximo 1 casa de diferencia en el grupo." };
  let coste = 0, sube = false;
  ids.forEach((i, x) => { const d = nuevo[x] - nivel(s, i); if (d > 0) { coste += d * precioCasa(i); sube = true; } else coste += d * precioCasa(i) / 2; });
  if (sube && ids.some((i) => s.hip[i])) return { error: "No se construye con propiedades hipotecadas en el grupo." };
  // límite del banco con el resultado final
  const prueba = { ...s.casas }; ids.forEach((i, x) => { if (nuevo[x]) prueba[i] = nuevo[x]; else delete prueba[i]; });
  const b = enBanco({ casas: prueba });
  if (sube && b.casas < 0) return { coste, error: "El banco no tiene más casas." };
  if (sube && b.hoteles < 0) return { coste, error: "El banco no tiene más hoteles." };
  return { coste, sube, nuevo };
}
export function obras(s, k, g, plan) {
  if (quienActua(s) !== k) return;
  s.casas = s.casas || {};
  const deuda = s.pendiente && s.pendiente.tipo === "deuda";
  const r = evaluarObras(s, k, g, plan);
  if (r.error || (deuda && r.sube) || r.coste > s.j[k].dinero) return;
  const cambios = [];
  GRUPOS[g].forEach((i, x) => { const a = nivel(s, i), n = r.nuevo[x]; if (a !== n) { cambios.push([i, a, n]); if (n) s.casas[i] = n; else delete s.casas[i]; } });
  if (!cambios.length) return;
  s.j[k].dinero -= r.coste;
  evento(s, { tipo: "obras", j: k, cambios, x: r.coste });
}

/* ---------- intercambios ----------
   oferta = { de, a, dar: { props: [casillas], dinero, pases }, pedir: { props, dinero, pases } }
   Cualquier jugador puede proponer (una oferta a la vez); solo el destinatario acepta o rechaza. */
const ladoVacio = (l) => !l.props.length && !l.dinero && !l.pases;
function limpiarLado(l) {
  return { props: [...new Set((l && l.props) || [])].map(Number).filter((i) => esComprable(i)).sort((a, b) => a - b),
    dinero: Math.max(0, Math.floor(+((l && l.dinero) || 0)) || 0), pases: Math.max(0, Math.floor(+((l && l.pases) || 0)) || 0) };
}
export function validarTrato(s, de, a, dar, pedir) {
  if (s.fase !== "juego") return "La partida no está en juego.";
  if (de === a || !s.j[de] || !s.j[a] || s.j[de].quiebra || s.j[a].quiebra) return "Jugadores no válidos.";
  if (ladoVacio(dar) && ladoVacio(pedir)) return "La oferta está vacía.";
  for (const [k, l] of [[de, dar], [a, pedir]]) {
    const p = s.j[k];
    for (const i of l.props) {
      if (s.dueno[i] !== k) return `${C[i].n} ya no es de ${p.nombre}.`;
      if (grupoConCasas(s, grupoDe(i))) return `Hay casas en el grupo de ${C[i].n}: hay que venderlas antes.`;
    }
    if (l.dinero > p.dinero) return `${p.nombre} no tiene ${"$" + l.dinero}.`;
    if (l.pases > p.pases.length) return `${p.nombre} no tiene tantos pases.`;
  }
  return null;
}
export function proponer(s, de, a, dar, pedir) {
  if (s.oferta) return "Ya hay una oferta pendiente.";
  dar = limpiarLado(dar); pedir = limpiarLado(pedir);
  const err = validarTrato(s, de, a, dar, pedir); if (err) return err;
  s.oferta = { de, a, dar, pedir, n: s.n + 1 };
  evento(s, { tipo: "oferta", de, a });
  return null;
}
export function cancelarOferta(s, k) {
  if (!s.oferta || s.oferta.de !== k) return;
  const { de, a } = s.oferta; s.oferta = null; evento(s, { tipo: "ofertaCancelada", de, a });
}
export function responderOferta(s, k, acepta) {
  const o = s.oferta; if (!o || o.a !== k) return;
  s.oferta = null;
  if (!acepta) { evento(s, { tipo: "rechazo", de: o.de, a: o.a }); return; }
  const err = validarTrato(s, o.de, o.a, o.dar, o.pedir);
  if (err) { evento(s, { tipo: "rechazo", de: o.de, a: o.a, motivo: err }); return; }
  const mover1 = (desde, hacia, l) => {
    l.props.forEach((i) => (s.dueno[i] = hacia));
    s.j[desde].dinero -= l.dinero; s.j[hacia].dinero += l.dinero;
    for (let x = 0; x < l.pases; x++) s.j[hacia].pases.push(s.j[desde].pases.pop());
  };
  mover1(o.de, o.a, o.dar); mover1(o.a, o.de, o.pedir);
  evento(s, { tipo: "trato", de: o.de, a: o.a, dar: o.dar, pedir: o.pedir });
}
