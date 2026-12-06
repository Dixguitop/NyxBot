import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'nekogif',
  aliases: [],
  description: '🐱 Envía un GIF NSFW de una neko (chica gato) de anime.',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.nekogif, 'nekogif');
  },
};