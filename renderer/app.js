/* ============================================================
   Ancla — sesión de 3 minutos
   Orbe vivo (canvas, luz aditiva) · frases · pad sonoro · Esc
   ============================================================ */

'use strict';

// -------------------------------------------------- constantes

const INTERVALO_FRASE = 24; // segundos entre frases
const CIERRE_MS = 8000;

const TECNICAS = {
  '4-4-4': {
    color: [159, 216, 203], // jade: ritmo simétrico, foco
    patron: [
      { fase: 'inhala', texto: 'inhala', dur: 4 },
      { fase: 'sosten', texto: 'sostén', dur: 4 },
      { fase: 'exhala', texto: 'exhala', dur: 4 },
    ],
  },
  '4-4-6': {
    color: [228, 199, 155], // ámbar: exhalación larga, calma profunda
    patron: [
      { fase: 'inhala', texto: 'inhala', dur: 4 },
      { fase: 'sosten', texto: 'sostén', dur: 4 },
      { fase: 'exhala', texto: 'exhala', dur: 6 },
    ],
  },
};

// ============================================================
// ÁNIMO · dos ejes, no una lista
// ============================================================
//
// Sentirse mal y acelerado no es lo mismo que sentirse mal y apagado: son
// estados opuestos que piden cosas opuestas —descargar en un caso, activar
// en el otro— y una sola barra de "nada a mal" los confunde.
//
// Eje horizontal: mal (-1) ↔ bien (+1)
// Eje vertical:   apagado (-1) ↔ acelerado (+1)
//
// Y aparte, si hay un pensamiento fijo dando vueltas: eso no es un
// sentimiento sino algo que hace la cabeza, y es lo que decide entre mover
// el cuerpo y examinar el pensamiento.

const ZONAS = {
  agitado: { suave: 'Un poco agitado', fuerte: 'Muy agitado' },
  bajoneado: { suave: 'Algo bajoneado', fuerte: 'Muy bajoneado' },
  calma: { suave: 'Bastante tranquilo', fuerte: 'En calma' },
  energia: { suave: 'Con algo de energía', fuerte: 'Con harta energía' },
};

function zonaDe(valencia, activacion) {
  if (valencia < 0) return activacion >= 0 ? 'agitado' : 'bajoneado';
  return activacion >= 0 ? 'energia' : 'calma';
}

// Qué tan lejos del centro está el punto. Gradúa lo que se propone: cerca del
// medio basta poco, en el borde conviene algo más largo o más fuerte.
function intensidadDe(valencia, activacion) {
  return Math.min(1, Math.hypot(valencia, activacion));
}

function leerAnimo(valencia, activacion) {
  const i = intensidadDe(valencia, activacion);
  if (i < 0.2) return 'Más o menos neutro';
  const z = ZONAS[zonaDe(valencia, activacion)];
  return i < 0.62 ? z.suave : z.fuerte;
}

// Tipos de las últimas entradas, más reciente primero. Lo llena
// pintarEstadisticas al volver al inicio.
let ultimosTipos = [];

const TIPO_DE = { respirar: 'sesion', registro: 'registro', movimiento: 'movimiento' };

// Las dos zonas de valencia negativa llevan a movimiento, así que sin esto la
// app propone lo mismo una y otra vez. Dos veces seguidas es señal; tres es
// una app que no está mirando.
function vieneRepitiendo(herramienta) {
  const t = TIPO_DE[herramienta];
  return ultimosTipos.length >= 2 && ultimosTipos[0] === t && ultimosTipos[1] === t;
}

// Traduce el punto (y el pensamiento) en una sola propuesta con su razón.
function propuestaBase(est) {
  const { valencia, activacion, rumiando } = est;
  const zona = zonaDe(valencia, activacion);
  const i = intensidadDe(valencia, activacion);
  const eco = rumiando
    ? `${leerAnimo(valencia, activacion)}, con algo dando vueltas.`
    : `${leerAnimo(valencia, activacion)}.`;

  // Un pensamiento concreto manda sobre el estado del cuerpo: es lo único
  // que ninguna de las otras dos herramientas toca.
  if (rumiando) {
    return {
      eco,
      herramienta: 'registro',
      titulo: 'Un registro exprés',
      razon:
        'Respirar baja la activación del cuerpo y moverse la quema, pero ninguna de las dos discute con el pensamiento. Para eso hay que sacarlo de la cabeza y verlo escrito.',
      tecnica: '4-4-4',
      duracion: 180,
    };
  }

  if (zona === 'agitado') {
    const fuerte = i > 0.6;
    return {
      eco,
      herramienta: 'movimiento',
      movimiento: fuerte ? 'flexiones' : 'saltos',
      titulo: fuerte ? '10 flexiones' : '30 saltos',
      razon:
        'El cuerpo está cargado y no hay un pensamiento al que agarrarse. Quemar esa activación baja más rápido que intentar calmarla quedándose quieto.',
      tecnica: '4-4-6',
      duracion: fuerte ? 300 : 180,
    };
  }

  if (zona === 'bajoneado') {
    // A propósito lo más liviano, y más liviano mientras peor esté: acá la
    // barrera no es la energía sino arrancar. Proponer diez flexiones a
    // alguien sin ganas es una forma segura de que no haga nada.
    return {
      eco,
      herramienta: 'movimiento',
      movimiento: 'saltos',
      titulo: '30 saltos',
      razon:
        'Las ganas no vienen antes de moverse: vienen después. Es corto a propósito — lo que cuesta acá es empezar, no aguantar.',
      tecnica: '4-4-6',
      duracion: 180,
    };
  }

  if (zona === 'calma') {
    return {
      eco,
      herramienta: 'respirar',
      titulo: i < 0.35 ? '1 minuto de 4 · 4 · 4' : '3 minutos de 4 · 4 · 6',
      razon: 'Estás bien. Un rato corto para asentarlo antes de seguir.',
      tecnica: i < 0.35 ? '4-4-4' : '4-4-6',
      duracion: i < 0.35 ? 60 : 180,
    };
  }

  // energía: no hay nada que arreglar, pero bajar un cambio ayuda a enfocar.
  return {
    eco,
    herramienta: 'respirar',
    titulo: '1 minuto de 4 · 4 · 6',
    razon:
      'Estás con energía y eso está bien. Un ritmo lento por si quieres bajar un cambio antes de volver.',
    tecnica: '4-4-6',
    duracion: 60,
  };
}

