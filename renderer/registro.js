/* ============================================================
   Registro exprés — examinar un pensamiento en cinco pasos
   Versión comprimida de una nota guiada:
   situación → evidencia → trampa → perspectiva → re-calificar.
   ============================================================ */

'use strict';

const PASOS_R = ['paso-r1', 'paso-r2', 'paso-r3', 'paso-r4', 'paso-r5'];
const CLAVE_BORRADOR = 'ancla-registro-borrador';

let pasoActual = 0;
let registroInicio = 0;
let animoRegistro = null;
let trampasElegidas = new Set();
let guardando = false;
let mapaRegistroDespues = null;

const elCampoSituacion = document.getElementById('campo-situacion');
const elCampoPensamiento = document.getElementById('campo-pensamiento');
const elCampoEvidencia = document.getElementById('campo-evidencia');
const elCampoAmigo = document.getElementById('campo-amigo');
const elChipsTrampas = document.getElementById('chips-trampas');

const CAMPOS = [elCampoSituacion, elCampoPensamiento, elCampoEvidencia, elCampoAmigo];

// -------------------------------------------------- pasos

function mostrarPasoR(id) {
  const idx = PASOS_R.indexOf(id);
  if (idx === -1) return;
  pasoActual = idx;
  PASOS_R.forEach((p) => {
    document.getElementById(p).classList.toggle('paso-activo', p === id);
  });
  // Al llegar al final, marcar de dónde saliste: el punto nuevo solo
  // significa algo si se ve el anterior al lado.
  if (id === 'paso-r5' && mapaRegistroDespues) {
    mapaRegistroDespues.marcarAnterior(estadoAnimo);
  }
}

// La llama la guardia de Esc de app.js: segundo Esc = un paso atrás.
function retrocederRegistro() {
  if (pasoActual > 0) mostrarPasoR(PASOS_R[pasoActual - 1]);
  else salirRegistro();
}

// -------------------------------------------------- trampas

function construirTrampas() {
  elChipsTrampas.textContent = '';
  TRAMPAS.forEach((t) => {
    const b = document.createElement('button');
    b.className = 'chip chip-trampa';
    b.dataset.trampa = t.id;

    const nombre = document.createElement('span');
    nombre.textContent = t.nombre;

    const pista = document.createElement('span');
    pista.className = 'trampa-pista';
    pista.textContent = t.pista;

    b.append(nombre, pista);
    b.addEventListener('click', () => {
      if (trampasElegidas.has(t.id)) trampasElegidas.delete(t.id);
      else trampasElegidas.add(t.id);
      b.classList.toggle('chip-activa', trampasElegidas.has(t.id));
      guardarBorrador();
    });
    elChipsTrampas.appendChild(b);
  });
}

// -------------------------------------------------- borrador
//
// "Salir de Ancla" desde la bandeja destruye la ventana a media frase. El
// borrador es lo único que se guarda en localStorage: NO es un registro y
// por eso no toca el archivo durable.

let temporizadorBorrador = null;

function guardarBorrador() {
  clearTimeout(temporizadorBorrador);
  temporizadorBorrador = setTimeout(() => {
    try {
      localStorage.setItem(
        CLAVE_BORRADOR,
        JSON.stringify({
          situacion: elCampoSituacion.value,
          pensamiento: elCampoPensamiento.value,
          evidencia: elCampoEvidencia.value,
          consejoAmigo: elCampoAmigo.value,
          trampas: [...trampasElegidas],
        })
      );
    } catch (_) {
      /* sin borrador se pierde texto, pero no vale romper el flujo */
    }
  }, 400);
}

function recuperarBorrador() {
  try {
    const b = JSON.parse(localStorage.getItem(CLAVE_BORRADOR) || 'null');
    if (!b) return;
    elCampoSituacion.value = b.situacion || '';
    elCampoPensamiento.value = b.pensamiento || '';
    elCampoEvidencia.value = b.evidencia || '';
    elCampoAmigo.value = b.consejoAmigo || '';
    trampasElegidas = new Set(b.trampas || []);
    CAMPOS.forEach(ajustarAlto);
  } catch (_) {
    /* borrador ilegible: se empieza en blanco */
  }
}

