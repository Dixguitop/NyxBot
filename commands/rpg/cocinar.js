import {
  getUsuario,
  agregarMonedas,
  agregarXp,
  ponerCooldown,
  obtenerCooldown,
  formatearTiempoRestante,
  factorEfecto,
} from '../../database/rpgDatabase.js';
import { bonusExitoPorSuerte } from '../../database/suerte.js';

const COOLDOWN_MS = 20 * 60 * 1000;
const MONEDAS_MIN = 90000;
const MONEDAS_MAX = 26000000;
const XP_BASE = 350000;
const PROB_PLATO_ESPECIAL = 0.12;

const PLATOS = [
  { nombre: '🍚 Arroz sencillo', rareza: '⚪', mult: 1 },
  { nombre: '🍲 Guiso casero', rareza: '⚪', mult: 1.1 },
  { nombre: '🍛 Curry picante', rareza: '🟢', mult: 1.4 },
  { nombre: '🍜 Ramen artesanal', rareza: '🟢', mult: 1.5 },
  { nombre: '🍱 Bento gourmet', rareza: '🔵', mult: 2 },
  { nombre: '🥘 Paella real', rareza: '🔵', mult: 2.2 },
  { nombre: '🍣 Omakase de autor', rareza: '🟣', mult: 3 },
  { nombre: '🥩 Wagyu a la brasa', rareza: '🟣', mult: 3.3 },
];

const PLATO_ESPECIAL = { nombre: '👑🍽️ Banquete del Chef Legendario', rareza: '🔴', mult: 6 };

function elegirPlato(suerteEfectiva) {
  const bonus = bonusExitoPorSuerte(suerteEfectiva || 0);
  if (Math.random() < PROB_PLATO_ESPECIAL + bonus) return PLATO_ESPECIAL;
  return PLATOS[Math.floor(Math.random() * PLATOS.length)];
}

function marcoDecorado(titulo) {
  return `╭┈┈┈┈┈✩°｡⋆౨ৎ⋆｡°✩┈┈┈┈┈╮\n${titulo}\n╰┈┈┈┈┈✩°｡⋆౨ৎ⋆｡°✩┈┈┈┈┈╯`;
}

export default {
  name: 'cocinar',
  aliases: ['cook', 'cocina'],
  description: '『 🍳 』Cocina un platillo y gana monedas + xp (cooldown 20 min)',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;

    const restante = obtenerCooldown(sender, 'cocinar');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`${marcoDecorado('　　 𓅰 𝑪𝑶𝑪𝑰𝑵𝑨 𝑶𝑪𝑼𝑷𝑨𝑫𝑨 𓅰')}

🔥 Tu fogón todavía está caliente
　 del último platillo.

⏳ Podrás cocinar de nuevo en:
　 ✦ *${formatearTiempoRestante(restante)}* ✦`
        },
        { quoted: msg }
      );
    }

    const usuario = getUsuario(sender);
    const suerteEfectiva = (usuario.estadisticas?.suerte || 0) * factorEfecto(usuario, 'suerte_x2') * factorEfecto(usuario, 'suerte_x3');
    const plato = elegirPlato(suerteEfectiva);

    const monedasBase = Math.floor(MONEDAS_MIN + Math.random() * (MONEDAS_MAX - MONEDAS_MIN));
    const monedasCrudas = Math.round(monedasBase * plato.mult);
    const xpCruda = Math.round(XP_BASE * plato.mult);

    const multMonedas = Math.max(factorEfecto(usuario, 'monedas_x2'), factorEfecto(usuario, 'monedas_x3'));
    const multXp = Math.max(factorEfecto(usuario, 'xp_x2'), factorEfecto(usuario, 'xp_x3'));

    const gananciaMonedas = monedasCrudas * multMonedas;
    const gananciaXp = xpCruda * multXp;

    ponerCooldown(sender, 'cocinar', COOLDOWN_MS);
    const actualizado = agregarMonedas(sender, gananciaMonedas);
    agregarXp(sender, gananciaXp);

    const esEspecial = plato === PLATO_ESPECIAL;
    const encabezado = esEspecial
      ? '　　✦ ⋆｡°✩ 𝑩𝑨𝑵𝑸𝑼𝑬𝑻𝑬 𝑳𝑬𝑮𝑬𝑵𝑫𝑨𝑹𝑰𝑶 ✩°｡⋆ ✦'
      : '　　　　𓆝 𓆟 𝑪𝑶𝑪𝑰𝑵𝑨𝑵𝑫𝑶 𓆜 𓆝';

    return sock.sendMessage(
      from,
      {
        text:
`${marcoDecorado(encabezado)}

🧑‍🍳 ────── ⋆⋅☆⋅⋆ ────── 👨‍🍳
　　 Preparaste con éxito:

　　${plato.nombre}  ${plato.rareza}

┏━━━━━━━━━━━━━━━━━━━━━┓
┃ 💰 Ganaste: *+${gananciaMonedas.toLocaleString('es-ES')} monedas*${multMonedas > 1 ? ` 💰✨(x${multMonedas})` : ''}
┃ ⭐ Ganaste: *+${gananciaXp.toLocaleString('es-ES')} xp*${multXp > 1 ? ` ⭐✨(x${multXp})` : ''}
┃ 💵 Saldo: ${actualizado.monedas.toLocaleString('es-ES')} monedas
┗━━━━━━━━━━━━━━━━━━━━━┛
${esEspecial ? '\n👑 ¡Un platillo legendario! Muy pocos logran cocinar algo así.\n' : ''}
✦･｡ﾟ𓂃 𝘉𝘶𝘦𝘯 𝘱𝘳𝘰𝘷𝘦𝘤𝘩𝘰 𓂃ﾟ｡･✦`
      },
      { quoted: msg }
    );
  },
};