// Con qué reemplazar una herramienta que ya se repitió dos veces seguidas.
const ALTERNATIVA = {
  movimiento: {
    herramienta: 'respirar',
    titulo: '3 minutos de 4 · 4 · 6',
    razon:
      'Moverte te ha estado funcionando, pero conviene tener más de una salida: la que sirve siempre deja de servir el día que no puedes usarla. Prueba con la exhalación larga esta vez.',
    tecnica: '4-4-6',
    duracion: 180,
  },
  respirar: {
    herramienta: 'movimiento',
    movimiento: 'saltos',
    titulo: '30 saltos',
    razon:
      'Llevas dos respiraciones seguidas. Si no terminan de bajarte, quemar la activación por el cuerpo trabaja distinto.',
    tecnica: '4-4-6',
    duracion: 180,
  },
  registro: {
    herramienta: 'respirar',
    titulo: '3 minutos de 4 · 4 · 6',
    razon:
      'Dos registros seguidos: a veces el pensamiento ya está examinado y lo que queda es bajar el cuerpo.',
    tecnica: '4-4-6',
    duracion: 180,
  },
};

function calcularPropuesta(est) {
  const base = propuestaBase(est);
  if (!vieneRepitiendo(base.herramienta)) return base;
  // Se conserva el eco: lo que cambia es la propuesta, no la lectura del ánimo.
  return { ...ALTERNATIVA[base.herramienta], eco: base.eco };
}

let respiracionActual = TECNICAS['4-4-6'].patron;
let cicloActual = respiracionActual.reduce((s, f) => s + f.dur, 0);
let duracionSesion = 180;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// -------------------------------------------------- estado

let tecnicaElegida = '4-4-6';
let estrenandoAcorde = false; // el primer ciclo no avanza la progresión
let color = TECNICAS['4-4-6'].color;
let sesionInicio = 0;
let enSesion = false;
let cerrando = false;
let cierreInicio = 0;
let frases = [];
let fraseIdx = 0;
let ultimaFrase = -Infinity;

// -------------------------------------------------- DOM

const $ = (s) => document.querySelector(s);
const elSelector = $('#selector');
const elSesion = $('#sesion');
const elCierre = $('#cierre');
const elFrase = $('#frase');
const elCue = $('#cue-texto');
const elBarra = $('#progreso-barra');
const elInicio = $('#inicio');

const elRegistro = $('#registro');
const elMovimiento = $('#movimiento');
const elPasoAnimo = $('#paso-animo');
const elPasoConfig = $('#paso-config');
const elPropuestaEco = $('#propuesta-eco');
const elPropuestaTitulo = $('#propuesta-titulo');
const elPropuestaRazon = $('#propuesta-razon');
const elRazon = $('#config-razon');
const elBtnComenzar = $('#btn-comenzar');
const elSliderSilencio = $('#slider-silencio');
const elSliderSilencioValor = $('#slider-silencio-valor');

// ============================================================
// PANTALLAS · un solo lugar donde se cambia de etapa
// ============================================================
//
// El flag de "modo escritura" NO se guarda en una variable: si queda pegado
// en true, Esc deja de cerrar la app y esta ventana —kiosco, alwaysOnTop
// nivel screen-saver— tapa todos los monitores sin salida visible. Se deriva
// del DOM, que se reescribe entero en cada transición y por eso no se pega.

const PANTALLAS = {
  inicio: { el: elInicio, escribiendo: false },
  ajustes: { el: $('#ajustes'), escribiendo: false },
  selector: { el: elSelector, escribiendo: false },
  sesion: { el: elSesion, escribiendo: false },
  cierre: { el: elCierre, escribiendo: false },
  registro: { el: elRegistro, escribiendo: true },
  // No se escribe, pero igual va marcada: mantener Esc apretado a mitad de
  // una plancha no puede cerrar la app.
  movimiento: { el: elMovimiento, escribiendo: true },
};

function activarPantalla(nombre) {
  const destino = PANTALLAS[nombre];
  if (!destino) return;
  Object.values(PANTALLAS).forEach((p) => p.el.classList.remove('activa'));
  destino.el.classList.add('activa');
  document.body.classList.toggle('escribiendo', destino.escribiendo);
}

// --acento lo escribía solo iniciarSesion, así que entrar al registro sin
// pasar por una sesión dejaba el color en lo que quedó de la vez anterior.
function aplicarAcento(rgb) {
  document.documentElement.style.setProperty('--acento', `rgb(${rgb.join(',')})`);
  document.documentElement.style.setProperty('--acento-rgb', rgb.join(','));
}

// Los acentos salen del tema, no de números escritos a mano: si no, cambiar de
// tema dejaría el orbe del color del tema anterior.
function rgbDelTema(nombre) {
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(`--${nombre}-rgb`)
    .trim();
  const p = v.split(',').map((n) => Number(n.trim()));
  return p.length === 3 && p.every(Number.isFinite) ? p : [159, 216, 203];
}

