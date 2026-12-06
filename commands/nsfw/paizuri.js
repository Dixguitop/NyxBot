import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'paizuri',
  aliases: [],
  description: '🍈 Envía una imagen NSFW de anime de paizuri (sexo con pechos).',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.paizuri, 'paizuri');
  },
};