import { enviarGif } from '../../utils/enviarGif.js';
import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'cumgif',
  aliases: [],
  description: '💦 Envía un GIF NSFW de anime relacionado con cum.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.cumgif, 'cumgif');
  },
};