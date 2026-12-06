import { ejecutarMediafire } from '../../utils/mediafireLogic.js';

export default {
  name: 'mediafire',
  category: 'Descargas',
  description: 'Descarga un archivo desde un link de MediaFire. Ej: .mediafire https://www.mediafire.com/file/xxxx',
  execute: ejecutarMediafire,
};