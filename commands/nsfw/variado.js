import { CATEGORIAS } from '../../database/animeApis.js';
import { enviarImagenDeCategoria } from '../../utils/apiClient.js';

export default {
  name: 'variado',
  aliases: ['randomnsfw', 'aleatorio', 'mixnsfw'],
  description: '🎲 Imagen NSFW aleatoria de varios tipos (hentai, milf, ass, etc.).',
  category: 'Nsfw',

  async execute(sock, msg, args, from) {
    await enviarImagenDeCategoria(sock, msg, from, CATEGORIAS.variado, 'variado');
  },
};