function colorDelTema(nombre) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${nombre}`).trim();
}

// El fondo del canvas se cacheaba mal: leer getComputedStyle tres veces por
// frame son 180 llamadas por segundo. Se lee sólo al cambiar de tema, y de
// paso el fondo puede transicionar en vez de saltar de golpe.
const CAPAS_FONDO = ['fondo-alto', 'fondo-medio', 'fondo-bajo'];
let fondoActual = null;
let fondoDestino = null;

function hexARgb(hex) {
  const h = hex.replace('#', '').trim();
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const v = parseInt(n, 16);
  return Number.isFinite(v) ? [(v >> 16) & 255, (v >> 8) & 255, v & 255] : [8, 12, 20];
}

function refrescarColoresTema() {
  fondoDestino = CAPAS_FONDO.map((n) => hexARgb(colorDelTema(n)));
  // La primera vez no hay de dónde venir: se entra ya en el color final.
  if (!fondoActual) fondoActual = fondoDestino.map((c) => [...c]);
}

// Acerca el fondo al del tema nuevo. dt en segundos; ~0.6 s de recorrido.
function acercarFondo(dt) {
  if (!fondoActual || !fondoDestino) refrescarColoresTema();
  const k = Math.min(1, dt / 0.6);
  for (let c = 0; c < fondoActual.length; c++) {
    for (let i = 0; i < 3; i++) {
      fondoActual[c][i] += (fondoDestino[c][i] - fondoActual[c][i]) * k;
    }
  }
}

const aCss = (c) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;

// ============================================================
// RESPIRACIÓN · 0 (exhalado) → 1 (inhalado)
// ============================================================

function faseActual(t) {
  const tc = ((t % cicloActual) + cicloActual) % cicloActual;
  let acc = 0;
  for (const f of respiracionActual) {
    if (tc < acc + f.dur) return { ...f, local: (tc - acc) / f.dur };
    acc += f.dur;
  }
  return { ...respiracionActual[0], local: 0 };
}

const easeInOut = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);

function nivelRespiracion(t) {
  const f = faseActual(t);
  if (f.fase === 'inhala') return easeInOut(f.local);
  if (f.fase === 'sosten') return 1;
  return 1 - easeInOut(f.local); // exhala
}

// ============================================================
// CANVAS · cielo completo
//   fondo → estrellas → aurora → halo/orbe (aditivo) → motas
// ============================================================

const canvas = $('#cielo');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, DPR = 1;
let motas = [];
let estrellas = [];
let ondas = []; // ondas de fase (inhala contrae · exhala expande)

function redimensionar() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  crearMotas();
  crearEstrellas();
}

function crearMotas() {
  const n = reduceMotion ? 0 : Math.round((W * H) / 14000);
  motas = Array.from({ length: n }, () => {
    const z = 0.3 + Math.random() * 0.7; // profundidad: lejos → cerca
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      z,
      r: (0.4 + Math.random() * 1.5) * z,
      v: (0.05 + Math.random() * 0.2) * z,   // ascenso
      vr: 0,                                  // velocidad radial (respiración)
      sway: Math.random() * Math.PI * 2,
      swayV: 0.002 + Math.random() * 0.004,
      a: (0.05 + Math.random() * 0.3) * z,
      tw: Math.random() * Math.PI * 2,
    };
  });
}

function crearEstrellas() {
  const n = Math.round(W / 14);
  estrellas = Array.from({ length: n }, () => ({
    x: Math.random() * W,
    y: Math.random() * H * 0.55,
    r: 0.3 + Math.random() * 0.9,
    a: 0.04 + Math.random() * 0.18,
    tw: Math.random() * Math.PI * 2,
    twV: 0.15 + Math.random() * 0.5,
  }));
}

window.addEventListener('resize', redimensionar);
redimensionar();

// --- ruido orgánico barato para el borde del orbe
function ondulacion(theta, t) {
  return (
    0.007 * Math.sin(3 * theta + t * 0.33) +
    0.005 * Math.sin(5 * theta - t * 0.21) +
    0.003 * Math.sin(8 * theta + t * 0.12)
  );
}

// --- aurora: cintas de luz lentísimas en el tercio superior
function dibujarAurora(t, cr, cg, cb, alfaGlobal) {
  const bandas = [
    { y0: H * 0.16, amp: 26, esp: 55, vel: 0.05, fase: 0, a: 0.028 },
    { y0: H * 0.24, amp: 34, esp: 80, vel: 0.032, fase: 2.1, a: 0.02 },
  ];
  ctx.lineCap = 'round';
  for (const b of bandas) {
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, `rgba(${cr},${cg},${cb},0)`);
    grad.addColorStop(0.5, `rgba(${cr},${cg},${cb},${b.a * alfaGlobal})`);
    grad.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.strokeStyle = grad;
    // tres pasadas desplazadas = suavidad sin blur
    for (let capa = 0; capa < 3; capa++) {
      ctx.lineWidth = b.esp * (1 - capa * 0.28);
      ctx.beginPath();
      for (let x = -20; x <= W + 20; x += 16) {
        const y =
          b.y0 +
          capa * 7 +
          b.amp * Math.sin(x * 0.0022 + t * b.vel + b.fase) +
          b.amp * 0.5 * Math.sin(x * 0.0051 - t * b.vel * 0.7 + b.fase);
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
}

// --- dibujo principal

let tPrev = performance.now();
let respiraPrev = 0.5;

function dibujar(now) {
  const dt = Math.min((now - tPrev) / 1000, 0.05);
  tPrev = now;
  const tv = now / 1000; // reloj visual continuo (aurora, borde, focos)
  const ts = (now - sesionInicio) / 1000; // reloj de sesión (respiración)

  // Escribiendo se dibuja el orbe pero no las motas ni la aurora: un canvas
  // de pantalla completa con mezcla aditiva a 60fps durante cuatro minutos de
  // escritura es ventilador y batería justo en un ejercicio de calma.
  const liviano = document.body.classList.contains('escribiendo');

  // respiración: en reposo (selector) el orbe late lento y suave
  const respira = enSesion
    ? nivelRespiracion(ts)
    : 0.5 + 0.22 * Math.sin(now / 3800);
  const dRespira = respira - respiraPrev;
  respiraPrev = respira;

  // disolución al cierre
  let vida = 1;
  let expansion = 0;
  if (cerrando) {
    const p = Math.min((now - cierreInicio) / (CIERRE_MS - 1200), 1);
    vida = 1 - easeInOut(p);
    expansion = easeInOut(p);
  }

  const [cr, cg, cb] = color;

  // ---- fondo
  ctx.globalCompositeOperation = 'source-over';
  const fondo = ctx.createLinearGradient(0, 0, 0, H);
  // Del tema, no escritos a mano: si no, el canvas se queda azul con el tema
  // bosque o brasa y se ve un recuadro que no pertenece.
  acercarFondo(dt);
  fondo.addColorStop(0, aCss(fondoActual[0]));
  fondo.addColorStop(0.6, aCss(fondoActual[1]));
  fondo.addColorStop(1, aCss(fondoActual[2]));
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, W, H);

  // ---- todo lo luminoso, en mezcla aditiva
  ctx.globalCompositeOperation = 'lighter';

  // estrellas
  for (const e of estrellas) {
    e.tw += e.twV * dt;
    const alfa = e.a * (0.45 + 0.55 * Math.sin(e.tw)) * (0.6 + 0.4 * vida);
    ctx.fillStyle = `rgba(220,232,230,${alfa})`;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // aurora
  if (!reduceMotion && !liviano) dibujarAurora(tv, cr, cg, cb, 0.6 + 0.4 * vida);

  // geometría del orbe
  const ox = W / 2;
  const oy = H * 0.52;
  const base = Math.min(W, H) * 0.155;
  const r = base * (0.72 + 0.55 * respira) * (1 + expansion * 0.7);

  // halo exterior amplio
  const halo = ctx.createRadialGradient(ox, oy, r * 0.2, ox, oy, r * 3.2);
  halo.addColorStop(0, `rgba(${cr},${cg},${cb},${(0.09 + 0.08 * respira) * vida})`);
  halo.addColorStop(0.5, `rgba(${cr},${cg},${cb},${0.028 * vida})`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // cuerpo del orbe: capas de luz
  const capas = [
    { rr: r * 1.55, a: 0.045 + 0.05 * respira },
    { rr: r * 1.18, a: 0.09 + 0.07 * respira },
    { rr: r * 0.92, a: 0.15 + 0.1 * respira },
  ];
  for (const c of capas) {
    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, c.rr);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},${c.a * vida})`);
    g.addColorStop(0.75, `rgba(${cr},${cg},${cb},${c.a * 0.35 * vida})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ox, oy, c.rr, 0, Math.PI * 2);
    ctx.fill();
  }

  // luz interna en movimiento: dos focos que giran despacio, en direcciones
  // opuestas, recortados dentro del orbe — la "corriente" del orbe
  if (!reduceMotion) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(ox, oy, r * 0.96, 0, Math.PI * 2);
    ctx.clip();
    const focos = [
      { ang: tv * 0.13, dist: 0.4, rad: 0.85, a: 0.07 },
      { ang: -tv * 0.09 + 2.4, dist: 0.32, rad: 0.7, a: 0.055 },
    ];
    for (const fo of focos) {
      const fx = ox + Math.cos(fo.ang) * r * fo.dist;
      const fy = oy + Math.sin(fo.ang) * r * fo.dist * 0.8;
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, r * fo.rad);
      g.addColorStop(0, `rgba(235,246,243,${fo.a * (0.5 + 0.5 * respira) * vida})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(ox - r, oy - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  // núcleo cálido casi blanco
  const nucleo = ctx.createRadialGradient(ox, oy, 0, ox, oy, r * 0.5);
  nucleo.addColorStop(0, `rgba(240,248,246,${(0.5 + 0.28 * respira) * vida})`);
  nucleo.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = nucleo;
  ctx.beginPath();
  ctx.arc(ox, oy, r * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // borde orgánico: un anillo que ondula apenas, como membrana viva
  ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(0.2 + 0.22 * respira) * vida})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  const SEG = 96;
  for (let i = 0; i <= SEG; i++) {
    const th = (i / SEG) * Math.PI * 2;
    const rr = r * (1 + (reduceMotion ? 0 : ondulacion(th, tv)));
    const x = ox + Math.cos(th) * rr;
    const y = oy + Math.sin(th) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  // ondas de fase: al inhalar, un anillo converge hacia el orbe;
  // al exhalar, un anillo se suelta hacia afuera
  for (let i = ondas.length - 1; i >= 0; i--) {
    const o = ondas[i];
    const p = (now - o.inicio) / o.dur;
    if (p >= 1) {
      ondas.splice(i, 1);
      continue;
    }
    const k = o.desde + (o.hasta - o.desde) * easeInOut(p);
    const alfa = Math.sin(p * Math.PI) * 0.14 * vida;
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alfa})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ox, oy, r * k, 0, Math.PI * 2);
    ctx.stroke();
  }

  // motas: ascienden, parpadean, y respiran contigo —
  // el inhalar las atrae hacia el orbe, el exhalar las suelta
  const tiron = enSesion ? -dRespira * 140 : 0;
  for (const m of liviano ? [] : motas) {
    // atracción/soltura radial suavizada
    m.vr += tiron * m.z * dt;
    m.vr *= 0.94;
    const dx = m.x - ox;
    const dy = m.y - oy;
    const d = Math.hypot(dx, dy) || 1;
    m.x += (dx / d) * m.vr * dt * 60 * (cerrando ? 1 + expansion * 4 : 1);
    m.y += (dy / d) * m.vr * dt * 60 * (cerrando ? 1 + expansion * 4 : 1);

    m.y -= m.v * dt * 60 * (cerrando ? 1 + expansion * 3 : 1);
    m.sway += m.swayV * dt * 60;
    m.tw += 0.008 * dt * 60;
    if (m.y < -4) {
      m.y = H + 4;
      m.x = Math.random() * W;
      m.vr = 0;
    }
    const x = m.x + Math.sin(m.sway) * 12 * m.z;
    const cerca = Math.max(0, 1 - Math.hypot(x - ox, m.y - oy) / (r * 2.4));
    const alfa =
      (m.a * (0.5 + 0.5 * Math.sin(m.tw)) + cerca * 0.35 * respira) * vida;
    ctx.fillStyle = `rgba(${cr},${cg},${cb},${Math.min(alfa, 0.8)})`;
    ctx.beginPath();
    ctx.arc(x, m.y, m.r + cerca * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalCompositeOperation = 'source-over';
  requestAnimationFrame(dibujar);
}

requestAnimationFrame(dibujar);

// ============================================================
// SONIDO · el mismo motor de armonía que el widget
// ============================================================
//
// Antes la sesión tenía un pad de tres senos en una sola nota mientras el
// widget tocaba una progresión con acentos de fase. No tenía sentido que la
// meditación larga sonara peor que el widget: ahora ambos usan armonia.js.

let audio = null;
let sonidoActivo = true;

function silenciar(estado) {
  sonidoActivo = !estado;
  $('#sonido-on').style.display = sonidoActivo ? '' : 'none';
  $('#sonido-off').style.display = sonidoActivo ? 'none' : '';
  if (audio && !sonidoActivo) audio.silenciar(true);
}

$('#sonido').addEventListener('click', () => silenciar(sonidoActivo));

// ============================================================
// FRASES
// ============================================================

function barajar(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function prepararFrases(animo) {
  const pool = FRASES[animo] || FRASES.todas;
  return barajar(pool);
}

function mostrarFrase() {
  const f = frases[fraseIdx % frases.length];
  fraseIdx++;
  elFrase.classList.remove('visible');
  setTimeout(() => {
    elFrase.textContent = f;
    elFrase.classList.add('visible');
  }, 2700); // espera al fade-out
}

// ============================================================
// MOTOR DE SESIÓN
// ============================================================

let faseAnterior = null;

function tick() {
  if (!enSesion) return;
  const t = (performance.now() - sesionInicio) / 1000;

  // fin de sesión
  if (t >= duracionSesion && !cerrando) {
    terminarSesion();
    return;
  }

  // cue de respiración + onda de fase + armonía
  const f = faseActual(t);
  if (f.fase !== faseAnterior) {
    const arrancaCiclo = f.fase === 'inhala';
    faseAnterior = f.fase;
    elCue.textContent = f.texto;
    elCue.classList.toggle('encendido', f.fase !== 'exhala');

    if (audio && sonidoActivo) {
      // Un acorde por ciclo: la progresión avanza al empezar cada inhalación.
      // El primero no avanza, para estrenar el acorde con el que se abrió.
      if (arrancaCiclo && !estrenandoAcorde) audio.avanzarAcorde();
      estrenandoAcorde = false;
      audio.fase(f.fase, f.dur);
    }

    if (!reduceMotion) {
      if (f.fase === 'inhala') {
        ondas.push({ inicio: performance.now(), dur: 3600, desde: 2.4, hasta: 1.04 });
      } else if (f.fase === 'exhala') {
        ondas.push({ inicio: performance.now(), dur: 4800, desde: 1.0, hasta: 2.7 });
      }
    }
  }

  // frases
  if (frasesActivadas && t - ultimaFrase >= INTERVALO_FRASE) {
    ultimaFrase = t;
    mostrarFrase();
  }

  // progreso
  elBarra.style.width = `${Math.min((t / duracionSesion) * 100, 100)}%`;

  requestAnimationFrame(tick);
}

function iniciarSesion(tecnicaKey, duracionSeg, animo) {
  tecnicaElegida = tecnicaKey;
  const tecnica = TECNICAS[tecnicaKey];
  // El color del orbe sale del tema, no de la tabla: TECNICAS.color queda
  // como reserva si el token no se pudiera leer.
  color = rgbDelTema(tecnicaKey === '4-4-4' ? 'jade' : 'ambar') || tecnica.color;
  respiracionActual = tecnica.patron;
  cicloActual = respiracionActual.reduce((s, f) => s + f.dur, 0);
  duracionSesion = duracionSeg;
  aplicarAcento(color);
  frases = prepararFrases(animo);
  fraseIdx = 0;
  ultimaFrase = -INTERVALO_FRASE; // primera frase de inmediato
  faseAnterior = null;

  activarPantalla('sesion');
  document.body.classList.add('en-sesion');

  if (!audio) {
    try {
      audio = crearMotorArmonia();
    } catch (_) {
      audio = null;
    }
  }
  if (audio && sonidoActivo) {
    audio.reanudar();
    // Cada sesión abre en un acorde distinto: con la misma progresión desde
    // el mismo punto, dos sesiones seguidas suenan idénticas.
    audio.ponerAcorde(Math.floor(Math.random() * 4));
    estrenandoAcorde = true;
  }

  if (window.ancla) {
    const silencio = Number(elSliderSilencio.value) / 100; // 0..1
    window.ancla.duckExternalAudio(1 - silencio);
  }

  sesionInicio = performance.now();
  enSesion = true;
  requestAnimationFrame(tick);
}

// Se guarda el handle porque cualquier cosa interactiva en #cierre necesita
// poder cancelarlo: si no, la pantalla se va sola a los 8 segundos de que
// alguien empezó a usarla.
let temporizadorCierre = null;

let mapaCierre = null;
let guardandoSesion = false;

function terminarSesion() {
  cerrando = true;
  cierreInicio = performance.now();
  enSesion = false;
  guardandoSesion = false;
  if (audio) audio.silenciar(false);
  activarPantalla('cierre');
  document.body.classList.remove('en-sesion');

  // Ya no se vuelve solo a los 8 segundos: hay un mapa que llenar, y una
  // pantalla que se va sola mientras alguien la usa es el mismo error de
  // siempre.
  if (!mapaCierre) {
    mapaCierre = montarMapa($('#mapa-cierre'), $('#lectura-cierre'));
  }
  mapaCierre.reiniciar('toca dónde estás ahora');
  mapaCierre.marcarAnterior(estadoAnimo);
}

async function guardarSesion() {
  if (guardandoSesion) return;
  guardandoSesion = true;

  const despues = mapaCierre ? mapaCierre.leer() : null;
  const registro = {
    tipo: 'sesion',
    animo: animoSeleccionado,
    valenciaAntes: estadoAnimo ? estadoAnimo.valencia : null,
    activacionAntes: estadoAnimo ? estadoAnimo.activacion : null,
    rumiando: estadoAnimo ? estadoAnimo.rumiando : null,
    valenciaDespues: despues ? despues.valencia : null,
    activacionDespues: despues ? despues.activacion : null,
    guion: tecnicaElegida,
    completado: true,
    duracionSeg: duracionSesion,
  };

  if (window.ancla) {
    try {
      await window.ancla.guardarRegistro(registro);
    } catch (_) {
      /* si falla el guardado igual hay que dejar salir a la persona */
    }
  }
  volverAlInicio();
}

$('#btn-guardar-sesion').addEventListener('click', guardarSesion);

// Terminar una herramienta ya no cierra la app: devuelve a la casa, con las
// estadísticas recién actualizadas. Ese es el bucle — haces algo y ves cómo
// te movió.
function volverAlInicio() {
  clearTimeout(temporizadorCierre);
  temporizadorCierre = null;

  cerrando = false;
  enSesion = false;
  document.body.classList.remove('en-sesion');
  if (audio) audio.silenciar(true);

  // Nunca dejar el resto del PC bajo de volumen al salir de una sesión.
  if (window.ancla) window.ancla.duckExternalAudio(1);

  estadoAnimo = null;
  mapaEntrada.reiniciar();
  elMapaRumia.classList.remove('visible');
  mostrarPaso('paso-animo');

  aplicarAcento(rgbDelTema('jade'));
  activarPantalla('inicio');
  cargarEstadisticas();
}

// ============================================================
// INICIO · la casa: cómo has estado y el único botón que importa
// ============================================================

const elStatTotal = $('#stat-total');
const elStatSemana = $('#stat-semana');
const elStatSirve = $('#stat-sirve');
const elStatTrampa = $('#stat-trampa');
const elMapaHistorial = $('#mapa-historial');

const NOMBRE_TIPO = {
  sesion: 'Respirar',
  registro: 'Escribirlo',
  movimiento: 'Moverte',
};

// Cuántos registros de un mismo tipo hacen falta antes de afirmar que algo
// "te sirve más". Con uno solo es ruido, y una app que saca conclusiones de
// una muestra de uno enseña a desconfiar de ella.
const MINIMO_PARA_AFIRMAR = 2;

function cargarEstadisticas() {
  if (!window.ancla) {
    pintarEstadisticas([]);
    return;
  }
  window.ancla
    .listarRegistros()
    .then((r) => pintarEstadisticas((r && r.registros) || []))
    .catch(() => pintarEstadisticas([]));
}

function pintarEstadisticas(registros) {
  elStatTotal.textContent = registros.length;

  // Para que la propuesta pueda no repetirse (ver vieneRepitiendo).
  ultimosTipos = registros
    .slice(-4)
    .reverse()
    .map((r) => r.tipo || 'registro');

  const haceUnaSemana = Date.now() - 7 * 24 * 60 * 60 * 1000;
  elStatSemana.textContent = registros.filter(
    (r) => new Date(r.fecha).getTime() >= haceUnaSemana
  ).length;

  // Lo que más te sirve: cuánto te movió cada herramienta en el eje
  // mal↔bien. Es el eje comparable entre las tres — el otro sube en unos
  // casos y baja en otros según de dónde salgas.
  const porTipo = {};
  registros.forEach((r) => {
    if (!Number.isFinite(r.valenciaAntes) || !Number.isFinite(r.valenciaDespues)) return;
    const t = r.tipo || 'registro';
    if (!porTipo[t]) porTipo[t] = { suma: 0, n: 0 };
    porTipo[t].suma += r.valenciaDespues - r.valenciaAntes;
    porTipo[t].n += 1;
  });

  const mejor = Object.entries(porTipo)
    .filter(([, v]) => v.n >= MINIMO_PARA_AFIRMAR)
    .map(([t, v]) => ({ tipo: t, media: v.suma / v.n }))
    .sort((a, b) => b.media - a.media)[0];

  if (mejor) {
    elStatSirve.textContent = 'Lo que más te ha servido: ';
    elStatSirve.appendChild(enNegrita(NOMBRE_TIPO[mejor.tipo] || mejor.tipo));
  } else {
    elStatSirve.textContent = 'Con unos pocos registros más se puede ver qué te sirve mejor.';
  }

  // Trampa más repetida
  const cuenta = {};
  registros.forEach((r) => {
    (r.trampas || []).forEach((t) => {
      cuenta[t] = (cuenta[t] || 0) + 1;
    });
  });
  const topTrampa = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0];
  if (topTrampa) {
    const def = TRAMPAS.find((t) => t.id === topTrampa[0]);
    elStatTrampa.textContent = 'Tu trampa más repetida: ';
    elStatTrampa.appendChild(enNegrita(def ? def.nombre : topTrampa[0]));
    elStatTrampa.append(` · ${topTrampa[1]}`);
  } else {
    elStatTrampa.textContent = '';
  }

  pintarHistorial(registros);
}

// Los nombres pueden venir de registros.jsonl, que la persona puede editar a
// mano. Se arman como nodos de texto y no como HTML para que un archivo
// tocado nunca inyecte marcado en la casa.
function enNegrita(texto) {
  const b = document.createElement('b');
  b.textContent = String(texto);
  return b;
}

// Mini mapa de solo lectura: cómo has estado llegando. Se dibujan los puntos
// de "antes" porque lo que dice algo es el estado con el que abres la app.
function pintarHistorial(registros) {
  elMapaHistorial.innerHTML = `
    <span class="mapa-cruz mapa-cruz-h"></span>
    <span class="mapa-cruz mapa-cruz-v"></span>
  `;

  const puntos = registros
    .filter((r) => Number.isFinite(r.valenciaAntes) && Number.isFinite(r.activacionAntes))
    .slice(-12);

  puntos.forEach((r, i) => {
    const p = document.createElement('span');
    p.className = 'punto-historial' + (i === puntos.length - 1 ? ' ultimo' : '');
    p.style.left = `${((r.valenciaAntes + 1) / 2) * 100}%`;
    p.style.top = `${((1 - r.activacionAntes) / 2) * 100}%`;
    elMapaHistorial.appendChild(p);
  });
}

// ------------------------------------------------ barra y navegación

$('#btn-minimizar').addEventListener('click', () => {
  if (window.ancla) window.ancla.minimizarVentana();
});

// Cambiar de modo, no abrir una ventana más: el main esconde esta al mostrar
// el widget. Se funde antes de avisar para que no sea un corte seco, y se
// limpia la clase al volver — la ventana se esconde, no se destruye.
$('#btn-modo-widget').addEventListener('click', () => {
  if (!window.ancla) return;
  document.body.classList.add('saliendo');
  setTimeout(() => {
    window.ancla.modoWidget();
    document.body.classList.remove('saliendo');
  }, 240);
});

$('#btn-cerrar').addEventListener('click', () => {
  if (window.ancla) window.ancla.ocultarVentana();
  else window.close();
});

$('#btn-como-estas').addEventListener('click', () => {
  activarPantalla('selector');
  mostrarPaso('paso-animo');
});

// ------------------------------------------------ ajustes

const CLAVE_TEMA = 'ancla-tema';
const TEMAS = ['noche', 'carbon', 'bosque', 'brasa'];

function aplicarTema(nombre) {
  const tema = TEMAS.includes(nombre) ? nombre : 'noche';
  document.documentElement.dataset.tema = tema;
  marcarChip('chips-tema', tema);
  // El canvas no participa de las transiciones CSS: se le avisa para que
  // camine hacia los colores nuevos en vez de saltar.
  refrescarColoresTema();
  try {
    localStorage.setItem(CLAVE_TEMA, tema);
  } catch (_) {
    /* la preferencia es cómoda, no crítica */
  }
  // El acento vive en una variable inline que pisa al tema: hay que
  // reescribirlo con los colores nuevos o queda el del tema anterior.
  aplicarAcento(rgbDelTema('jade'));
}

document.querySelectorAll('#chips-tema .chip').forEach((chip) => {
  chip.addEventListener('click', () => aplicarTema(chip.dataset.tema));
});

$('#ir-ajustes-app').addEventListener('click', () => {
  activarPantalla('ajustes');
  // La ruta la dice el main: en desarrollo y empaquetado la carpeta difiere,
  // y una promesa sobre dónde están tus datos no se puede escribir a mano.
  if (window.ancla) {
    window.ancla
      .listarRegistros()
      .then((r) => {
        $('#ruta-datos').textContent = (r && r.ruta) || '—';
      })
      .catch(() => {});
  }
});

$('#volver-inicio').addEventListener('click', () => {
  activarPantalla('inicio');
  cargarEstadisticas();
});

$('#copiar-ruta').addEventListener('click', (e) => {
  if (window.ancla) window.ancla.copiar($('#ruta-datos').textContent);
  const btn = e.currentTarget;
  btn.textContent = 'ruta copiada';
  setTimeout(() => {
    btn.textContent = 'copiar ruta';
  }, 2000);
});

// Borrado en dos pasos: es irreversible y el archivo puede tener meses.
$('#borrar-todo').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  if (btn.dataset.confirmando !== 'si') {
    btn.dataset.confirmando = 'si';
    btn.textContent = '¿seguro? clic otra vez para borrar';
    setTimeout(() => {
      btn.dataset.confirmando = '';
      btn.textContent = 'borrar todo mi historial';
    }, 5000);
    return;
  }
  if (window.ancla) await window.ancla.borrarRegistros();
  btn.dataset.confirmando = '';
  btn.textContent = 'historial borrado';
  cargarEstadisticas();
});

