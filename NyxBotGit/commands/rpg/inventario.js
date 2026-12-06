import { getUsuario, tiempoRestanteEfecto, formatearTiempoRestante } from '../../database/rpgDatabase.js';
import { buscarItem, RAREZAS, estrellasDe } from '../../database/items.js';

const ORDEN_RAREZAS = ['divina', 'mitica', 'legendaria', 'epica', 'rara', 'comun'];

const ETIQUETAS_EFECTO = {
  monedas_x2: '💰 Duplica monedas ganadas',
  xp_x2: '⭐ Duplica xp ganada',
  suerte_x2: '🍀 Duplica tu suerte',
};

function formatearAtributos(item) {
  if (!item) return '';
  if (item.invencible) return '👑 Poder absoluto: ganas siempre en .pelear y .duelo';
  if (item.efecto) {
    const minutos = Math.round((item.duracionMs || 0) / 60000);
    return `⚡ ${ETIQUETAS_EFECTO[item.efecto] || 'Efecto especial'} (${minutos} min) — .usepot ${item.id}`;
  }
  if (item.atributos) {
    const partes = [];
    if (item.atributos.fuerza) partes.push(`💪+${item.atributos.fuerza}%`);
    if (item.atributos.defensa) partes.push(`🛡️+${item.atributos.defensa}%`);
    if (item.atributos.velocidad) partes.push(`💨+${item.atributos.velocidad}%`);
    if (item.atributos.vida) partes.push(`❤️+${item.atributos.vida}%`);
    return partes.join('  ');
  }
  if (item.bonus) return `🔸 Bonus: +${item.bonus}`;
  return '';
}

function seccionEfectosActivos(usuario) {
  const filas = [];
  for (const [tipo, etiqueta] of Object.entries(ETIQUETAS_EFECTO)) {
    const restante = tiempoRestanteEfecto(usuario, tipo);
    if (restante > 0) filas.push(`${etiqueta} — ⏳ ${formatearTiempoRestante(restante)}`);
  }
  if (filas.length === 0) return '';
  return (
    `╭─━━━〔 🧪 𝐄𝐅𝐄𝐂𝐓𝐎𝐒 𝐀𝐂𝐓𝐈𝐕𝐎𝐒 🧪 〕━━━─╮\n` +
    `${filas.map((f) => `   ${f}`).join('\n')}\n` +
    `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n\n`
  );
}

export default {
  name: 'inventario',
  aliases: ['inv', 'mochila', 'bag'],
  description: 'Muestra tu inventario de items',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const usuario = getUsuario(sender);
    const entradas = Object.entries(usuario.inventario).filter(([, cantidad]) => cantidad > 0);

    if (entradas.length === 0) {
      return sock.sendMessage(
        from,
        {
          text:
`${seccionEfectosActivos(usuario)}┌──────────────────┐
   🎒 𝐈𝐍𝐕𝐄𝐍𝐓𝐀𝐑𝐈𝐎
└──────────────────┘

✧ Tu mochila está vacía.
🔹 Visita la .tienda para
comprar tu primer item.`
        },
        { quoted: msg }
      );
    }

    const porRareza = {};
    for (const [itemId, cantidad] of entradas) {
      const item = buscarItem(itemId);
      const rareza = item?.rareza || 'comun';
      if (!porRareza[rareza]) porRareza[rareza] = [];
      porRareza[rareza].push({ item, itemId, cantidad });
    }

    const bloques = [];
    for (const rareza of ORDEN_RAREZAS) {
      const grupo = porRareza[rareza];
      if (!grupo || grupo.length === 0) continue;
      const meta = RAREZAS[rareza];

      const lineas = grupo.map(({ item, itemId, cantidad }) => {
        const nombre = item ? item.nombre : itemId;
        const stats = formatearAtributos(item);
        return `${nombre}  x${cantidad}` + (stats ? `\n   ${stats}` : '');
      });

      bloques.push(
        `${meta.emoji} *${meta.nombre}* ${estrellasDe(rareza)}\n` +
        `${lineas.join('\n')}`
      );
    }

    const texto =
`${seccionEfectosActivos(usuario)}╭─━━━〔 🎒 𝐓𝐔 𝐈𝐍𝐕𝐄𝐍𝐓𝐀𝐑𝐈𝐎 🎒 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

${bloques.join('\n\n')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
💡 Los items se usan automáticamente
en .pelear y .duelo
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    await sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};