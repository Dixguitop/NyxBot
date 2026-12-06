import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'ecchi',
  aliases: [],
  description: '😳 Envía una imagen ecchi de anime (sugerente, sin ser explícita total).',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.ecchi, 'ecchi');
  },
};