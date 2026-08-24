const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ancla', {
  duckExternalAudio: (level) => ipcRenderer.send('audio:duck', level),

  // Ventana principal
  abrirVentana: () => ipcRenderer.send('window:open'),
  modoWidget: () => ipcRenderer.send('window:widget-mode'),
  ocultarVentana: () => ipcRenderer.send('window:hide'),
  minimizarVentana: () => ipcRenderer.send('window:minimize'),

  // Widget de la segunda pantalla
  hideWidget: () => ipcRenderer.send('widget:hide'),

  // Registros — la primera IPC con respuesta del proyecto. Devuelven promesas:
  // el renderer nunca toca fs ni sabe la ruta hasta que el main se la dice.
  guardarRegistro: (registro) => ipcRenderer.invoke('records:save', registro),
  listarRegistros: () => ipcRenderer.invoke('records:list'),
  borrarRegistros: () => ipcRenderer.invoke('records:delete-all'),

  leerPrefs: () => ipcRenderer.invoke('prefs:get'),
  guardarPrefs: (parche) => ipcRenderer.invoke('prefs:set', parche),

  copiar: (texto) => ipcRenderer.send('clipboard:write', texto),
});
