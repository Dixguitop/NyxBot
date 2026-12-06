import fs from 'fs';
import path from 'path';

const almacenes = new Map();

function cargar(ruta, porDefecto) {
  try {
    if (fs.existsSync(ruta)) return JSON.parse(fs.readFileSync(ruta, 'utf-8'));
  } catch (err) {
    console.error(`⚠️ ${path.basename(ruta)} ilegible, se empieza vacío:`, err.message);
  }
  return porDefecto;
}

function escribirAhora(ruta, almacen) {
  try {
    fs.mkdirSync(path.dirname(ruta), { recursive: true });
    const tmp = ruta + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(almacen.data));
    fs.renameSync(tmp, ruta);
    almacen.sucio = false;
  } catch (err) {
    console.error(`❌ No se pudo guardar ${path.basename(ruta)}:`, err.message);
  }
}

export function obtenerJSON(ruta, porDefecto = {}) {
  const abs = path.resolve(ruta);
  let almacen = almacenes.get(abs);
  if (!almacen) {
    almacen = { data: cargar(abs, porDefecto), timer: null, sucio: false };
    almacenes.set(abs, almacen);
  }
  return almacen.data;
}

export function marcarCambio(ruta, retrasoMs = 3000) {
  const abs = path.resolve(ruta);
  const almacen = almacenes.get(abs);
  if (!almacen) return;
  almacen.sucio = true;
  if (almacen.timer) return;
  almacen.timer = setTimeout(() => {
    almacen.timer = null;
    escribirAhora(abs, almacen);
  }, retrasoMs);
  almacen.timer.unref?.();
}

export function guardarTodo() {
  for (const [ruta, almacen] of almacenes) {
    if (almacen.timer) {
      clearTimeout(almacen.timer);
      almacen.timer = null;
    }
    if (almacen.sucio) escribirAhora(ruta, almacen);
  }
}

process.on('exit', guardarTodo);
for (const senal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(senal, () => {
    guardarTodo();
    process.exit(0);
  });
}
