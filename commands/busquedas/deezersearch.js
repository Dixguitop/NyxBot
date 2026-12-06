import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'deezersearch',
  aliases: ['dzsearch', 'buscadeezer'],
  description: '🎶 Busca canciones en Deezer. Ej: .deezersearch queen',
  emoji: '🎶',
  titulo: 'DEEZER SEARCH',
  path: '/api/search/deezer',
  param: 'query',
  limit: 0,
  ejemplo: 'queen',
  pie: 'Descarga con *.deezer* <nombre o enlace>',
});