// Accesos directos: a veces ya sabes lo que quieres y preguntar estorba.
document.querySelectorAll('.accesos [data-directo]').forEach((btn) => {
  btn.addEventListener('click', () => {
    herramientaSeleccionada = btn.dataset.directo;
    recomendacionActiva = null;
    estadoAnimo = null;
    activarPantalla('selector');
    mostrarConfig();
  });
});

// ============================================================
// SELECTOR · ánimo → recomendación → técnica/duración
// ============================================================

let tecnicaSeleccionada = '4-4-6';
let duracionSeleccionada = 180;
let recomendacionActiva = null;
let animoSeleccionado = null;
// { valencia, activacion, rumiando } — null hasta que se pone el punto
let estadoAnimo = null;
let frasesActivadas = true;
let herramientaSeleccionada = 'respirar';

function marcarChip(grupo, valor) {
  document.querySelectorAll(`#${grupo} .chip`).forEach((chip) => {
    chip.classList.toggle(
      'chip-activa',
      chip.dataset.tecnica === valor ||
        chip.dataset.duracion === valor ||
        chip.dataset.frases === valor ||
        chip.dataset.herramienta === valor ||
        chip.dataset.tema === valor
    );
  });
}

const ROTULO_COMENZAR = {
  respirar: 'Comenzar',
  registro: 'Escribirlo',
  movimiento: 'Moverme',
};

