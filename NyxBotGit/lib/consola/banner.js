import { readFileSync } from 'node:fs';
import { c, negrita, ancho, saludo } from './ansi.js';
import { BOT_NAME } from '../../config/config.js';

function leerVersion() {
  try {
    const url = new URL('../../package.json', import.meta.url);
    return JSON.parse(readFileSync(url, 'utf8')).version || '';
  } catch {
    return '';
  }
}

export function mostrarBanner({ nombre = BOT_NAME, autor = 'Diego' } = {}) {
  const w = ancho();
  const barra = c.azulV('┊');
  const version = leerVersion();
  const marca = [...nombre.toUpperCase()].join(' ');

  const fila = (texto = '') => `  ${barra}  ${texto}`;

  console.log('');
  console.log(negrita(c.azul(' ✦ INICIANDO SISTEMA ···')));
  console.log('');
  console.log(c.azulV(`  ╭${'┅'.repeat(w)}`));
  console.log(fila(`${c.cian('◈')} ${negrita(c.cian(marca))}  ${c.gris('❚')}  ${c.gris(version ? `v${version}` : 'Wa Bot')}`));
  console.log(fila(c.gris(`Powered by ${autor} ✧ WhatsApp Bot`)));
  console.log(fila());
  console.log(fila(`${c.magentaV('✿')} ${negrita(c.blanco(`${saludo()}, ${autor}.`))}`));
  console.log(fila(c.magenta('Tu asistente inteligente para WhatsApp')));
  console.log(c.azulV(`  ╰${'┅'.repeat(w)}`));
  console.log('');
}
