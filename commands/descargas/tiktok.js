import { ejecutarTiktok } from '../../utils/tiktokLogic.js';

export default {
  name: 'tiktok',
  category: 'Descargas',
  description: 'Descarga un video de TikTok sin marca de agua. Ej: .tiktok https://vm.tiktok.com/xxxx',
  execute: ejecutarTiktok,
};