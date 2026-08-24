/* ============================================================
   Movimiento — descargar la tensión por el cuerpo
   Hacerlo · volver a ubicarse. El ejercicio ya lo eligió la
   propuesta: preguntarlo de nuevo acá sería preguntar dos veces.
   ============================================================ */

'use strict';

const PASOS_M = ['paso-m1', 'paso-m2'];
const CLAVE_MOV = 'ancla-movimiento-preferido';

let movElegido = null;
let movInicio = 0;
let movSegundos = 0;
let relojMov = null;
let animoMov = null;
let guardandoMov = false;
let mapaMovDespues = null;

const elMovObjetivo = document.getElementById('mov-objetivo');
const elMovNota = document.getElementById('mov-nota');
const elMovReloj = document.getElementById('mov-reloj');

// -------------------------------------------------- pasos

function mostrarPasoM(id) {
  PASOS_M.forEach((p) => {
    document.getElementById(p).classList.toggle('paso-activo', p === id);
  });
}

// -------------------------------------------------- el ejercicio

function fijarMovimiento(id) {
  movElegido = MOVIMIENTOS.find((m) => m.id === id) || MOVIMIENTOS[0];
  elMovObjetivo.textContent = movElegido.objetivo;
  elMovNota.textContent = `${movElegido.nombre} · ${movElegido.nota}`;
  try {
    localStorage.setItem(CLAVE_MOV, movElegido.id);
  } catch (_) {
    /* la preferencia es cómoda, no crítica */
  }
}

function arrancarReloj() {
  movInicio = performance.now();
  movSegundos = 0;
  pintarReloj();
  clearInterval(relojMov);
  relojMov = setInterval(pintarReloj, 250);
}

function pintarReloj() {
  const t = (performance.now() - movInicio) / 1000;
  movSegundos = t;

  // En los de tiempo cuenta hacia atrás: mirar cuánto falta es lo que sostiene
  // una plancha. En los de repeticiones cuenta hacia arriba y es solo un dato,
  // porque las repeticiones las lleva la persona.
  const mostrar =
    movElegido.tipo === 'tiempo' ? Math.max(0, movElegido.segundos - t) : t;

  const m = Math.floor(mostrar / 60);
  const s = Math.floor(mostrar % 60);
  elMovReloj.textContent = `${m}:${String(s).padStart(2, '0')}`;
  elMovReloj.classList.toggle(
    'cumplido',
    movElegido.tipo === 'tiempo' && t >= movElegido.segundos
  );
}

// -------------------------------------------------- entrada y salida

function abrirMovimiento(animo, propuesto) {
  animoMov = animo;
  guardandoMov = false;

  // Jade: esta herramienta es la más activa de las tres.
  aplicarAcento(rgbDelTema('jade'));

  const valido = (id) => id && MOVIMIENTOS.some((m) => m.id === id);
  let preferido = null;
  try {
    preferido = localStorage.getItem(CLAVE_MOV);
  } catch (_) {
    /* sin preferencia guardada */
  }
  fijarMovimiento(
    (valido(propuesto) && propuesto) || (valido(preferido) && preferido) || MOVIMIENTOS[0].id
  );

  if (!mapaMovDespues) {
    mapaMovDespues = montarMapa(
      document.getElementById('mapa-mov-despues'),
      document.getElementById('lectura-mov-despues')
    );
  }
  mapaMovDespues.reiniciar('toca dónde estás ahora');

  arrancarReloj();
  mostrarPasoM('paso-m1');
  activarPantalla('movimiento');
}

function terminarMovimiento() {
  clearInterval(relojMov);
  relojMov = null;
  // Deja marcado de dónde saliste: el punto nuevo solo significa algo si se
  // ve el anterior al lado.
  mapaMovDespues.marcarAnterior(estadoAnimo);
  mostrarPasoM('paso-m2');
}

function salirMovimiento() {
  clearInterval(relojMov);
  relojMov = null;
  volverAlInicio();
}

async function guardarMovimiento() {
  if (guardandoMov) return;
  guardandoMov = true;

  const despues = mapaMovDespues.leer();
  const registro = {
    tipo: 'movimiento',
    animo: animoMov,
    valenciaAntes: estadoAnimo ? estadoAnimo.valencia : null,
    activacionAntes: estadoAnimo ? estadoAnimo.activacion : null,
    rumiando: estadoAnimo ? estadoAnimo.rumiando : null,
    valenciaDespues: despues ? despues.valencia : null,
    activacionDespues: despues ? despues.activacion : null,
    guion: movElegido ? movElegido.id : null,
    completado: true,
    duracionSeg: movSegundos,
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

// -------------------------------------------------- cableado

document.getElementById('btn-listo-mov').addEventListener('click', terminarMovimiento);
document.getElementById('btn-guardar-mov').addEventListener('click', guardarMovimiento);

// Cambiar de ejercicio sin salir: un enlace, no una pantalla de selección.
document.getElementById('cambiar-mov').addEventListener('click', () => {
  const i = MOVIMIENTOS.findIndex((m) => m.id === movElegido.id);
  fijarMovimiento(MOVIMIENTOS[(i + 1) % MOVIMIENTOS.length].id);
  arrancarReloj();
});

document.querySelectorAll('#movimiento [data-salir-movimiento]').forEach((btn) => {
  btn.addEventListener('click', salirMovimiento);
});
