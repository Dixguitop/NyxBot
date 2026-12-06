import { getUsuario } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';

function formatearMonedas(cantidad) {
  return cantidad.toLocaleString('es-ES');
}

function obtenerRango(monedas) {
  if (monedas >= 1000000) return { nombre: 'Magnate', icono: '👑' };
  if (monedas >= 500000) return { nombre: 'Millonario', icono: '💎' };
  if (monedas >= 100000) return { nombre: 'Inversionista', icono: '📈' };
  if (monedas >= 50000) return { nombre: 'Acomodado', icono: '💼' };
  if (monedas >= 10000) return { nombre: 'Ahorrador', icono: '🪙' };
  if (monedas >= 1000) return { nombre: 'Trabajador', icono: '🧰' };
  return { nombre: 'Novato', icono: '🌱' };
}

export default {
  name: 'balance',
  aliases: ['bal', 'money', 'monedas'],
  description: '『 💰 』Muestra tu saldo de monedas',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const targetId = await resolverId(sock, mencionado || citado || sender);
    const esPropio = targetId === sender;

    const usuario = getUsuario(targetId);
    const numero = targetId.split('@')[0];
    const rango = obtenerRango(usuario.monedas);

    const texto =
`┏━━━ 💳 𝗧𝗔𝗥𝗝𝗘𝗧𝗔 𝗡𝗬𝗫 ━━━┓
┃
┃  👤 Titular : @${numero}
┃  ${rango.icono} Rango   : ${rango.nombre}
┃
┃  ▬▬▬▬▬▬▬▬▬▬▬▬▬▬
┃
┃  💵 Saldo disponible
┃  ✦ *${formatearMonedas(usuario.monedas)}* monedas
┃
┗━━━━━━━━━━━━━━━━━━━━┛
${esPropio ? '   🔒 Cuenta verificada ✅' : '   👁️ Consultando cuenta ajena'}`;

    await sock.sendMessage(from, { text: texto, mentions: [targetId] }, { quoted: msg });
  },
};