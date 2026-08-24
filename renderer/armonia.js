/* ============================================================
   Motor de armonía — compartido por la sesión y el widget
   Un acorde sostenido que respira + un arpegio corto que avisa
   el cambio de aire.
   ============================================================ */

'use strict';

// Familia de extensiones cálidas: mucha 9na y 6ta, ninguna 7ma dominante.
// La clave para relajar no es que el acorde sea bonito sino que NO PIDA
// RESOLUCIÓN: sin sensible ni tritono no se genera expectativa, y sin
// expectativa no hay tensión que sostener.
//
// Progresión I – vi – ii – I6/9, un acorde por ciclo de respiración. Gira
// sobre sí misma y aterriza en C6/9, que al no tener séptima es el más quieto.
//
// Los voicings son abiertos a propósito: graves separados y tensiones arriba.
// Dos notas vecinas en registro grave producen aspereza (batimento dentro de
// la banda crítica del oído), justo lo contrario de lo que se busca.

const ACORDES = [
  {
    nombre: 'Cmaj9',
    // C2 G2 E3 B3 D4 — la 9na (D) arriba del todo, lejos de la raíz
    pad: [65.41, 98.0, 164.81, 246.94, 293.66],
    arpegio: [329.63, 392.0, 493.88], // E4 G4 B4
    sosten: 392.0, // G4 — la 5ta, la nota más neutra del acorde
    pausa: 261.63, // C4 — la raíz
  },
  {
    nombre: 'Am9',
    // A2 E3 G3 C4 B4 — la 9na (B) muy arriba: pegada al C (la 3ra) sonaría
    // a segunda menor, que es exactamente lo que hay que evitar
    pad: [110.0, 164.81, 196.0, 261.63, 493.88],
    arpegio: [329.63, 392.0, 523.25], // E4 G4 C5
    sosten: 329.63,
    pausa: 220.0,
  },
  {
    nombre: 'Dm11',
    // D2 A2 F3 C4 G4 — la 11na (G) queda a una 9na de la 3ra (F). Juntas
    // chocan; separadas más de una octava, la 11na sólo abre el acorde.
    pad: [73.42, 110.0, 174.61, 261.63, 392.0],
    arpegio: [349.23, 440.0, 523.25], // F4 A4 C5
    sosten: 440.0,
    pausa: 293.66,
  },
  {
    nombre: 'C6/9',
    // C2 G2 E3 A3 D4 — sin séptima no hay nada que resolver: por eso
    // funciona como acorde final y no cansa al repetirse
    pad: [65.41, 98.0, 164.81, 220.0, 293.66],
    arpegio: [329.63, 440.0, 587.33], // E4 A4 D5
    sosten: 392.0,
    pausa: 261.63,
  },
];

// Las voces graves pesan más que las agudas, imitando la caída espectral
// natural de un instrumento acústico.
const PESOS_VOCES = [0.5, 0.42, 0.3, 0.22, 0.14];

const VOL_EXHALADO = 0.012;
const VOL_INHALADO = 0.05;

// El pad sigue el nivel del orbe: lleno arriba, tenue abajo.
const volDeNivel = (n) => (n === 1 ? VOL_INHALADO : VOL_EXHALADO);
const frecDeNivel = (n) => (n === 1 ? 520 : 300);

// La forma del gesto ES la instrucción: subir es tomar aire, bajar es
// soltarlo. No hay código que aprenderse.
const GESTO_DE_FASE = {
  inhala: 'sube',
  sosten: 'quieto',
  sostén: 'quieto',
  exhala: 'baja',
  pausa: 'fondo',
};

// A qué nivel deja el orbe cada fase (0 exhalado, 1 inhalado).
const NIVEL_DE_FASE = {
  inhala: 1,
  sosten: 1,
  sostén: 1,
  exhala: 0,
  pausa: 0,
};

