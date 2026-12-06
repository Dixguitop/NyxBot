import { completar, proveedoresActivos } from '../../lib/ia/proveedores.js';
import { textoDeMensaje, mensajeObjetivo } from '../../lib/ia/util.js';

const IDIOMAS = {
  es: 'español', en: 'inglés', fr: 'francés', pt: 'portugués', de: 'alemán', it: 'italiano', ja: 'japonés',
  ko: 'coreano', zh: 'chino', ru: 'ruso', ar: 'árabe', hi: 'hindi', tr: 'turco', nl: 'neerlandés', pl: 'polaco',
  la: 'latín', ca: 'catalán', id: 'indonesio', vi: 'vietnamita', th: 'tailandés', sv: 'sueco', el: 'griego',
};
const NOMBRES = Object.fromEntries(Object.entries(IDIOMAS).map(([k, v]) => [v, k]));
Object.assign(NOMBRES, { ingles: 'en', espanol: 'es', frances: 'fr', portugues: 'pt', aleman: 'de', japones: 'ja', ingl: 'en' });

const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

async function traducirGoogle(texto, tl) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${tl}&dt=t&q=${encodeURIComponent(texto)}`;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15_000);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    const salida = (j[0] || []).map((p) => p[0]).join('');
    if (!salida) throw new Error('Respuesta vacía');
    return { texto: salida, origen: j[2] || '?' };
  } finally {
    clearTimeout(timer);
  }
}

async function traducirIA(texto, idioma) {
  const { texto: t } = await completar(
    [
      { role: 'system', content: `Traduce el texto del usuario al ${idioma}. Responde SOLO con la traducción, sin explicaciones.` },
      { role: 'user', content: texto },
    ],
    { temperature: 0.2, maxTokens: 1500 }
  );
  return { texto: t, origen: '?' };
}

export default {
  name: 'traducir',
  aliases: ['tr', 'translate', 'traduce'],
  category: 'Utilidades',
  description: '🌐 Traduce un texto. Ej: .traducir en hola amigo | .traducir fr (respondiendo a un mensaje)',
  async execute(sock, msg, args, from) {
    let tl = 'es';
    const resto = [...args];
    const primero = (resto[0] || '').toLowerCase();
    if (IDIOMAS[primero]) { tl = primero; resto.shift(); }
    else if (NOMBRES[primero]) { tl = NOMBRES[primero]; resto.shift(); }

    let texto = resto.join(' ').trim();
    if (!texto) texto = textoDeMensaje(mensajeObjetivo(msg).citado).trim();
    if (!texto) {
      return sock.sendMessage(from, {
        text: caja('🌐 *TRADUCTOR*', '❗ Escribe un texto o responde', 'a un mensaje.', '', '✎ *.traducir en* hola amigo', '✎ *.traducir fr* (respondiendo)', '', `Idiomas: ${Object.keys(IDIOMAS).join(', ')}`),
      });
    }
    texto = texto.slice(0, 2000);
    try {
      let r;
      try {
        r = await traducirGoogle(texto, tl);
      } catch (e) {
        if (!proveedoresActivos().length) throw e;
        r = await traducirIA(texto, IDIOMAS[tl]);
      }
      await sock.sendMessage(from, {
        text: caja('🌐 *TRADUCCIÓN*', `➜ ${IDIOMAS[tl]} (detectado: ${r.origen})`, '', r.texto).replace(/\n│  \n│╰/, '\n╰'),
      });
    } catch (e) {
      console.error('[.traducir]', e.message);
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', 'No pude traducir ahora.', 'Intenta de nuevo luego.') });
    }
  },
};
