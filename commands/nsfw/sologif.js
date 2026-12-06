import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'sologif',
  aliases: [],
  description: '✨ Envía un GIF NSFW de anime de contenido en solitario.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.sologif, 'sologif');
  },
};