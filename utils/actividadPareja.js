import { obtenerPareja } from './matrimonios.js';
import { resolverId } from './resolverId.js';

export function obtenerMencionado(msg) {
  const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
  const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
  return mentioned?.[0] || quoted || null;
}

export async function validarPareja(sock, msg, sender, nombreActividad, emoji) {
  const objetivoRaw = obtenerMencionado(msg);
  if (!objetivoRaw) return { esPareja: false, target: null, error: null };

  const target = await resolverId(sock, objetivoRaw);

  if (target === sender) {
    return {
      esPareja: false,
      target: null,
      error:
`╭─❖ 😅 *ERROR* ❖─╮
│
│  No puedes ${nombreActividad} contigo
│  mismo... ¡busca pareja! 💍
│
╰──────────────────────╯`,
    };
  }

  if (obtenerPareja(sender) !== target) {
    return {
      esPareja: false,
      target: null,
      error:
`╭━━━━━━━━━━━━━━━━━━━━━━╮
┃   💔 ${'𝗡𝗢 𝗘𝗦𝗧𝗔́𝗡 𝗖𝗔𝗦𝗔𝗗𝗢𝗦'} 💔
╰━━━━━━━━━━━━━━━━━━━━━━╯

${emoji} Para ${nombreActividad} en pareja
   primero deben estar 💍
   *casados* entre ustedes.

✦ Usa *.casarse @usuario* para
   formalizar la relación primero.
━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    };
  }

  return { esPareja: true, target, error: null };
}