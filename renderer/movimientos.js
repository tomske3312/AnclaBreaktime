// Movimientos — descargar la tensión por el cuerpo.
//
// La tercera herramienta responde a un problema distinto que las otras dos:
// respirar baja la activación, el registro examina el pensamiento, y esto
// quema la activación en vez de calmarla. Sirve cuando el cuerpo está
// cargado y quedarse quieto es justamente lo que no funciona.
//
// Edita este archivo para cambiar los movimientos. `objetivo` es lo que se
// muestra en grande; `tipo` decide si la pantalla cuenta repeticiones
// (mentalmente, la persona) o corre un reloj.
//
// El `id` se guarda en disco — no cambiarlo sin migrar los registros viejos.

const MOVIMIENTOS = [
  {
    id: 'flexiones',
    nombre: 'Flexiones',
    objetivo: '10',
    unidad: 'flexiones',
    tipo: 'reps',
    nota: 'Hasta el suelo. Sin apurarse.',
  },
  {
    id: 'sentadillas',
    nombre: 'Sentadillas',
    objetivo: '20',
    unidad: 'sentadillas',
    tipo: 'reps',
    nota: 'Peso en los talones.',
  },
  {
    id: 'saltos',
    nombre: 'Saltos',
    objetivo: '30',
    unidad: 'saltos',
    tipo: 'reps',
    nota: 'Jumping jacks. Sube el pulso rápido.',
  },
  {
    id: 'plancha',
    nombre: 'Plancha',
    objetivo: '45',
    unidad: 'segundos',
    tipo: 'tiempo',
    segundos: 45,
    nota: 'Sin hundir la cadera.',
  },
];
