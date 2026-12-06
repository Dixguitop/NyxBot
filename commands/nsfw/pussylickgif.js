import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'pussylickgif',
  aliases: [],
  description: '👅 Envía un GIF NSFW de anime de cunnilingus.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.pussylickgif, 'pussylickgif');
  },
};