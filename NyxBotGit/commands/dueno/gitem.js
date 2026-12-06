import { agregarItem } from '../../database/rpgDatabase.js';
import { buscarItem, RAREZAS } from '../../database/items.js';
import { isOwner } from '../../config/config.js';
import { resolverId } from '../../utils/resolverId.js';

function menuAyuda() {
  return (
`╔═══════════════════════════════╗
║   🎁✨ ${'𝑹𝑬𝑮𝑨𝑳𝑨𝑹 𝑰𝑻𝑬𝑴'} ✨🎁   ║
╚═══════════════════════════════╝

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
📜 *¿Cómo usarlo?*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

➤ *.gitem @usuario <id_item> [cantidad]*

✧ Ejemplos:
   ▸ .gitem @pedro excalibur
   ▸ .gitem @pedro pico_diamante 3

🔹 El *id_item* es el mismo que
   aparece en 🛒 *.items* / *.tienda*
   (ej: espada, ak47, mjolnir).

🔹 Si no pones cantidad, se regala
   1️⃣ unidad por defecto.

🔹 Podés citar/responder el mensaje
   de la persona en vez de mencionarla.

╚═══════════════════════════════╝`
  );
}

export default {
  name: 'gitem',
  aliases: ['giveitem', 'daritem', 'regalaritem'],
  description: '👑 [OWNER] 🎁 Regala cualquier item del catálogo a un miembro',
  category: 'Dueño',

  async execute(sock, msg, args, from) {
    if (!isOwner(msg)) {
      return sock.sendMessage(from, {
        text:
`╭─❍ ⛔ *ACCESO DENEGADO* ⛔ ❍─╮
│
│ 🚫 Este comando es exclusivo
│ del *Owner* del bot.
│
╰────────────────────╯`,
      });
    }

    const sender = msg.key.participant || msg.key.remoteJid;

    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    const mentioned = contextInfo?.mentionedJid?.[0];
    const quotedParticipant = contextInfo?.participant;
    const targetCrudo = mentioned || quotedParticipant || sender;

    const target = await resolverId(sock, targetCrudo);

    const argsFiltrados = args.filter((a) => !a.startsWith('@'));

    const itemIdRaw = argsFiltrados.find((a) => isNaN(a) && a.trim() !== '');
    const cantidadRaw = argsFiltrados.find((a) => !isNaN(a) && a.trim() !== '');
    const cantidad = cantidadRaw ? parseInt(cantidadRaw, 10) : 1;

    if (!itemIdRaw) {
      return sock.sendMessage(from, { text: menuAyuda() });
    }

    if (!cantidad || cantidad <= 0) {
      return sock.sendMessage(from, {
        text:
`╭─❍ ⚠️ *CANTIDAD INVÁLIDA* ⚠️ ❍─╮
│
│ La cantidad debe ser un
│ número mayor a 0.
│
╰────────────────────╯`,
      });
    }

    const item = buscarItem(itemIdRaw);
    if (!item) {
      return sock.sendMessage(from, {
        text:
`╭─❍ ❓ *ITEM NO ENCONTRADO* ❓ ❍─╮
│
│ 🔍 No existe ningún item con
│ el id *"${itemIdRaw}"*.
│
│ 💡 Revisá el id exacto con
│ 🛒 *.items* o *.tienda*.
│
╰────────────────────╯`,
      });
    }

    agregarItem(target, item.id, cantidad);

    const rareza = RAREZAS[item.rareza] || { nombre: item.rareza, emoji: '❔' };
    const targetName = '@' + target.split('@')[0];

    const texto = `
╔═══════════════════════════════╗
║   🎁✨ ${'𝑰𝑻𝑬𝑴 𝑬𝑵𝑻𝑹𝑬𝑮𝑨𝑫𝑶'} ✨🎁   ║
╚═══════════════════════════════╝

👑 Autorizado por: *Owner*
🎯 Beneficiario: ${targetName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
${item.nombre}
${rareza.emoji} *${rareza.nombre}*
✨ Cantidad: *+${cantidad.toLocaleString()}x*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

📦 Revisalo con *.inventario*

✧･｡ﾟ✧･｡ﾟ 💫 ${'¡𝑫𝑰𝑺𝑭𝑹Ú𝑻𝑨𝑳𝑶!'} 💫 ✧･｡ﾟ✧･｡ﾟ
`.trim();

    return sock.sendMessage(from, {
      text: texto,
      mentions: [target],
    });
  },
};