import { c, negrita, etiquetas, limpiar, letrasNegrita, horaActual } from './ansi.js';

const COMPACTO = process.env.CONSOLA_COMPACTA === '1';

const barra = c.magentaV('❚');
const flecha = c.magentaV('▸');
const union = c.cian('❱❱');
const rotulo = (t, color) => color(letrasNegrita(t.padEnd(9)));
const fila = (nombre, valor, color = c.cian) => `${barra} ${flecha} ${rotulo(nombre, color)} ${union} ${valor}`;

const tapa = (final) =>
  c.azulV(`${final ? '╰' : '╭'}┅┅ ✦ ┅┅┅┅┅┅ ❖ ┅┅┅┅┅┅ ✦ ┅┅`);
const separador = `${barra} ${c.magentaV('°o.OO.o°°o.OO.o°°o.OO.o°')}`;

export function logComando({ bot, usuario, esGrupo, comando, categoria }) {
  const nombreBot = limpiar(bot) || 'NyxBot';
  const quien = limpiar(usuario) || 'Sin nombre';
  const cmd = limpiar(comando, 60);
  const lugar = etiquetas.lugar(esGrupo ? ' Grupo ' : ' Privado ');

  if (COMPACTO) {
    console.log(
      `${c.gris(horaActual())} ${barra} ${c.blanco(quien)} ${c.gris('/')} ${lugar} ${union} ${negrita(c.magentaV(cmd))}`
    );
    return;
  }

  const lineas = [
    tapa(false),
    fila('BOT', etiquetas.bot(` ${nombreBot} `)),
    fila('HORA', etiquetas.hora(` ${horaActual()} `)),
    separador,
    fila('USUARIO', `${c.blanco(quien)} ${c.gris('/')} ${lugar}`, c.verde),
    fila('COMANDO', negrita(c.magentaV(cmd)), c.verde),
  ];
  if (categoria) lineas.push(fila('CATEGORIA', c.gris(limpiar(categoria, 20)), c.verde));
  lineas.push(tapa(true));

  console.log(lineas.join('\n'));
}
