import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'an1search',
  aliases: ['an1buscar', 'modsearch'],
  description: '🧩 Busca APKs modificados en AN1. Ej: .an1search minecraft',
  emoji: '🧩',
  titulo: 'AN1 SEARCH',
  path: '/api/an1/search',
  param: 'query',
  ejemplo: 'minecraft',
  pie: 'Descarga con *.an1* <nombre>',
});
