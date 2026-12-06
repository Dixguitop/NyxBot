import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'fuckgif',
  aliases: [],
  description: '🔥 Envía un GIF NSFW de anime de sexo explícito.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.fuckgif, 'fuckgif');
  },
};