// Los ajustes de respiración no significan nada si la herramienta es otra.
function pintarHerramienta() {
  marcarChip('chips-herramienta', herramientaSeleccionada);
  const respirando = herramientaSeleccionada === 'respirar';
  document.querySelectorAll('.grupo-respirar').forEach((g) => {
    g.style.display = respirando ? '' : 'none';
  });
  elBtnComenzar.querySelector('.opcion-nombre').textContent =
    ROTULO_COMENZAR[herramientaSeleccionada] || 'Comenzar';

  // Se marca lo que la app había propuesto, para poder volver a ello.
  const propuesta = recomendacionActiva && recomendacionActiva.herramienta;
  document.querySelectorAll('#chips-herramienta .chip').forEach((chip) => {
    chip.classList.toggle(
      'chip-sugerida',
      Boolean(propuesta) && chip.dataset.herramienta === propuesta
    );
  });
}

function actualizarRazon() {
  const coincide =
    recomendacionActiva &&
    recomendacionActiva.tecnica === tecnicaSeleccionada &&
    String(recomendacionActiva.duracion) === String(duracionSeleccionada);
  elRazon.textContent = coincide ? recomendacionActiva.razon : '';
}

// Un solo lugar donde se cambia de paso dentro del selector.
function mostrarPaso(id) {
  ['paso-animo', 'paso-propuesta', 'paso-config'].forEach((p) => {
    $(`#${p}`).classList.toggle('paso-activo', p === id);
  });
}

