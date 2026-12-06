import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'aptoidesearch',
  aliases: ['apksearch', 'buscaapk'],
  description: '📲 Busca apps en Aptoide. Ej: .aptoidesearch whatsapp',
  emoji: '📲',
  titulo: 'APTOIDE SEARCH',
  path: '/api/aptoide/search',
  param: 'query',
  ejemplo: 'whatsapp',
  pie: 'Descarga con *.aptoide* <nombre>',
});
