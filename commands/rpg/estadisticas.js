import { marcoRpg } from '../../utils/diseno.js';
import {
  getUsuario,
  asignarEstadistica,
  STATS_VALIDAS,
  BONUS_POR_PUNTO,
} from '../../database/rpgDatabase.js';

const INFO_STAT = {
  fuerza:    { emoji: '💪', nombre: 'Fuerza',    afecta: '.pelear y .duelo (más daño de ataque)' },
  defensa:   { emoji: '🛡️', nombre: 'Defensa',   afecta: '.pelear y .duelo (recibes menos daño)' },
  velocidad: { emoji: '💨', nombre: 'Velocidad', afecta: '.pelear y .duelo (más probabilidad de esquivar)' },
  vida:      { emoji: '❤️', nombre: 'Vida',      afecta: '.pelear y .duelo (más vida máxima en combate)' },
  suerte:    { emoji: '🍀', nombre: 'Suerte',    afecta: '.minar .pescar .cazar .trabajar .crime .robar .rw (más probabilidad de resultados raros/difíciles)' },
};

function formatearPerfil(usuario, senderTag) {
  const e = usuario.estadisticas;
  const lineas = STATS_VALIDAS.map((stat) => {
    const info = INFO_STAT[stat];
    return `┃  ${info.emoji} *${info.nombre}*: ${e[stat] || 0}`;
  });

  return (
`╭─━━━〔 🍀⚔️ 𝑻𝑼𝑺 𝑬𝑺𝑻𝑨𝑫𝑰́𝑺𝑻𝑰𝑪𝑨𝑺 ⚔️🍀 〕━━━─╮
┃
┃  👤 ${senderTag}
┃  🔷 Nivel: *${usuario.nivel}*
┃  ✨ Puntos disponibles: *${usuario.puntosDisponibles || 0}*
┃
┃  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
${lineas.join('\n')}
┃  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
┃
╰──────────────────────────────╯

╭─❖ 📖 𝑪𝑶́𝑴𝑶 𝑼𝑺𝑨𝑹𝑳𝑶 ❖─╮
│
│  ➤ .estadisticas
│    ver tus puntos y stats
│  ➤ .estadisticas <stat> <cantidad>
│    ej: .estadisticas fuerza 5
│
│  📌 Ganas *${1} punto* cada vez
│    que subes de nivel.
│
╰──────────────────────────╯

⚔️ *Efectos por stat:*
${STATS_VALIDAS.map((s) => `${INFO_STAT[s].emoji} ${INFO_STAT[s].nombre} → ${INFO_STAT[s].afecta}`).join('\n')}

🔸 Cada punto invertido es *tuyo y solo tuyo*: no afecta a nadie más, y el efecto crece muy poco a poco.`
  );
}

export default {
  name: 'estadisticas',
  aliases: ['stats', 'stat', 'atributos', 'puntos'],
  description: 'Muestra o reparte tus puntos de estadística (fuerza, defensa, velocidad, vida, suerte). Uso: .estadisticas [stat] [cantidad]',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const senderTag = `@${sender.split('@')[0]}`;
    const usuario = getUsuario(sender);

    if (args.length === 0) {
      return sock.sendMessage(
        from,
        { text: formatearPerfil(usuario, senderTag), mentions: [sender] },
        { quoted: msg }
      );
    }

    const statPedida = (args[0] || '').toLowerCase();
    const cantidad = parseInt(args[1], 10);

    if (!STATS_VALIDAS.includes(statPedida)) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⚠️ 𝑺𝑻𝑨𝑻 𝑵𝑶 𝑽𝑨́𝑳𝑰𝑫𝑨 ❖─╮
│
│  🔹 Usa una de estas:
│  ${STATS_VALIDAS.map((s) => `${INFO_STAT[s].emoji} ${s}`).join('  ')}
│
│  ➤ Ejemplo: .estadisticas fuerza 5
│
╰──────────────────────────╯`
        },
        { quoted: msg }
      );
    }

    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⚠️', 'AVISO', 'Indica una cantidad válida de puntos.\n➤ Ejemplo: .estadisticas suerte 3') },
        { quoted: msg }
      );
    }

    const resultado = asignarEstadistica(sender, statPedida, cantidad);

    if (!resultado.ok) {
      if (resultado.motivo === 'sin_puntos') {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ 💸 𝑺𝑰𝑵 𝑷𝑼𝑵𝑻𝑶𝑺 𝑺𝑼𝑭𝑰𝑪𝑰𝑬𝑵𝑻𝑬𝑺 ❖─╮
│
│  ✨ Solo tienes *${resultado.disponibles}* punto(s)
│     disponible(s).
│
│  🔹 Sube de nivel con .trabajar,
│     .pelear, .minar, .pescar,
│     .cazar, .crime, etc.
│
╰──────────────────────────╯`,
          },
          { quoted: msg }
        );
      }
      return sock.sendMessage(from, { text: marcoRpg('⚠️', 'AVISO', 'No se pudo asignar la estadística.') }, { quoted: msg });
    }

    const info = INFO_STAT[statPedida];
    const usuarioActualizado = resultado.usuario;

    return sock.sendMessage(
      from,
      {
        text:
`╔═══════════════════════════╗
║  ${info.emoji} ${'𝑷𝑼𝑵𝑻𝑶𝑺 𝑨𝑺𝑰𝑮𝑵𝑨𝑫𝑶𝑺'} ${info.emoji}  ║
╚═══════════════════════════╝

✧ Invertiste *${cantidad}* punto(s) en
   *${info.nombre}*.

┏━━━━━━━━━━━━━━━━━━━━━┓
┃  ${info.emoji} ${info.nombre} ahora: ${usuarioActualizado.estadisticas[statPedida]}
┃  ✨ Puntos restantes: ${usuarioActualizado.puntosDisponibles}
┗━━━━━━━━━━━━━━━━━━━━━┛

📌 Afecta: ${info.afecta}`,
        mentions: [sender],
      },
      { quoted: msg }
    );
  },
};