// La propuesta: una sola cosa, con su razón. Reemplaza al muro de ajustes
// como segunda pantalla — quien está mal necesita que le digan qué hacer,
// no cinco grupos de controles.
function mostrarPropuesta() {
  if (!estadoAnimo) {
    mostrarConfig(null);
    return;
  }
  const rec = calcularPropuesta(estadoAnimo);
  recomendacionActiva = rec;
  animoSeleccionado = zonaDe(estadoAnimo.valencia, estadoAnimo.activacion);

  tecnicaSeleccionada = rec.tecnica;
  duracionSeleccionada = rec.duracion;
  herramientaSeleccionada = rec.herramienta;

  elPropuestaEco.textContent = rec.eco;
  elPropuestaTitulo.textContent = rec.titulo;
  elPropuestaRazon.textContent = rec.razon;

  // Cada herramienta tiene su color: ámbar para escribir, jade para moverse
  // y respirar. Así la propuesta ya se ve como lo que va a venir.
  aplicarAcento(rgbDelTema(rec.herramienta === 'registro' ? 'ambar' : 'jade'));

  mostrarPaso('paso-propuesta');
}

function lanzarHerramienta() {
  const rec = recomendacionActiva;
  if (herramientaSeleccionada === 'registro') {
    abrirRegistro(animoSeleccionado);
    return;
  }
  if (herramientaSeleccionada === 'movimiento') {
    abrirMovimiento(animoSeleccionado, rec && rec.movimiento);
    return;
  }
  iniciarSesion(tecnicaSeleccionada, Number(duracionSeleccionada), animoSeleccionado);
}

