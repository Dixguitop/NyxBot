import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'threesomefff',
  aliases: [],
  description: '👩‍❤️‍👩 Envía un GIF NSFW de un trío FFF de anime.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.threesomefff, 'threesomefff');
  },
};