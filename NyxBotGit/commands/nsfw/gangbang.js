import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'gangbang',
  aliases: ['gb'],
  description: '🔥 Envía una imagen NSFW de gangbang.',
  category: 'Nsfw',
  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.gangbang, 'gangbang');
  },
};
