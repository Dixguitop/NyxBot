import { c, negrita, etiquetas, ancho, limpiar, letrasNegrita, horaActual } from './ansi.js';
import { estado } from './estado.js';
import { sesion } from './datos.js';
import { PREFIXES, BOT_NAME } from '../../config/config.js';

const rotulo = (t) => c.cian(letrasNegrita(t.padEnd(9)));

export function mostrarConexion({ nombre, numero } = {}) {
  const cuenta = limpiar(nombre) || limpiar(numero) || BOT_NAME;

  if (sesion.panelMostrado) {
    estado.ok(`Conexión restablecida: ${cuenta}`);
    return;
  }
  sesion.panelMostrado = true;

  const w = ancho();
  const barra = c.azulV('┊');
  const fila = (nombreFila, valor) => `${barra} ${c.magentaV('▸')} ${rotulo(nombreFila)} ${c.cian('❱❱')} ${valor}`;
  const prefijo = PREFIXES.map((p) => negrita(c.magentaV(p))).join(c.gris(' '));
  const cmds = sesion.comandos
    ? `${negrita(c.blanco(sesion.comandos))} ${c.gris(`· ${sesion.alias} alias`)}`
    : c.gris('—');

  console.log('');
  estado.ok(`Conectado a: ${cuenta}`);
  const titulo = ` ${BOT_NAME.toUpperCase()} EN LÍNEA `;
  const relleno = Math.max(w - 5 - titulo.length, 3);
  console.log(c.azulV('╭┅┅┅ ') + etiquetas.bot(titulo) + c.azulV(` ${'┅'.repeat(relleno)}`));
  console.log(fila('CUENTA', negrita(c.blanco(cuenta))));
  if (numero) console.log(fila('NUMERO', c.blanco(`+${limpiar(numero, 15)}`)));
  console.log(fila('COMANDOS', cmds));
  console.log(fila('PREFIJO', prefijo));
  console.log(fila('INICIO', etiquetas.hora(` ${horaActual()} `)));
  console.log(`${barra}`);
  console.log(`${barra} ${c.magentaV('✿')} ${c.verdeV(`Listo. Escribe ${PREFIXES[0]}menu en WhatsApp.`)}`);
  console.log(c.azulV(`╰${'┅'.repeat(w)}`));
  console.log('');
}
