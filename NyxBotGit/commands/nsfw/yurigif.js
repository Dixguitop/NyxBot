import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'yurigif',
  aliases: [],
  description: '💕 Envía un GIF NSFW de anime yuri (entre chicas).',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.yurigif, 'yurigif');
  },
};