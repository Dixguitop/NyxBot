import { ejecutarMega } from '../../utils/megaLogic.js';

export default {
  name: 'mega',
  category: 'Descargas',
  description: 'Descarga un archivo desde un link de Mega. Ej: .mega https://mega.nz/file/xxxx',
  execute: ejecutarMega,
};