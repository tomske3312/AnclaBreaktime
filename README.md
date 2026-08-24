# Ancla

App de escritorio de bienestar para tomarte una pausa sin dejar de hacer lo
que estabas haciendo. Se abre al lado, no encima: la idea es poder usarla
esperando que caiga una partida o entre dos tareas.

Tres herramientas para tres momentos distintos:

- **Respirar** — baja el pulso. Orbe que respira, pasajes de Marco Aurelio y
  Séneca, pad sonoro generado en vivo.
- **Escribirlo** — una nota breve y guiada: qué está pasando, qué te estás
  diciendo, qué evidencia real hay, qué le dirías a un amigo.
- **Moverte** — descarga la energía en vez de calmarla. Flexiones,
  sentadillas, saltos o plancha.

## Levantar el proyecto

```bash
pnpm install
pnpm start
```

Para generar el ejecutable portable (`dist/Ancla/Ancla.exe`):

```bash
pnpm dist
```

## Cómo se usa

Al abrir ves **la casa**: cómo has estado llegando últimamente, cuántas notas
llevas y qué herramienta te ha servido más. Encima de todo, el único botón que
importa: **¿Cómo te sientes ahora?**

1. Pones un punto en el mapa de ánimo — horizontal **mal ↔ bien**, vertical
   **apagado ↔ acelerado**. Los cuatro cuadrantes piden cosas distintas.
2. Respondes si hay **un pensamiento específico dando vueltas**. Eso decide
   entre mover el cuerpo y escribir la nota.
3. La app **propone una sola cosa, con su razón**. Aceptas con "Vamos" o abres
   los ajustes con "otra cosa".
4. Al terminar vuelves a ubicarte en el mismo mapa. Ese antes/después es lo
   que alimenta las estadísticas de la casa.

`Esc` retrocede un paso, siempre. La **×** de la barra esconde la app a la
bandeja; para cerrarla del todo, clic derecho en el ícono de bandeja →
"Salir de Ancla". `Ctrl+Shift+Espacio` la trae al frente desde cualquier lado.

También hay un **widget flotante** en la segunda pantalla: un orbe que respira
con play/stop, cuatro ritmos y sonido opcional, sin abrir la app entera.

## Editar el contenido

Un archivo por tipo de contenido, todos en `renderer/`:

| Archivo | Qué contiene |
|---|---|
| `frases.js` | Pasajes de Marco Aurelio y Séneca, agrupados por ánimo |
| `trampas.js` | Patrones de pensamiento de la nota |
| `movimientos.js` | Ejercicios, con su objetivo y su nota |

## Estructura

```
ancla/
├── main.js              # Electron: ventana, bandeja, atajo, widget, disco
├── preload.js           # puente IPC seguro
├── scripts/
│   ├── build-exe.js     # empaquetado propio (ver Notas técnicas)
│   └── duck-audio.ps1   # bajar el volumen del resto del PC
├── assets/
└── renderer/
    ├── index.html       # inicio · mapa · propuesta · las tres herramientas
    ├── styles.css       # paleta nocturna, tipografía
    ├── app.js           # inicio, stats, mapa de ánimo, orbe, audio
    ├── registro.js      # flujo de la nota
    ├── movimiento.js    # flujo de movimiento
    ├── frases.js        # ← contenido
    ├── trampas.js       # ← contenido
    ├── movimientos.js   # ← contenido
    ├── widget.html      # widget de la segunda pantalla
    └── widget.js
```

## Dónde quedan tus datos

Todo se guarda **junto al ejecutable**, en `datos/`, no en `AppData`:

```
dist/Ancla/
├── Ancla.exe
└── datos/
    ├── registros.jsonl   ← notas y movimientos, una línea por entrada
    ├── prefs.json
    └── widget-pos.json
```

Es a propósito: así te puedes llevar la carpeta completa en un pendrive, y
puedes abrir o borrar los archivos sin ir a buscarlos a una ruta escondida del
sistema. `registros.jsonl` es texto plano — se abre con el Bloc de notas.

En desarrollo (`pnpm start`) la carpeta aparece en la raíz del repo; está en
`.gitignore` para que nunca se suba.

**Tres cosas que conviene saber:**

- `datos/` es privado. Si distribuyes el `.exe`, **borra `datos/` del paquete
  antes de comprimirlo**: `pnpm dist` lo conserva a propósito entre
  compilaciones, así que un ZIP de `dist/Ancla/` se llevaría tus notas dentro.
- `pnpm dist` borra y rehace `dist/Ancla/`, pero **conserva `datos/`**. Si
  algún día cambias el script de empaquetado, cuida ese rescate o una
  recompilada se lleva el historial.
- Si el `.exe` queda en una carpeta sin permiso de escritura (Program Files,
  un pendrive de solo lectura), la app cae a `AppData` en vez de perder la
  nota. Es una reserva, no el comportamiento normal.

## Notas técnicas

- **Ventana normal, sin marco.** Se dibuja una barra propia porque el marco de
  Windows rompe la paleta. Tamaño y posición se recuerdan en `datos/`.
- **El sonido es sintetizado, no hay archivos de audio.** El pad de la app son
  senos graves tras un lowpass que respira con el orbe. El del widget además
  toca una progresión I–vi–ii–I6/9 con extensiones cálidas, un acorde por
  ciclo, y marca cada cambio de fase con un arpegio corto — sube al inhalar,
  baja al exhalar, de modo que la forma del gesto *es* la instrucción.
- **El ánimo se mide en dos ejes** (valencia × activación, el circumplejo
  afectivo). El mismo mapa se usa al empezar y al terminar: medir el antes con
  dos ejes y el después con una barra haría la comparación imposible.
- `registros.jsonl` es **append-only**. Con un array JSON habría que reescribir
  el archivo entero en cada guardado, y un cierre a destiempo se llevaría todo;
  así una línea cortada cuesta una nota.
- El empaquetado es **un script propio** (`scripts/build-exe.js`), no
  electron-builder ni electron-packager: el primero no puede crear sus symlinks
  de caché en Windows sin privilegios y el segundo no resuelve sus módulos
  internos bajo pnpm. `.npmrc` fuerza `node-linker=hoisted` por lo mismo.
- Las tipografías se cargan de Google Fonts; sin internet degradan a
  Georgia/system sin romper nada.
- Respeta `prefers-reduced-motion`. El canvas además deja de dibujar motas y
  aurora mientras se escribe: cuatro minutos de mezcla aditiva a 60 fps es
  ventilador y batería justo en un ejercicio de calma.
- Instancia única: si abres otra, trae al frente la que ya corre.

## Pendientes

- **Historial completo** — hoy la casa muestra el resumen; falta poder abrir
  las notas una por una y borrarlas selectivamente.
- **Anclaje 5-4-3-2-1** — la cuarta herramienta, atención a los sentidos, está
  diseñada pero no construida.
- **Tipografías locales** — hoy vienen de Google Fonts; servirlas desde
  `assets/` haría que la app no toque la red nunca.
- Auto-inicio con Windows (`app.setLoginItemSettings`).