function limpiarBorrador() {
  clearTimeout(temporizadorBorrador);
  try {
    localStorage.removeItem(CLAVE_BORRADOR);
  } catch (_) {
    /* da lo mismo: se sobrescribe al siguiente registro */
  }
}

// -------------------------------------------------- campos

// html,body tienen overflow:hidden, así que un campo desbordado no muestra
// barra: crece con el texto o el texto desaparece.
function ajustarAlto(campo) {
  campo.style.height = 'auto';
  campo.style.height = `${campo.scrollHeight}px`;
}

CAMPOS.forEach((campo) => {
  campo.addEventListener('input', () => {
    ajustarAlto(campo);
    guardarBorrador();
  });
});

// -------------------------------------------------- entrada y salida

function abrirRegistro(animo) {
  animoRegistro = animo;
  registroInicio = performance.now();
  guardando = false;

  // Ámbar estable: entrar acá sin pasar por una sesión dejaría --acento en
  // lo que quedó de la vez anterior.
  aplicarAcento(rgbDelTema('ambar'));

  recuperarBorrador();
  construirTrampas();
  trampasElegidas.forEach((id) => {
    const chip = elChipsTrampas.querySelector(`[data-trampa="${id}"]`);
    if (chip) chip.classList.add('chip-activa');
  });

  if (!mapaRegistroDespues) {
    mapaRegistroDespues = montarMapa(
      document.getElementById('mapa-registro-despues'),
      document.getElementById('lectura-registro-despues')
    );
  }
  mapaRegistroDespues.reiniciar('toca dónde estás ahora');

  mostrarPasoR('paso-r1');
  activarPantalla('registro');
}

function salirRegistro() {
  activarPantalla('selector');
  volverAlInicio();
}

async function guardarRegistro() {
  if (guardando) return; // doble clic no puede escribir dos líneas
  guardando = true;

  const despues = mapaRegistroDespues.leer();
  const registro = {
    tipo: 'registro',
    animo: animoRegistro,
    valenciaAntes: estadoAnimo ? estadoAnimo.valencia : null,
    activacionAntes: estadoAnimo ? estadoAnimo.activacion : null,
    rumiando: estadoAnimo ? estadoAnimo.rumiando : null,
    valenciaDespues: despues ? despues.valencia : null,
    activacionDespues: despues ? despues.activacion : null,
    situacion: elCampoSituacion.value,
    pensamiento: elCampoPensamiento.value,
    evidencia: elCampoEvidencia.value,
    consejoAmigo: elCampoAmigo.value,
    trampas: [...trampasElegidas],
    duracionSeg: (performance.now() - registroInicio) / 1000,
  };

  // Se espera al main antes de salir de la pantalla: así el inicio ya lee
  // este registro cuando recalcula las estadísticas.
  if (window.ancla) {
    try {
      await window.ancla.guardarRegistro(registro);
    } catch (_) {
      /* si falla el guardado igual hay que dejar salir a la persona */
    }
  }

  limpiarBorrador();
  volverAlInicio();
}

// -------------------------------------------------- cableado

document.querySelectorAll('#registro [data-avanzar]').forEach((btn) => {
  btn.addEventListener('click', () => mostrarPasoR(btn.dataset.avanzar));
});

document.querySelectorAll('#registro [data-retroceder]').forEach((btn) => {
  btn.addEventListener('click', () => mostrarPasoR(btn.dataset.retroceder));
});

document.querySelectorAll('#registro [data-salir-registro]').forEach((btn) => {
  btn.addEventListener('click', salirRegistro);
});

document
  .getElementById('btn-guardar-registro')
  .addEventListener('click', guardarRegistro);

// El borrado del historial vive en Ajustes, no escondido acá.
