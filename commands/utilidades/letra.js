import { enviarLargo } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'letra',
  aliases: ['lyrics', 'letras'],
  category: 'Utilidades',
  description: '🎤 Busca la letra de una canción. Ej: .letra Shakira - Acróstico',
  async execute(sock, msg, args, from) {
    const entrada = args.join(' ').trim();
    const [artista, ...resto] = entrada.split(/\s+[-–—]\s+/);
    const cancion = resto.join(' - ').trim();
    if (!artista || !cancion) {
      return sock.sendMessage(from, { text: `╭─❖ 🎤 *LETRA* ❖─╮\n│\n│  ❗ Usa el formato:\n│  *.letra* artista - canción\n│\n│  ✎ *.letra* Coldplay - Yellow\n│\n╰──────────────────╯` });
    }
    await sock.sendMessage(from, { react: { text: '🎤', key: msg.key } });
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 20_000);
      const res = await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(artista.trim())}/${encodeURIComponent(cancion)}`, { signal: ctl.signal })
        .finally(() => clearTimeout(timer));
      if (res.status === 404) throw new Error('No encontrada');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      const letra = (j.lyrics || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
      if (!letra) throw new Error('No encontrada');
      await enviarLargo(sock, from, `🎤 *${cancion}* — ${artista.trim()}\n\n${letra}`);
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('[.letra]', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', `No encontré esa letra. Revisa que el artista y la canción estén bien escritos (formato: artista - canción).`) });
    }
  },
};
