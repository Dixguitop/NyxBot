import { readdir } from 'node:fs/promises';
import { join, extname, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { c, negrita } from './consola/ansi.js';
import { crearProgreso, estado, sesion } from './consola/index.js';

const COMMANDS_DIR = join(process.cwd(), 'commands');
const MAX_AVISOS_VISIBLES = 8;

async function listarArchivos(dir, salida = []) {
  let entradas;
  try {
    entradas = await readdir(dir, { withFileTypes: true });
  } catch (err) {
    salida.errorLectura = `No se pudo leer ${dir}: ${err.message}`;
    return salida;
  }

  entradas.sort((a, b) => a.name.localeCompare(b.name));
  for (const entrada of entradas) {
    const ruta = join(dir, entrada.name);
    if (entrada.isDirectory()) await listarArchivos(ruta, salida);
    else if (entrada.isFile() && extname(entrada.name) === '.js') salida.push(ruta);
  }
  return salida;
}

export async function loadCommands() {
  const commands = new Map();
  const aliases = new Map();
  const avisos = [];

  const archivos = await listarArchivos(COMMANDS_DIR);
  if (archivos.errorLectura) avisos.push({ nivel: 'error', texto: archivos.errorLectura });

  const progreso = crearProgreso({ etiqueta: 'Comandos', total: archivos.length });

  for (const ruta of archivos) {
    const corto = relative(COMMANDS_DIR, ruta);
    try {
      const mod = await import(pathToFileURL(ruta).href);
      const cmd = mod.default;

      if (!cmd || typeof cmd.execute !== 'function' || !cmd.name) {
        avisos.push({ nivel: 'aviso', texto: `Archivo inválido: ${corto}` });
      } else {
        const nombre = cmd.name.toLowerCase();
        if (commands.has(nombre)) {
          avisos.push({ nivel: 'aviso', texto: `Duplicado "${nombre}" → se ignora ${corto}` });
        } else {
          commands.set(nombre, cmd);
          if (Array.isArray(cmd.aliases)) {
            for (const alias of cmd.aliases) {
              const a = String(alias).toLowerCase();
              if (aliases.has(a) || commands.has(a)) continue;
              aliases.set(a, nombre);
            }
          }
        }
      }
    } catch (err) {
      avisos.push({ nivel: 'error', texto: `Error cargando ${corto}: ${err.message}` });
    }
    progreso.avanzar();
  }

  commands.aliases = aliases;
  sesion.comandos = commands.size;
  sesion.alias = aliases.size;

  const segundos = (progreso.ms / 1000).toFixed(1);
  const conProblemas = avisos.length > 0 ? c.amarillo(` ❚ ${avisos.length} con avisos`) : '';
  progreso.terminar(
    `  ${c.verdeV('✓')} ${negrita(c.blanco(`${commands.size}/${archivos.length}`))} ${c.gris('comandos')} ` +
      `${c.gris('❚')} ${negrita(c.blanco(aliases.size))} ${c.gris('alias')} ` +
      `${c.gris('❚')} ${c.gris(`${segundos}s`)}${conProblemas}`
  );

  for (const { nivel, texto } of avisos.slice(0, MAX_AVISOS_VISIBLES)) {
    estado[nivel === 'error' ? 'error' : 'aviso'](texto);
  }
  if (avisos.length > MAX_AVISOS_VISIBLES) {
    estado.nota(`… y ${avisos.length - MAX_AVISOS_VISIBLES} avisos más`);
  }

  return commands;
}
