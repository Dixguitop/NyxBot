import { comandoBusqueda } from '../../utils/busquedaLux.js';

export default comandoBusqueda({
  name: 'google',
  aliases: ['g', 'buscar'],
  description: '🌐 Busca en Google. Ej: .google qué es Node.js',
  emoji: '🌐',
  titulo: 'GOOGLE',
  path: '/api/search/google',
  param: 'q',
  ejemplo: 'qué es Node.js',
});
