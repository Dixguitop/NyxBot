import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'selfies',
  aliases: [],
  description: '🎴 Responde con H',
  category: 'Diversión',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.selfies, 'selfies');
  },
};