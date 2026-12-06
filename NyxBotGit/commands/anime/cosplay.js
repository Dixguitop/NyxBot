import { enviarImagenDeCategoria } from '../../utils/apiClient.js';
import { FUENTES_COSPLAY } from '../../database/animeApis.js';

export default {
  name: 'cosplay',
  aliases: [],
  description: 'Muestra un arte de personaje anime al azar (SFW)',
  category: 'Anime',
  execute: async (sock, msg, args, from) => {
    return enviarImagenDeCategoria(
      sock,
      msg,
      from,
      FUENTES_COSPLAY,
      'Cosplay / Waifu'
    );
  },
};