/*
  Cadena: 5 osciladores → bus del acorde → lowpass → master → salida.

  El master y el filtro los mueve la respiración; el bus sólo hace el bajón
  al cambiar de armonía. Están separados para que las dos automatizaciones no
  se pisen.

  Los acentos van por fuera del master: al final de la exhalación el pad queda
  casi mudo y el aviso igual tiene que oírse.
*/
function crearMotorArmonia() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();

  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 340;
  filtro.Q.value = 0.4;
  filtro.connect(master);

  const bus = ctx.createGain();
  bus.gain.value = 1;
  bus.connect(filtro);

  const voces = ACORDES[0].pad.map((f, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = PESOS_VOCES[i];
    osc.connect(g);
    g.connect(bus);
    osc.start();
    return osc;
  });

  const acentos = ctx.createGain();
  acentos.gain.value = 1;
  acentos.connect(ctx.destination);

  let idx = 0;

  // Cambiar de acorde retuneando en caliente sonaría a glissando de
  // sintetizador. Se baja el bus, se retunea en el silencio y se vuelve a
  // subir: la armonía aparece ya cambiada, sin clic ni deslizamiento.
  function ponerAcorde(i) {
    idx = ((i % ACORDES.length) + ACORDES.length) % ACORDES.length;
    const t = ctx.currentTime;
    const g = bus.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.0001, t + 0.35);
    voces.forEach((osc, v) => osc.frequency.setValueAtTime(ACORDES[idx].pad[v], t + 0.36));
    g.linearRampToValueAtTime(1, t + 1.4);
  }

  // El aviso de cambio de aire. Notas siempre del acorde en curso, así nunca
  // choca con el pad.
  function acento(gesto) {
    const acorde = ACORDES[idx];
    const t0 = ctx.currentTime;

    let notas;
    let vol;
    if (gesto === 'sube') {
      notas = acorde.arpegio;
      vol = 0.05;
    } else if (gesto === 'baja') {
      notas = [...acorde.arpegio].reverse();
      vol = 0.042;
    } else if (gesto === 'quieto') {
      notas = [acorde.sosten]; // una sola nota: nada se mueve, no hay gesto
      vol = 0.032;
    } else {
      notas = [acorde.pausa];
      vol = 0.026;
    }

    notas.forEach((f, i2) => {
      // 90 ms entre notas: se leen como un solo gesto y no como tres eventos
      // sueltos, sin llegar a sonar a adorno rápido.
      const t = t0 + i2 * 0.09;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;

      const env = ctx.createGain();
      // Ataque de 25 ms: acá está el equilibrio del aviso. Más rápido suena a
      // clic y sobresalta —despertar es lo contrario del objetivo—; más lento
      // deja de percibirse como un evento. La caída larga lo funde con el pad
      // en vez de cortarlo en seco.
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(vol, t + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);

      osc.connect(env);
      env.connect(acentos);
      osc.start(t);
      osc.stop(t + 1.4);
    });
  }

  return {
    ctx,

    acordeActual: () => ACORDES[idx],
    ponerAcorde,
    avanzarAcorde: () => ponerAcorde(idx + 1),

    // Un solo caso para todas las fases: el pad va hacia el nivel de destino.
    // En sostén y pausa el destino es el nivel actual, así que se queda quieto.
    fase(nombreFase, dur) {
      const nivel = NIVEL_DE_FASE[nombreFase] ?? 0;
      const t = ctx.currentTime;
      const g = master.gain;
      const fr = filtro.frequency;

      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      fr.cancelScheduledValues(t);
      fr.setValueAtTime(fr.value, t);

      g.linearRampToValueAtTime(volDeNivel(nivel), t + dur);
      fr.linearRampToValueAtTime(frecDeNivel(nivel), t + dur);

      acento(GESTO_DE_FASE[nombreFase] || 'quieto');
    },

    silenciar(rapido) {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0, t + (rapido ? 0.25 : 1.2));
    },

    reanudar() {
      if (ctx.state === 'suspended') ctx.resume();
    },
  };
}
