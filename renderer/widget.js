/* ============================================================
   Ancla — widget de la segunda pantalla
   Play/stop de la guía de respiración con sonido opcional.
   El orbe anima en CSS; acá van el reloj de fases, el cue y
   el audio (acorde sostenido + acentos de cambio de aire).
   ============================================================ */

'use strict';

// -------------------------------------------------- técnicas
// Cada fase declara de qué nivel a qué nivel lleva el orbe:
// 0 = exhalado (pequeño), 1 = inhalado (grande). De ahí salen tanto
// los @keyframes como la automatización del audio, así no hay dos
// definiciones del mismo ritmo que se puedan desincronizar.
//
// 'gesto' es la forma del aviso sonoro: sube al inhalar, baja al
// exhalar, se queda quieto al sostener. La dirección del arpegio ES
// la instrucción — no hay que aprenderse ningún código.

const F = {
  inhala: (dur) => ({ texto: 'inhala', dur, desde: 0, hasta: 1, encendido: true, gesto: 'sube' }),
  sosten: (dur) => ({ texto: 'sostén', dur, desde: 1, hasta: 1, encendido: true, gesto: 'quieto' }),
  exhala: (dur) => ({ texto: 'exhala', dur, desde: 1, hasta: 0, encendido: false, gesto: 'baja' }),
  pausa: (dur) => ({ texto: 'pausa', dur, desde: 0, hasta: 0, encendido: false, gesto: 'fondo' }),
};

const TECNICAS = {
  '4·4·6': { fases: [F.inhala(4), F.sosten(4), F.exhala(6)], nombre: 'calma' },
  '4·4·4': { fases: [F.inhala(4), F.sosten(4), F.exhala(4)], nombre: 'foco' },
  '4·7·8': { fases: [F.inhala(4), F.sosten(7), F.exhala(8)], nombre: 'soltar' },
  '4·4·4·4': { fases: [F.inhala(4), F.sosten(4), F.exhala(4), F.pausa(4)], nombre: 'caja' },
};

const CLAVES = Object.keys(TECNICAS);

// Niveles del orbe: deben coincidir con el reposo definido en el CSS
const ESCALA = { 0: 0.78, 1: 1.06 };
const OPACIDAD = { 0: 0.72, 1: 1 };

// -------------------------------------------------- armonía
//
// Los acordes, los voicings y el motor viven en armonia.js, compartidos
// con la sesión de la app. Estaban duplicados acá y era cuestión de tiempo
// que divergieran, como ya pasó con TECNICAS.

// -------------------------------------------------- DOM

const elBody = document.body;
const elCue = document.getElementById('cue');
const elEstado = document.getElementById('estado');
const elOrbe = document.getElementById('orbe-zona');
const elSonido = document.getElementById('sonido');
const elCerrar = document.getElementById('cerrar');
const elAnclar = document.getElementById('anclar');
const elTecnica = document.getElementById('tecnica');

// -------------------------------------------------- estado

let activo = false;
let inicio = 0;          // performance.now() al dar play
let idxAnterior = null;
let intervalo = null;
// El acorde en curso lo lleva el motor de armonia.js.
let estrenandoCiclo = false; // el primer ciclo no cambia de acorde

let sonidoActivo = localStorage.getItem('widget-sonido') !== 'no';

let claveTecnica = localStorage.getItem('widget-tecnica');
if (!TECNICAS[claveTecnica]) claveTecnica = '4·4·6';

let FASES = TECNICAS[claveTecnica].fases;
let CICLO = FASES.reduce((s, f) => s + f.dur, 0);

// Hoja de estilo propia para los @keyframes que dependen de la técnica
const estiloRitmo = document.createElement('style');
document.head.appendChild(estiloRitmo);

// Traduce las fases a @keyframes: un stop al inicio de cada fase, más
// el cierre en 100%. El ease-in-out del CSS actúa entre stops, que es
// justo la curva suave que queremos dentro de inhala y exhala.
function aplicarRitmo() {
  const stops = [];
  let t = 0;
  for (const f of FASES) {
    stops.push({ pct: (t / CICLO) * 100, nivel: f.desde });
    t += f.dur;
  }
  stops.push({ pct: 100, nivel: FASES[FASES.length - 1].hasta });

  const cuerpo = stops
    .map(
      (s) =>
        `${s.pct.toFixed(2)}% { transform: scale(${ESCALA[s.nivel]}); opacity: ${OPACIDAD[s.nivel]}; }`
    )
    .join('\n  ');

  estiloRitmo.textContent = `@keyframes respirar {\n  ${cuerpo}\n}`;
  document.documentElement.style.setProperty('--ciclo', `${CICLO}s`);
}

