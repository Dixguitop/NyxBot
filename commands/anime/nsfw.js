import { enviarImagenDeCategoria } from '../../utils/apiClient.js';
import { CATEGORIAS } from '../../database/animeApis.js';

export default {
  name: 'nsfw',
  aliases: ['lewd'],
  description: 'Imagen NSFW aleatoria. Opcional: .nsfw <tag> (milf, maid, ass, hentai...)',
  category: 'Nsfw',
  execute: async (sock, msg, args, from) => {
    const tag = (args[0] || '').toLowerCase();

    const fuentes = (tag && CATEGORIAS[tag]) ? CATEGORIAS[tag] : CATEGORIAS.hentai;
    const nombre = tag && CATEGORIAS[tag] ? tag : 'NSFW';

    return enviarImagenDeCategoria(sock, msg, from, fuentes, nombre);
  },
};
