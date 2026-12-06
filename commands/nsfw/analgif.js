import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'analgif',
  aliases: [],
  description: '🍑 Envía un GIF NSFW de anime de contenido anal.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.analgif, 'analgif');
  },
};