// -------------------------------------------------- audio

let audio = null;

// Crea el motor la primera vez y lo despierta si el navegador lo suspendió.
function asegurarAudio() {
  if (!audio) {
    try {
      audio = crearMotorArmonia();
    } catch (_) {
      audio = null;
      return;
    }
  }
  audio.reanudar();
}
// -------------------------------------------------- reloj de fases

function faseEn(t) {
  const tc = ((t % CICLO) + CICLO) % CICLO;
  let acc = 0;
  for (let i = 0; i < FASES.length; i++) {
    if (tc < acc + FASES[i].dur) return { fase: FASES[i], idx: i };
    acc += FASES[i].dur;
  }
  return { fase: FASES[0], idx: 0 };
}

function tick() {
  const t = (performance.now() - inicio) / 1000;
  const { fase, idx } = faseEn(t);
  if (idx === idxAnterior) return;
  idxAnterior = idx;

  // Un acorde por ciclo: al volver a la primera fase, avanza la
  // progresión. El ciclo recién estrenado se queda con el acorde
  // que ya sonaba al dar play.
  if (audio && sonidoActivo) {
    if (idx === 0) {
      if (estrenandoCiclo) estrenandoCiclo = false;
      else audio.avanzarAcorde();
    }
    audio.fase(fase.texto, fase.dur);
  }

  elCue.textContent = fase.texto;
  elCue.classList.toggle('encendido', fase.encendido);
}

// -------------------------------------------------- play / stop

function play() {
  activo = true;
  inicio = performance.now();
  idxAnterior = null;
  estrenandoCiclo = true;

  // Reiniciar la animación CSS desde cero para que orbe, cue y audio
  // partan sincronizados: quitar la clase, forzar reflow, ponerla.
  elBody.classList.remove('activo');
  void elBody.offsetWidth;
  elBody.classList.add('activo');

  if (sonidoActivo) {
    asegurarAudio();
    // Cada play abre en un acorde distinto: desde el mismo punto siempre,
    // dos sesiones seguidas suenan idénticas.
    if (audio) audio.ponerAcorde(Math.floor(Math.random() * 4));
  }

  elEstado.textContent = '■';
  // un tick por décima basta para cambiar una palabra
  intervalo = setInterval(tick, 100);
  tick();
}

function stop() {
  activo = false;
  clearInterval(intervalo);
  intervalo = null;
  elBody.classList.remove('activo');
  elCue.classList.remove('encendido');
  elEstado.textContent = '▶';
  if (audio) audio.silenciar(false);
}

// -------------------------------------------------- acciones

elOrbe.addEventListener('click', () => {
  if (activo) stop();
  else play();
});

function pintarSonido() {
  elSonido.classList.toggle('apagado', !sonidoActivo);
  elSonido.title = sonidoActivo ? 'Silenciar guía' : 'Activar sonido de guía';
}

elSonido.addEventListener('click', (e) => {
  e.stopPropagation();
  sonidoActivo = !sonidoActivo;
  localStorage.setItem('widget-sonido', sonidoActivo ? 'si' : 'no');
  pintarSonido();
  if (!sonidoActivo) {
    if (audio) audio.silenciar(true);
  } else if (activo) {
    asegurarAudio();
  }
});

function pintarTecnica() {
  elTecnica.textContent = claveTecnica;
  elTecnica.title = `Ritmo ${claveTecnica} — ${TECNICAS[claveTecnica].nombre}. Clic para cambiar.`;
}

elTecnica.addEventListener('click', (e) => {
  e.stopPropagation();
  const i = CLAVES.indexOf(claveTecnica);
  claveTecnica = CLAVES[(i + 1) % CLAVES.length];
  localStorage.setItem('widget-tecnica', claveTecnica);

  FASES = TECNICAS[claveTecnica].fases;
  CICLO = FASES.reduce((s, f) => s + f.dur, 0);
  aplicarRitmo();
  pintarTecnica();

  // Cambiar de ritmo a mitad de camino dejaría el orbe fuera de fase:
  // si estaba corriendo, se reinicia el ciclo con el ritmo nuevo.
  if (activo) play();
});

elCerrar.addEventListener('click', (e) => {
  e.stopPropagation();
  stop();
  if (window.ancla) window.ancla.hideWidget();
});

elAnclar.addEventListener('click', (e) => {
  e.stopPropagation();
  stop();
  if (window.ancla) window.ancla.abrirVentana();
});

// -------------------------------------------------- arranque

aplicarRitmo();
pintarTecnica();
pintarSonido();
