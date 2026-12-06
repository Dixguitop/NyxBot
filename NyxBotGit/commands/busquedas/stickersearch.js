import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'stickersearch',
  aliases: ['stsearch', 'buscasticker'],
  description: '🏷️ Busca stickers de WhatsApp. Ej: .stickersearch gato',
  emoji: '🏷️',
  titulo: 'STICKER SEARCH',
  path: '/api/search/sticker',
  param: 'text',
  modo: 'stickers',
  ejemplo: 'gato',
});