function mostrarConfig(reiniciar) {
  if (reiniciar === null) estadoAnimo = null;
  const rec = estadoAnimo ? calcularPropuesta(estadoAnimo) : null;
  recomendacionActiva = rec;
  if (rec) {
    tecnicaSeleccionada = rec.tecnica;
    duracionSeleccionada = rec.duracion;
    herramientaSeleccionada = rec.herramienta;
  }
  marcarChip('chips-tecnica', tecnicaSeleccionada);
  marcarChip('chips-duracion', String(duracionSeleccionada));
  marcarChip('chips-frases', frasesActivadas ? 'si' : 'no');
  pintarHerramienta();
  actualizarRazon();
  mostrarPaso('paso-config');
}

// ------------------------------------------------ el mapa, como componente
//
// El mismo mapa se usa al empezar y al terminar cada herramienta. Es a
// propósito: medir el antes con dos ejes y el después con una barra de 0 a 10
// no solo es incoherente, hace la comparación imposible. Un instrumento, dos
// veces.

const MARCA_MAPA = `
  <span class="mapa-eje eje-arriba">acelerado</span>
  <span class="mapa-eje eje-abajo">apagado</span>
  <span class="mapa-eje eje-izq">mal</span>
  <span class="mapa-eje eje-der">bien</span>
  <span class="mapa-cruz mapa-cruz-h"></span>
  <span class="mapa-cruz mapa-cruz-v"></span>
  <span class="mapa-fantasma"></span>
  <span class="mapa-punto"></span>
`;

