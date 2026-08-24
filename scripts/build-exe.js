#!/usr/bin/env node
'use strict';

// Empaqueta Ancla como ejecutable portable de Windows.
//
// No usa electron-builder ni electron-packager a propósito: ambos fallan en
// este entorno (el primero necesita crear symlinks de macOS que Windows
// bloquea sin privilegios; el segundo no resuelve sus módulos internos).
// El empaquetado real es simple: la distribución de Electron con la app
// dentro de resources/app y el binario renombrado.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const raiz = path.join(__dirname, '..');
const distElectron = path.join(raiz, 'node_modules', 'electron', 'dist');
const salida = path.join(raiz, 'dist', 'Ancla');
const NOMBRE_EXE = 'Ancla.exe';

// Lo que va dentro del ejecutable. Nada de node_modules: en producción
// Electron solo necesita el código propio y sus recursos.
// scripts/duck-audio.ps1 va incluido porque main.js lo invoca en runtime.
const CONTENIDO_APP = [
  'main.js',
  'preload.js',
  'renderer',
  'assets',
  path.join('scripts', 'duck-audio.ps1'),
];

function log(msg) {
  console.log(`  ${msg}`);
}

function copiar(origen, destino) {
  fs.cpSync(origen, destino, { recursive: true });
}

function main() {
  if (!fs.existsSync(path.join(distElectron, 'electron.exe'))) {
    console.error(
      'ERROR: falta node_modules/electron/dist/electron.exe.\n' +
        'Ejecuta la instalación de dependencias antes de empaquetar.'
    );
    process.exit(1);
  }

  console.log('\nEmpaquetando Ancla…\n');

  // 1. Partir de cero para no arrastrar restos de builds anteriores.
  //
  //    Salvo `datos/`: ahí viven los registros de la persona, porque el
  //    almacenamiento es portable y queda junto al .exe. Sin este rescate,
  //    cada recompilada le borraría el historial completo.
  const datos = path.join(salida, 'datos');
  const refugio = path.join(raiz, 'dist', '.datos-en-transito');

  fs.rmSync(refugio, { recursive: true, force: true });
  const habiaDatos = fs.existsSync(datos);
  if (habiaDatos) fs.cpSync(datos, refugio, { recursive: true });

  fs.rmSync(salida, { recursive: true, force: true });
  fs.mkdirSync(salida, { recursive: true });

  if (habiaDatos) {
    fs.cpSync(refugio, datos, { recursive: true });
    fs.rmSync(refugio, { recursive: true, force: true });
    log('Datos existentes conservados.');
  }

  // 2. Distribución de Electron
  log('Copiando runtime de Electron…');
  copiar(distElectron, salida);

  // 3. La app reemplaza a la aplicación por defecto de Electron
  const recursos = path.join(salida, 'resources');
  fs.rmSync(path.join(recursos, 'default_app.asar'), { force: true });

  const destinoApp = path.join(recursos, 'app');
  fs.mkdirSync(destinoApp, { recursive: true });

  log('Copiando la aplicación…');
  for (const item of CONTENIDO_APP) {
    const origen = path.join(raiz, item);
    if (!fs.existsSync(origen)) continue;
    copiar(origen, path.join(destinoApp, item));
  }

  // package.json mínimo: en producción no hacen falta scripts ni devDeps
  const pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'));
  fs.writeFileSync(
    path.join(destinoApp, 'package.json'),
    JSON.stringify(
      {
        name: pkg.name,
        productName: pkg.productName || 'Ancla',
        version: pkg.version,
        description: pkg.description,
        main: pkg.main,
      },
      null,
      2
    )
  );

  // 4. Renombrar el binario para que la app se llame Ancla
  fs.renameSync(path.join(salida, 'electron.exe'), path.join(salida, NOMBRE_EXE));

  // 5. Icono propio. rcedit es opcional: sin él el .exe funciona igual,
  //    solo conserva el icono genérico de Electron.
  const rcedit = path.join(
    process.env.LOCALAPPDATA || '',
    'electron-builder',
    'Cache',
    'winCodeSign',
    'winCodeSign',
    'rcedit-x64.exe'
  );
  const icono = path.join(raiz, 'assets', 'icon.ico');

  if (fs.existsSync(rcedit) && fs.existsSync(icono)) {
    try {
      execFileSync(rcedit, [
        path.join(salida, NOMBRE_EXE),
        '--set-icon', icono,
        '--set-version-string', 'ProductName', 'Ancla',
        '--set-version-string', 'FileDescription', pkg.description || 'Ancla',
        '--set-version-string', 'CompanyName', 'Ancla',
        '--set-file-version', pkg.version,
      ]);
      log('Icono y metadatos aplicados.');
    } catch (e) {
      log(`Aviso: no se pudo aplicar el icono (${e.message.split('\n')[0]}).`);
    }
  } else {
    log('Aviso: rcedit no disponible, se conserva el icono de Electron.');
  }

  console.log(`\nListo → dist\\Ancla\\${NOMBRE_EXE}\n`);
}

main();
