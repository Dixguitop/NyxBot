import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'threesomefmm',
  aliases: [],
  description: '👥 Envía un GIF NSFW de un trío FFM de anime.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.threesomefmm, 'threesomefmm');
  },
};