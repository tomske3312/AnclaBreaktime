// Ancla — proceso principal
// Ventana normal que vive en la bandeja del sistema, más un widget flotante
// en la segunda pantalla. No toma la pantalla completa a propósito: la app
// se usa mientras pasa otra cosa, no en vez de todo lo demás.

const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  globalShortcut,
  screen,
  ipcMain,
  nativeImage,
  clipboard,
} = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

const DUCK_SCRIPT = path.join(__dirname, 'scripts', 'duck-audio.ps1');

// Baja (o restaura) el volumen de toda la PC excepto el de Ancla.
// level: 0.0 (silencio total afuera) .. 1.0 (sin tocar nada)
function duckExternalAudio(level) {
  const clamped = Math.max(0, Math.min(1, Number(level)));
  execFile(
    'powershell',
    [
      '-NoProfile',
      '-ExecutionPolicy', 'Bypass',
      '-File', DUCK_SCRIPT,
      '-Level', String(clamped),
    ],
    { windowsHide: true },
    (err) => {
      if (err) console.error('duck-audio error:', err.message);
    }
  );
}

let tray = null;
let ventana = null;
let widgetWin = null;
let quitting = false;

const HOTKEY = 'CommandOrControl+Shift+Space';

// ---------------------------------------------------------------- widget

const WIDGET_ANCHO = 280;
const WIDGET_ALTO = 280;
const WIDGET_MARGEN = 28;

// Va con los demás datos para que la carpeta portable lleve todo el estado.
const archivoPosWidget = () => path.join(carpetaDatos(), 'widget-pos.json');

function leerPosWidget() {
  try {
    const p = JSON.parse(fs.readFileSync(archivoPosWidget(), 'utf8'));
    if (Number.isFinite(p.x) && Number.isFinite(p.y)) return p;
  } catch (_) {
    /* primera vez o archivo ilegible */
  }
  return null;
}

function guardarPosWidget() {
  if (!widgetWin || widgetWin.isDestroyed()) return;
  try {
    const [x, y] = widgetWin.getPosition();
    fs.writeFileSync(archivoPosWidget(), JSON.stringify({ x, y }));
  } catch (_) {
    /* no es crítico */
  }
}

// Esquina inferior derecha de la segunda pantalla; si hay una sola, la principal.
function posWidgetPorDefecto() {
  const principal = screen.getPrimaryDisplay();
  const destino =
    screen.getAllDisplays().find((d) => d.id !== principal.id) || principal;
  const a = destino.workArea;
  return {
    x: Math.round(a.x + a.width - WIDGET_ANCHO - WIDGET_MARGEN),
    y: Math.round(a.y + a.height - WIDGET_ALTO - WIDGET_MARGEN),
  };
}

// Una posición guardada deja de servir si ese monitor ya no está conectado.
function posVisible(p) {
  if (!p) return false;
  return screen.getAllDisplays().some((d) => {
    const a = d.workArea;
    return (
      p.x + WIDGET_ANCHO > a.x &&
      p.x < a.x + a.width &&
      p.y + WIDGET_ALTO > a.y &&
      p.y < a.y + a.height
    );
  });
}

