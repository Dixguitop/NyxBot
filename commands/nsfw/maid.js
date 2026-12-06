import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'maid',
  aliases: [],
  description: '🧹 Envía una imagen NSFW de anime de una maid.🎴 Responde con H',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.maid, 'maid');
  },
};