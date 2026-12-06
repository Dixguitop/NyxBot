import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'yuri',
  aliases: [],
  description: '💕 Envía contenido NSFW yuri (entre chicas). Distinto de .yurigif',
  category: 'Nsfw',
  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.yuri, 'yuri');
  },
};
