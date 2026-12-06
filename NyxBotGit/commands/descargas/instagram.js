import { comandoDescarga } from '../../lib/descargas.js';

export default comandoDescarga({
  name: 'instagram',
  aliases: ['ig','insta'],
  emoji: '📸',
  red: 'Instagram',
  dominio: /instagram\.com|instagr\.am/i,
  ejemplo: 'https://www.instagram.com/reel/xxxx',
  opciones: {},
});
