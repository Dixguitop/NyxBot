import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'pinsearch',
  aliases: ['pinbuscar', 'pinterestsearch'],
  description: '📌 Busca imágenes en Pinterest. Ej: .pinsearch gatos',
  emoji: '📌',
  titulo: 'PINTEREST SEARCH',
  path: '/api/search/pinterest',
  param: 'query',
  modo: 'imagenes',
  ejemplo: 'gatos',
});
