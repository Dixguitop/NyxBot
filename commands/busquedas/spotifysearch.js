import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'spotifysearch',
  aliases: ['spsearch', 'buscaspotify'],
  description: '🎧 Busca canciones en Spotify. Ej: .spotifysearch bad bunny',
  emoji: '🎧',
  titulo: 'SPOTIFY SEARCH',
  path: '/api/search/spotify',
  param: 'query',
  ejemplo: 'bad bunny',
  pie: 'Descarga con *.spotify* <enlace>',
});
