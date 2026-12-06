import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'waifu',
  aliases: [],
  description: '💖 Envía una imagen NSFW de una waifu de anime al azar.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.waifu, 'waifu');
  },
};