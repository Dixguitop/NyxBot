import { c, etiquetas } from './ansi.js';

const badge = (estilo, texto) => estilo(` ${texto.padEnd(7)} `);

export const estado = {
  info: (m) => console.log(badge(etiquetas.info, 'INFO'), c.blanco(m)),
  ok: (m) => console.log(badge(etiquetas.exito, 'SUCCESS'), c.verdeV(m)),
  aviso: (m) => console.log(badge(etiquetas.aviso, 'WARNING'), c.amarillo(m)),
  error: (m) => console.log(badge(etiquetas.error, 'ERROR'), c.rojoV(m)),
  nota: (m) => console.log(c.gris(`[ ✿ ] ${m}`)),
};