function createWidget() {
  const guardada = leerPosWidget();
  const pos = posVisible(guardada) ? guardada : posWidgetPorDefecto();

  widgetWin = new BrowserWindow({
    x: pos.x,
    y: pos.y,
    width: WIDGET_ANCHO,
    height: WIDGET_ALTO,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // 'floating' lo deja sobre ventanas normales sin tapar diálogos del sistema
  widgetWin.setAlwaysOnTop(true, 'floating');
  widgetWin.loadFile(path.join(__dirname, 'renderer', 'widget.html'));

  // En Windows, una ventana transparente sin marco puede ignorar el x/y del
  // constructor (el SO la manda a la posición de cascada). Se fija de nuevo
  // ya creada, y recién entonces se escucha 'moved' — si no, el primer
  // movimiento del SO pisaría la posición guardada del usuario.
  widgetWin.setPosition(pos.x, pos.y);
  widgetWin.once('ready-to-show', () => {
    if (widgetWin.isDestroyed()) return;
    widgetWin.setPosition(pos.x, pos.y);
    widgetWin.on('moved', guardarPosWidget);
  });

  // La × oculta; salir de verdad es desde la bandeja.
  widgetWin.on('close', (e) => {
    if (!quitting) {
      e.preventDefault();
      guardarPosWidget();
      widgetWin.hide();
    }
  });
}

function mostrarWidget() {
  if (!widgetWin || widgetWin.isDestroyed()) {
    createWidget();
    return;
  }
  if (!widgetWin.isVisible()) widgetWin.show();
  widgetWin.setAlwaysOnTop(true, 'floating');
}

function ocultarWidget() {
  if (widgetWin && !widgetWin.isDestroyed() && widgetWin.isVisible()) {
    guardarPosWidget();
    widgetWin.hide();
  }
}

// Devolverlo a la segunda pantalla cuando quedó fuera de vista.
function reubicarWidget() {
  if (!widgetWin || widgetWin.isDestroyed()) {
    createWidget();
    return;
  }
  const p = posWidgetPorDefecto();
  widgetWin.setPosition(p.x, p.y);
  guardarPosWidget();
  if (!widgetWin.isVisible()) widgetWin.show();
}

// ---------------------------------------------------------------- ventana
//
// Ventana normal, no kiosco. Ancla dejó de ser una pantalla completa que
// secuestra la pantalla: se usa mientras pasa otra cosa —esperando que
// caiga una partida, entre tareas— así que no puede tapar nada ni apagar
// los otros monitores.

const VENTANA_ANCHO = 940;
const VENTANA_ALTO = 660;

const archivoVentana = () => path.join(carpetaDatos(), 'ventana.json');

function leerBoundsVentana() {
  try {
    const b = JSON.parse(fs.readFileSync(archivoVentana(), 'utf8'));
    if (Number.isFinite(b.width) && Number.isFinite(b.height)) return b;
  } catch (_) {
    /* primera vez */
  }
  return null;
}

function guardarBoundsVentana() {
  if (!ventana || ventana.isDestroyed() || ventana.isMinimized()) return;
  try {
    fs.writeFileSync(archivoVentana(), JSON.stringify(ventana.getBounds()));
  } catch (_) {
    /* no es crítico */
  }
}

function abrirVentana() {
  if (ventana && !ventana.isDestroyed()) {
    if (!ventana.isVisible()) ventana.show();
    if (ventana.isMinimized()) ventana.restore();
    ventana.focus();
    return;
  }

  const guardada = leerBoundsVentana();
  ventana = new BrowserWindow({
    ...(guardada || { width: VENTANA_ANCHO, height: VENTANA_ALTO }),
    minWidth: 760,
    minHeight: 560,
    // Sin marco pero con barra propia: el marco de Windows rompe la paleta.
    frame: false,
    backgroundColor: '#06090F',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  ventana.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  ventana.once('ready-to-show', () => ventana.show());

  ventana.on('resized', guardarBoundsVentana);
  ventana.on('moved', guardarBoundsVentana);

  // La × esconde a la bandeja; salir de verdad es desde el menú del ícono.
  ventana.on('close', (e) => {
    if (!quitting) {
      e.preventDefault();
      guardarBoundsVentana();
      duckExternalAudio(1); // nunca dejar el resto del PC bajo de volumen
      ventana.hide();
    }
  });
}

function ocultarVentana() {
  if (ventana && !ventana.isDestroyed() && ventana.isVisible()) {
    guardarBoundsVentana();
    duckExternalAudio(1);
    ventana.hide();
  }
}

// ---------------------------------------------------------------- modos
//
// La ventana y el widget son dos formas de lo mismo, no dos ventanas que
// convivan: tener el orbe flotando encima mientras la app está abierta es
// ruido, no una función. Cambiar de modo apaga el otro.

function modoVentana() {
  ocultarWidget();
  abrirVentana();
}

function modoWidget() {
  ocultarVentana();
  mostrarWidget();
}

ipcMain.on('audio:duck', (event, level) => duckExternalAudio(level));
ipcMain.on('window:open', modoVentana);
ipcMain.on('window:widget-mode', modoWidget);
ipcMain.on('window:hide', ocultarVentana);
ipcMain.on('window:minimize', () => {
  if (ventana && !ventana.isDestroyed()) ventana.minimize();
});
ipcMain.on('widget:hide', ocultarWidget);

// ---------------------------------------------------------------- registros
//
// Solo el proceso principal toca el disco; el renderer nunca conoce la ruta
// hasta que el main se la dice. Es la misma línea que ya trazan
// leerPosWidget/guardarPosWidget.

// Portable a propósito: los datos viven en una carpeta `datos/` junto al
// ejecutable, no en AppData, para poder llevarse Ancla entera en un pendrive
// y para poder abrir y borrar los archivos sin ir a buscarlos a una ruta
// escondida del sistema.
//
// Reserva: si esa carpeta no se puede escribir —el .exe puesto en Program
// Files, un pendrive de solo lectura— se cae a userData. Perder un registro
// por no poder escribir sería peor que guardar en una ruta menos cómoda.
let carpetaDatosCache = null;

function carpetaDatos() {
  if (carpetaDatosCache) return carpetaDatosCache;

  const portable = app.isPackaged
    ? path.join(path.dirname(app.getPath('exe')), 'datos')
    : path.join(__dirname, 'datos');

  try {
    fs.mkdirSync(portable, { recursive: true });
    fs.accessSync(portable, fs.constants.W_OK);
    carpetaDatosCache = portable;
  } catch (_) {
    carpetaDatosCache = app.getPath('userData');
  }
  return carpetaDatosCache;
}

const archivoRegistros = () => path.join(carpetaDatos(), 'registros.jsonl');

const archivoPrefs = () => path.join(carpetaDatos(), 'prefs.json');

const TOPE_TEXTO = 2000;
const TIPOS = ['sesion', 'registro', 'movimiento'];

// Nunca se escribe en disco el objeto tal como vino del renderer: un bug allá
// no puede ensuciar ni inflar un archivo que la persona conserva por años.
// La fecha la pone el main y no el renderer, para tener una sola fuente y no
// terminar con registros fechados al revés por un reloj corrido.
function sanearRegistro(bruto = {}) {
  const texto = (v) => (typeof v === 'string' ? v.slice(0, TOPE_TEXTO).trim() : '');
  // Los ejes del mapa de ánimo van de -1 a 1; se redondean a dos decimales
  // porque más precisión que esa no significa nada.
  const eje = (v) =>
    Number.isFinite(v) ? Math.round(Math.min(1, Math.max(-1, v)) * 100) / 100 : null;

  return {
    v: 1,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    fecha: new Date().toISOString(),
    // Lista blanca: sin esto un tipo nuevo se guardaba en silencio como
    // 'registro' y las estadísticas lo contaban en la columna equivocada.
    tipo: TIPOS.includes(bruto.tipo) ? bruto.tipo : 'registro',
    animo: texto(bruto.animo).slice(0, 32) || null,
    // El ánimo se mide con el mismo mapa de dos ejes al empezar y al terminar.
    // Guardar los cuatro números es lo que permite ver el movimiento: de
    // dónde saliste y a dónde llegaste.
    valenciaAntes: eje(bruto.valenciaAntes),
    activacionAntes: eje(bruto.activacionAntes),
    valenciaDespues: eje(bruto.valenciaDespues),
    activacionDespues: eje(bruto.activacionDespues),
    rumiando: typeof bruto.rumiando === 'boolean' ? bruto.rumiando : null,
    situacion: texto(bruto.situacion),
    pensamiento: texto(bruto.pensamiento),
    evidencia: texto(bruto.evidencia),
    consejoAmigo: texto(bruto.consejoAmigo),
    // Se acotan igual que el resto del texto: un archivo editado a mano no
    // puede meter una cadena arbitrariamente larga en las estadísticas.
    trampas: Array.isArray(bruto.trampas)
      ? bruto.trampas
          .filter((t) => typeof t === 'string')
          .slice(0, 12)
          .map((t) => t.slice(0, 64))
      : [],
    guion: texto(bruto.guion).slice(0, 32) || null,
    completado: bruto.completado === true,
    duracionSeg: Number.isFinite(bruto.duracionSeg) ? Math.round(bruto.duracionSeg) : null,
  };
}

// JSONL en vez de un array JSON: la app se puede matar desde la bandeja en
// cualquier instante. Con un array habría que reescribir el archivo entero en
// cada guardado y una escritura cortada se llevaría TODOS los registros; acá
// una línea rota cuesta un registro.
function leerRegistros() {
  try {
    return fs
      .readFileSync(archivoRegistros(), 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((linea) => {
        try {
          return JSON.parse(linea);
        } catch (_) {
          return null; // línea cortada por un cierre a destiempo
        }
      })
      .filter(Boolean);
  } catch (_) {
    return []; // todavía no existe
  }
}

ipcMain.handle('records:save', (event, bruto) => {
  const reg = sanearRegistro(bruto);
  try {
    // Síncrono a propósito: el renderer cierra la ventana apenas resuelve
    // esta promesa, así que los bytes tienen que estar ya en el SO.
    fs.appendFileSync(archivoRegistros(), JSON.stringify(reg) + '\n', 'utf8');
    return { ok: true, id: reg.id };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

// Devuelve la ruta junto con los datos: el historial promete dónde está el
// archivo y esa promesa no se puede escribir a mano — en desarrollo y
// empaquetado la carpeta difiere.
ipcMain.handle('records:list', () => ({
  registros: leerRegistros(),
  ruta: archivoRegistros(),
}));

ipcMain.handle('records:delete-all', () => {
  try {
    fs.rmSync(archivoRegistros(), { force: true });
    return { ok: true, ruta: archivoRegistros() };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

function leerPrefs() {
  try {
    return JSON.parse(fs.readFileSync(archivoPrefs(), 'utf8'));
  } catch (_) {
    return {};
  }
}

ipcMain.handle('prefs:get', () => leerPrefs());

ipcMain.handle('prefs:set', (event, parche) => {
  const prefs = { ...leerPrefs(), ...(parche || {}) };
  try {
    fs.writeFileSync(archivoPrefs(), JSON.stringify(prefs), 'utf8');
  } catch (_) {
    /* no es crítico: se vuelve a preguntar la próxima vez */
  }
  return prefs;
});

// Va por el módulo de Electron y no por navigator.clipboard: copiar un número
// de crisis no puede depender de un permiso del navegador.
ipcMain.on('clipboard:write', (event, texto) =>
  clipboard.writeText(String(texto).slice(0, 500))
);

// ---------------------------------------------------------------- tray

function createTray() {
  const icon = nativeImage.createFromPath(
    path.join(__dirname, 'assets', 'tray.png')
  );
  tray = new Tray(icon);
  tray.setToolTip('Ancla — regresa aquí');
  const menu = Menu.buildFromTemplate([
    { label: 'Abrir Ancla', click: modoVentana },
    { label: 'Modo widget', click: modoWidget },
    { type: 'separator' },
    { label: 'Llevar el widget a la segunda pantalla', click: reubicarWidget },
    { type: 'separator' },
    { label: `Atajo global: ${HOTKEY.replace('CommandOrControl', 'Ctrl')}`, enabled: false },
    { type: 'separator' },
    {
      label: 'Salir de Ancla',
      click: () => {
        quitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(menu);
  tray.on('click', modoVentana);
}

// ---------------------------------------------------------------- app

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', modoVentana);

  app.whenReady().then(() => {
    createTray();
    // El widget ya no se crea al arrancar: es el otro modo, no un adorno
    // permanente. Se crea la primera vez que se pide.
    //
    // Abrir el .exe abre la app. Antes se quedaba escondida en la bandeja
    // esperando el atajo, que tenía sentido para una pantalla de emergencia y ninguno
    // para algo que uno abre a propósito.
    abrirVentana();
    globalShortcut.register(HOTKEY, modoVentana);

    // Si cambia el arreglo de monitores, no dejar el widget fuera de pantalla.
    screen.on('display-removed', () => {
      if (!posVisible(leerPosWidget())) reubicarWidget();
    });
  });

  // App de bandeja: no cerrar al no haber ventanas
  app.on('window-all-closed', () => {});

  app.on('before-quit', () => {
    quitting = true;
    guardarPosWidget();
  });

  app.on('will-quit', () => {
    globalShortcut.unregisterAll();
    duckExternalAudio(1); // red de seguridad: nunca dejar el resto del PC mudo
  });
}
