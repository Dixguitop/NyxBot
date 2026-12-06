import { isOwner } from '../../config/config.js';
import { getUsuario, guardarUsuario } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

export default {
    name: 'delcoins',
    aliases: ['quitarmonedas', 'removecoins'],
    category: 'Dueño',
    description: '『 👑 』Quita monedas a un miembro (solo owner).',

    execute: async (sock, msg, args, from, commands) => {
        if (!isOwner(msg)) {
            return sock.sendMessage(from, {
                text: `╭─❰ 🚫 ACCESO DENEGADO ❱──╮
│
│  Este comando pertenece
│  exclusivamente al 👑 *OWNER*
│  del bot.
│
╰──────────────⧫`
            }, { quoted: msg });
        }

        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
        const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
        let target = (mentioned && mentioned[0]) || quoted;

        target = await resolverId(sock, target);

        if (!target) {
            return sock.sendMessage(from, {
                text: `╭─❰ ⚠️ FALTAN DATOS ❱──╮
│
│  Debes etiquetar o responder
│  al mensaje de la persona.
│
│  ✦ Ejemplo:
│  ▸ *.delcoins @usuario 100*
│
╰──────────────⧫`
            }, { quoted: msg });
        }

        const cantidad = parseInt(args.find(a => !a.startsWith('@')));
        if (!cantidad || cantidad <= 0) {
            return sock.sendMessage(from, {
                text: `╭─❰ ⚠️ CANTIDAD INVÁLIDA ❱──╮
│
│  Ingresa un monto válido
│  de monedas 💸 a retirar.
│
│  ✦ Ejemplo:
│  ▸ *.delcoins @usuario 100*
│
╰──────────────⧫`
            }, { quoted: msg });
        }

        const usuario = getUsuario(target);
        usuario.monedas = Math.max(0, (usuario.monedas || 0) - cantidad);
        guardarUsuario(target, usuario);

        await sock.sendMessage(from, {
            text: `╭───❰ 💰 TESORO REAL 💰 ❱───╮
│
│  👑 *TRANSACCIÓN EXITOSA*
│
│  ➤ Usuario : @${target.split('@')[0]}
│  ➤ Retirado : 💸 *${cantidad}* monedas
│  ➤ Saldo actual : 💎 *${usuario.monedas}*
│
│  ✧ Autorizado por el Owner ✧
│
╰──────────────⧫`,
            mentions: [target]
        });
    }
};
