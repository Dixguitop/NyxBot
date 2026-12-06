import { comandoDescarga } from '../../lib/descargas.js';

export default comandoDescarga({
  name: 'facebook',
  aliases: ['fb','face'],
  emoji: '📘',
  red: 'Facebook',
  dominio: /facebook\.com|fb\.watch|fb\.com/i,
  ejemplo: 'https://fb.watch/xxxx',
  opciones: {},
});
