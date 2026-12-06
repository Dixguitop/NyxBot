import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'ero',
  aliases: [],
  description: '🔥 Envía una imagen erótica de anime (contenido adulto general).',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.ero, 'ero');
  },
};