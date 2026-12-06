import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'tiktoksearch',
  aliases: ['ttsearch', 'buscatiktok'],
  description: '🎵 Busca videos en TikTok. Ej: .tiktoksearch bailes',
  emoji: '🎵',
  titulo: 'TIKTOK SEARCH',
  path: '/api/search/tiktok',
  param: 'query',
  ejemplo: 'bailes',
  pie: 'Descarga con *.tiktok* <enlace>',
});
