import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'ytsearch',
  aliases: ['yts', 'buscayt', 'ytbuscar'],
  description: '▶️ Busca videos en YouTube. Ej: .ytsearch lofi',
  emoji: '▶️',
  titulo: 'YOUTUBE SEARCH',
  path: '/api/search/youtube',
  param: 'query',
  ejemplo: 'lofi hip hop',
  pie: 'Descarga con *.youtube* <enlace>',
});
