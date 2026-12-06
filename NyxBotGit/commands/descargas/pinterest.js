import { comandoDescarga } from '../../lib/descargas.js';

export default comandoDescarga({
  name: 'pinterest',
  aliases: ['pin','pindl'],
  emoji: '📌',
  red: 'Pinterest',
  dominio: /pinterest\.|pin\.it/i,
  ejemplo: 'https://pin.it/xxxx',
  opciones: { respaldo: 'og' },
});
