import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'milf',
  aliases: [],
  description: '💃 Envía una imagen NSFW de anime de una mujer madura atractiva.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.milf, 'milf');
  },
};