import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'oral',
  aliases: [],
  description: '👄 Envía una imagen NSFW de anime de contenido oral.',
  category: 'Diversión',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.oral, 'oral');
  },
};