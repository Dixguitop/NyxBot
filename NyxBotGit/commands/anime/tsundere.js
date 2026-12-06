import { aSansNegrita, aSansCursiva } from '../../utils/fancyText.js';
import { downloadMedia } from '../../utils/animeAction.js';
import { gifBufferToMp4 } from '../../utils/gifToMp4.js';
import { fetchSeguro, describirError } from '../../utils/http.js';

const USER_AGENT = 'MiBotWhatsApp/1.0 (https://github.com/tuusuario)';

async function obtenerGestoTsundere(tag) {
  const res = await fetchSeguro(`https://nekos.best/api/v2/${tag}`, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`nekos.best respondió ${res.status}`);
  const data = await res.json();
  const resultado = data?.results?.[0];
  if (!resultado?.url) throw new Error('Sin gif disponible');
  return resultado;
}

const GESTOS = ['smug', 'pout', 'blush', 'baka', 'angry', 'bleh', 'facepalm'];

const NIVELES = [
  {
    min: 0, max: 9,
    frases: [
      p => `😐 Ni un poquito tsundere. ${p}% directo al grano, sin dramas ni "baka"s.`,
      p => `🧊 Frío total. ${p}% de tsundere es casi inexistente por aquí.`,
      p => `📉 Nivel tsundere bajísimo: ${p}%. Dice las cosas como son, sin vueltas.`,
    ],
  },
  {
    min: 10, max: 19,
    frases: [
      p => `🙄 ${p}% tsundere. Casi ni se nota, pero hay un "hmph" escondido.`,
      p => `😶 Apenas un toque tsundere (${p}%), suficiente para un sonrojo ocasional.`,
      p => `🍃 ${p}% de actitud esquiva, nada serio todavía.`,
    ],
  },
  {
    min: 20, max: 29,
    frases: [
      p => `😳 ${p}% tsundere. Ya se le escapa un "no es que me importe" de vez en cuando.`,
      p => `🙃 ${p}%, y se le nota algún "baka" cuando se pone nerviosa.`,
      p => `🌸 ${p}% de dulzura mal disfrazada de indiferencia.`,
    ],
  },
  {
    min: 30, max: 39,
    frases: [
      p => `😤 ${p}% tsundere confirmado. Los brazos cruzados ya son su pose oficial.`,
      p => `🔥 ${p}%, mira para otro lado pero sigue ahí parada.`,
      p => `💢 ${p}% de negación activa, aunque el sonrojo la delata.`,
    ],
  },
  {
    min: 40, max: 49,
    frases: [
      p => `😾 ${p}%. "N-no es que quiera hablar contigo ni nada..." nivel medio.`,
      p => `🎭 ${p}% tsundere, alternando entre indiferencia y ternura sin previo aviso.`,
      p => `🍬 ${p}%, ya prepara bentos "porque sobró comida, no por nada más".`,
    ],
  },
  {
    min: 50, max: 59,
    frases: [
      p => `⚡ 50/50: ${p}% tsundere puro, equilibrio perfecto entre "baka" y sonrojo.`,
      p => `🎢 ${p}%, sube y baja entre ternura y desprecio fingido en segundos.`,
      p => `🍡 ${p}% de clásico "esto lo hice porque sí, no por ti".`,
    ],
  },
  {
    min: 60, max: 69,
    frases: [
      p => `💥 ${p}% tsundere. Ya combina golpes flojos con miradas de reojo.`,
      p => `😡 ${p}%, el "cállate baka" sale más rápido que un "gracias".`,
      p => `🌡️ ${p}% de temperatura emocional: hirviendo por dentro, helada por fuera.`,
    ],
  },
  {
    min: 70, max: 79,
    frases: [
      p => `🔥 ${p}% tsundere. Discute contigo y aun así te espera en la puerta.`,
      p => `💢 ${p}%, el sonrojo ya no se disimula ni con los brazos cruzados.`,
      p => `🥵 ${p}% de puro drama adorable, nivel manga shoujo.`,
    ],
  },
  {
    min: 80, max: 89,
    frases: [
      p => `😳 ${p}% tsundere. "No es que me guste tu compañía, idiota" con la cara roja.`,
      p => `🎬 ${p}%, escena de anime completa: golpe, sonrojo y media vuelta.`,
      p => `💘 ${p}% de amor mal disimulado detrás de puros insultos cariñosos.`,
    ],
  },
  {
    min: 90, max: 99,
    frases: [
      p => `🚨 ${p}% tsundere crítico. Cada frase termina en "baka" aunque sea un cumplido.`,
      p => `👀 ${p}%, nivel jefe final: contradice todo lo que siente en tiempo récord.`,
      p => `🌪️ ${p}% de caos emocional, puro manual de tsundere.`,
    ],
  },
  {
    min: 100, max: 100,
    frases: [
      p => `👑 100% TSUNDERE LEGENDARIO. Ni el propio anime escribiría algo tan contradictorio.`,
    ],
  },
];

function obtenerMensaje(porcentaje) {
  const nivel = NIVELES.find(n => porcentaje >= n.min && porcentaje <= n.max);
  const variantes = nivel.frases;
  const frase = variantes[porcentaje % variantes.length];
  return frase(porcentaje);
}

function barraTsundere(porcentaje) {
  const totalBloques = 10;
  const llenos = Math.round((porcentaje / 100) * totalBloques);
  const vacios = totalBloques - llenos;
  return '💢'.repeat(llenos) + '🤍'.repeat(vacios);
}

export default {
  name: 'tsundere',
  aliases: ['tsun'],
  category: 'Diversión',
  description: 'Calcula el % tsundere de alguien y muestra un gesto tsundere al azar',
  execute: async (sock, msg, args, from) => {
    const remoteJid = from || msg.key.remoteJid;
    const sender = msg.key.participant || remoteJid;
    const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const target = mentioned?.[0] || quoted || sender;
    const targetName = '@' + target.split('@')[0];

    const porcentaje = Math.floor(Math.random() * 101);
    const mensaje = obtenerMensaje(porcentaje);
    const barra = barraTsundere(porcentaje);

    const caption =
`❀°• ${aSansNegrita('TSUN-O-METRO')} •°❀
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

👤 ${aSansNegrita('Analizada/o')}:
➜ ${targetName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
💢 ${aSansNegrita('Nivel Tsundere')}: ${porcentaje}%
${barra}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

💬 ${aSansCursiva(mensaje)}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
🎲 Escribe *.tsun* de nuevo
para otro resultado al azar
❀｡•*✿ *° 　 °* ✿*•｡❀`;

    try {
      const gesto = GESTOS[Math.floor(Math.random() * GESTOS.length)];
      const { url, anime_name } = await obtenerGestoTsundere(gesto);

      const gifBuffer = await downloadMedia(url);
      const mp4Buffer = await gifBufferToMp4(gifBuffer);

      const captionFinal = caption + (anime_name ? `\n\n_Anime: ${anime_name}_` : '');

      await sock.sendMessage(
        remoteJid,
        { video: mp4Buffer, gifPlayback: true, caption: captionFinal, mentions: [target] },
        { quoted: msg }
      );
    } catch (err) {
      console.error('Error en .tsundere:', describirError(err));
      await sock.sendMessage(
        remoteJid,
        { text: caption, mentions: [target] },
        { quoted: msg }
      );
    }
  },
};

