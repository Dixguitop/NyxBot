import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'blowjobgif',
  aliases: [],
  description: 'Envía un GIF NSFW de anime de blowjob.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.blowjobgif, 'blowjobgif');
  },
};