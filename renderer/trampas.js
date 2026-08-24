// Trampas mentales — patrones de pensamiento que conviene reconocer.
// Edita este archivo para cambiar, quitar o agregar trampas: los chips del
// registro se generan desde este array, así que agregar una es una línea.
//
// El `nombre` es corto para reconocerlo de un vistazo estando mal. La `pista`
// va en primera persona a propósito: la persona tiene que reconocerse en la
// frase, no entender la teoría detrás. "Salto al peor final" funciona;
// "inferencia arbitraria sobre eventos futuros" no.
//
// El `id` se guarda en disco — no cambiarlo sin migrar los registros viejos.

const TRAMPAS = [
  {
    id: 'catastrofizar',
    nombre: 'Catastrofizar',
    pista: 'Salto al peor final posible y lo doy por hecho.',
  },
  {
    id: 'adivinar-futuro',
    nombre: 'Adivinar el futuro',
    pista: 'Predigo lo que va a pasar como si ya hubiera pasado.',
  },
  {
    id: 'leer-mentes',
    nombre: 'Leer la mente',
    pista: 'Asumo lo que el otro piensa de mí sin haberle preguntado.',
  },
  {
    id: 'personalizar',
    nombre: 'Personalizar',
    pista: 'Me hago responsable de algo que no depende solo de mí.',
  },
  {
    id: 'todo-o-nada',
    nombre: 'Todo o nada',
    pista: 'O sale perfecto o es un fracaso. No existe el medio.',
  },
  {
    id: 'sobregeneralizar',
    nombre: 'Sobregeneralizar',
    pista: 'Pasó una vez, entonces pasa "siempre".',
  },
  {
    id: 'filtro-negativo',
    nombre: 'Filtro negativo',
    pista: 'Me quedo con el único detalle malo y borro el resto.',
  },
  {
    id: 'razonamiento-emocional',
    nombre: 'Razonar con la emoción',
    pista: 'Lo siento así, entonces tiene que ser verdad.',
  },
  {
    id: 'deberia',
    nombre: 'Los "debería"',
    pista: 'Me exijo con una regla que no le aplicaría a nadie más.',
  },
  {
    id: 'etiquetar',
    nombre: 'Etiquetarme',
    pista: 'De un error saco una identidad: "soy un inútil".',
  },
];
