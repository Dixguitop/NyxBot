import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'boobs',
  aliases: ['tits', 'tetas'],
  description: '🍒 Envía una imagen NSFW centrada en pechos.',
  category: 'Nsfw',
  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.boobs, 'boobs');
  },
};