function montarMapa(cont, elLectura, alPoner) {
  cont.innerHTML = MARCA_MAPA;
  const punto = cont.querySelector('.mapa-punto');
  const fantasma = cont.querySelector('.mapa-fantasma');
  let estado = null;
  let arrastrando = false;

  const aPorcentaje = (v, a) => ({
    x: ((v + 1) / 2) * 100,
    y: ((1 - a) / 2) * 100,
  });

  function poner(clienteX, clienteY) {
    const caja = cont.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (clienteX - caja.left) / caja.width));
    const y = Math.min(1, Math.max(0, (clienteY - caja.top) / caja.height));

    const valencia = x * 2 - 1;   // izquierda mal, derecha bien
    const activacion = 1 - y * 2; // arriba acelerado, abajo apagado
    estado = { valencia, activacion };

    punto.style.left = `${x * 100}%`;
    punto.style.top = `${y * 100}%`;
    punto.classList.add('puesto');

    if (elLectura) {
      elLectura.textContent = leerAnimo(valencia, activacion);
      elLectura.classList.remove('sin-punto');
    }
    if (alPoner) alPoner(estado);
  }

  cont.addEventListener('pointerdown', (e) => {
    arrastrando = true;
    cont.setPointerCapture(e.pointerId);
    poner(e.clientX, e.clientY);
  });
  cont.addEventListener('pointermove', (e) => {
    if (arrastrando) poner(e.clientX, e.clientY);
  });
  cont.addEventListener('pointerup', (e) => {
    arrastrando = false;
    if (cont.hasPointerCapture(e.pointerId)) cont.releasePointerCapture(e.pointerId);
  });

  return {
    leer: () => estado,

    // Deja marcado dónde estabas antes: el punto de llegada solo significa
    // algo si se ve de dónde saliste.
    marcarAnterior(previo) {
      if (!previo) return;
      const p = aPorcentaje(previo.valencia, previo.activacion);
      fantasma.style.left = `${p.x}%`;
      fantasma.style.top = `${p.y}%`;
      fantasma.classList.add('puesto');
    },

    reiniciar(textoVacio) {
      estado = null;
      punto.classList.remove('puesto');
      fantasma.classList.remove('puesto');
      if (elLectura) {
        elLectura.textContent = textoVacio || 'toca el punto donde estés';
        elLectura.classList.add('sin-punto');
      }
    },
  };
}

// ------------------------------------------------ el mapa de entrada

const elMapaRumia = $('#mapa-rumia');

// No avanza solo al poner el punto: recién al responder lo del pensamiento se
// pasa a la propuesta, así se puede corregir la posición sin quedar atrapado
// en un clic mal dado.
const mapaEntrada = montarMapa($('#mapa-animo'), $('#mapa-lectura'), (est) => {
  estadoAnimo = { ...est, rumiando: null };
  // El color anticipa hacia dónde va la propuesta antes de confirmarla.
  aplicarAcento(rgbDelTema(est.valencia < 0 && est.activacion >= 0 ? 'ambar' : 'jade'));
  elMapaRumia.classList.add('visible');
});

document.querySelectorAll('#mapa-rumia .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    if (!estadoAnimo) return;
    estadoAnimo.rumiando = chip.dataset.rumia === 'si';
    mostrarPropuesta();
  });
});

// ------------------------------------------------ navegación del selector

$('#btn-vamos').addEventListener('click', lanzarHerramienta);
$('#ir-ajustes').addEventListener('click', () => mostrarConfig());
$('#volver-animo-prop').addEventListener('click', () => mostrarPaso('paso-animo'));

// Sin punto puesto no hay propuesta que mostrar: se va directo a los ajustes.
$('#ir-config').addEventListener('click', () => mostrarConfig(null));

// Vuelve a la propuesta si ya había un estado; si no, al mapa.
$('#volver-animo').addEventListener('click', () => {
  if (estadoAnimo && estadoAnimo.rumiando !== null) mostrarPropuesta();
  else mostrarPaso('paso-animo');
});

document.querySelectorAll('#chips-tecnica .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    tecnicaSeleccionada = chip.dataset.tecnica;
    marcarChip('chips-tecnica', tecnicaSeleccionada);
    actualizarRazon();
  });
});

document.querySelectorAll('#chips-duracion .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    duracionSeleccionada = chip.dataset.duracion;
    marcarChip('chips-duracion', duracionSeleccionada);
    actualizarRazon();
  });
});

document.querySelectorAll('#chips-frases .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    frasesActivadas = chip.dataset.frases === 'si';
    marcarChip('chips-frases', chip.dataset.frases);
  });
});

document.querySelectorAll('#chips-herramienta .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    herramientaSeleccionada = chip.dataset.herramienta;
    pintarHerramienta();
  });
});

function pintarSlider() {
  elSliderSilencio.style.setProperty('--pct', `${elSliderSilencio.value}%`);
  elSliderSilencioValor.textContent = `${elSliderSilencio.value}%`;
}
elSliderSilencio.addEventListener('input', pintarSlider);
pintarSlider(); // estado inicial

// Un solo punto de compromiso que despacha a la herramienta elegida.
elBtnComenzar.addEventListener('click', lanzarHerramienta);

// ============================================================
// TECLADO · Esc siempre retrocede
// ============================================================
//
// Ya no existe el "mantener Esc para salir": eso hacía falta cuando la
// ventana era kiosco y tapaba todo. Ahora hay barra con su × y Esc puede
// significar lo que significa en cualquier app — un paso atrás.

// Escribiendo, Esc es el reflejo de "cancelar lo que escribo" y no puede
// costar el texto. Se consulta el DOM en vez de un flag propio (ver
// activarPantalla), así no puede quedarse pegado.
const enModoEscritura = () =>
  document.body.classList.contains('escribiendo') ||
  (document.activeElement && document.activeElement.classList.contains('campo'));

window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.repeat) return;

  // Primero soltar el campo; recién después retroceder.
  const activo = document.activeElement;
  if (activo && activo.classList.contains('campo')) {
    e.preventDefault();
    activo.blur();
    return;
  }

  if (enModoEscritura() && elRegistro.classList.contains('activa')) {
    e.preventDefault();
    retrocederRegistro();
    return;
  }

  if (!elInicio.classList.contains('activa')) volverAlInicio();
});

// ============================================================
// ARRANQUE
// ============================================================

// El tema va primero y síncrono: aplicarlo después del primer frame haría
// parpadear la paleta anterior.
try {
  aplicarTema(localStorage.getItem(CLAVE_TEMA));
} catch (_) {
  aplicarTema('noche');
}

// Las estadísticas se piden después del primer frame: leer el archivo no
// puede retrasar lo que se ve al abrir.
cargarEstadisticas();
