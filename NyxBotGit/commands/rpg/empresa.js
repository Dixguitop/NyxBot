import { getUsuario, guardarUsuario, agregarMonedas } from '../../database/rpgDatabase.js';
import { NIVELES_EMPRESA, nivelInfo, siguienteNivel, TOPE_HORAS } from '../../database/empresas.js';
import { marcarMision } from '../../database/misionesDatabase.js';

import { marcoRpg } from '../../utils/diseno.js';
function calcularGanancia(usuario) {
  const empresa = usuario.empresa;
  if (!empresa || empresa.nivel === 0) return 0;
  const info = nivelInfo(empresa.nivel);
  const horas = Math.min((Date.now() - empresa.ultimoCobro) / 3600000, TOPE_HORAS);
  return Math.floor(horas * info.gananciaHora);
}

export default {
  name: 'empresa',
  category: 'RPG',
  description: 'Compra y administra tu propia empresa: genera monedas con el tiempo',
  execute: async (sock, msg, args, from) => {
    const chatFrom = from || msg.key.remoteJid;
    const sender = msg.key.participant || chatFrom;
    const sub = (args[0] || '').toLowerCase();

    const usuario = getUsuario(sender);
    if (!usuario.empresa) usuario.empresa = { nivel: 0, ultimoCobro: Date.now() };

    if (sub === 'lista') {
      let texto = `╭─❖ 🏢 ${'𝑵𝑰𝑽𝑬𝑳𝑬𝑺 𝑫𝑬 𝑬𝑴𝑷𝑹𝑬𝑺𝑨'} ❖─╮\n│\n`;
      for (const n of NIVELES_EMPRESA) {
        texto += `│  ${n.nivel}. ${n.nombre}\n│     💰 ${n.costo.toLocaleString()} · 📈 ${n.gananciaHora.toLocaleString()}/h\n│\n`;
      }
      texto += `╰────────────────────────────╯`;
      return sock.sendMessage(chatFrom, { text: texto });
    }

    if (sub === 'comprar') {
      const siguiente = siguienteNivel(usuario.empresa.nivel);
      if (!siguiente) {
        return sock.sendMessage(chatFrom, {
          text:
`╭─❖ 👑 ${'𝑵𝑰𝑽𝑬𝑳 𝑴𝑨́𝑿𝑰𝑴𝑶'} ❖─╮
│
│  Ya tienes el nivel más
│  alto: ${nivelInfo(usuario.empresa.nivel)?.nombre}
│
╰────────────────────────╯`
        });
      }
      if (usuario.monedas < siguiente.costo) {
        return sock.sendMessage(chatFrom, {
          text:
`╭─❖ 💸 ${'𝑴𝑶𝑵𝑬𝑫𝑨𝑺 𝑰𝑵𝑺𝑼𝑭𝑰𝑪𝑰𝑬𝑵𝑻𝑬𝑺'} ❖─╮
│
│  Necesitas ${siguiente.costo.toLocaleString()}
│  monedas para ${siguiente.nombre}
│
│  💰 Tienes: ${usuario.monedas.toLocaleString()}
│
╰────────────────────────────╯`
        });
      }

      const gananciaPendiente = calcularGanancia(usuario);
      if (gananciaPendiente > 0) {
        usuario.monedas += gananciaPendiente;
      }

      usuario.monedas -= siguiente.costo;
      usuario.empresa = { nivel: siguiente.nivel, ultimoCobro: Date.now() };
      guardarUsuario(sender, usuario);

      const esInicial = siguiente.nivel === 1;

      return sock.sendMessage(chatFrom, {
        text:
`╔═══════════════════════════╗
║   🏢✨ ${esInicial ? '𝑵𝑼𝑬𝑽𝑨 𝑬𝑴𝑷𝑹𝑬𝑺𝑨' : '𝑴𝑬𝑱𝑶𝑹𝑨 𝑫𝑬 𝑬𝑴𝑷𝑹𝑬𝑺𝑨'} ✨🏢   ║
╚═══════════════════════════╝

  ${siguiente.nombre}
  📈 Genera ${siguiente.gananciaHora.toLocaleString()} monedas/hora

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ Usa .empresa cobrar para
   recoger tus ganancias
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
      });
    }

    if (sub === 'cobrar') {
      if (usuario.empresa.nivel === 0) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `No tienes ninguna empresa. Usa *.empresa comprar* para fundar una.`)
        });
      }
      const ganancia = calcularGanancia(usuario);
      if (ganancia <= 0) {
        return sock.sendMessage(chatFrom, {
          text:
`╭─❖ ⏳ ${'𝑻𝑶𝑫𝑨𝑽𝑰́𝑨 𝑵𝑨𝑫𝑨'} ❖─╮
│
│  Tu empresa aún no ha
│  generado ganancias.
│  Vuelve en un rato ⌛
│
╰────────────────────────╯`
        });
      }

      usuario.empresa.ultimoCobro = Date.now();
      guardarUsuario(sender, usuario);
      agregarMonedas(sender, ganancia);
      marcarMision(sender, 'empresa');

      return sock.sendMessage(chatFrom, {
        text:
`╭─❖ 💰 ${'𝑮𝑨𝑵𝑨𝑵𝑪𝑰𝑨𝑺 𝑪𝑶𝑩𝑹𝑨𝑫𝑨𝑺'} ❖─╮
│
│  ${nivelInfo(usuario.empresa.nivel).nombre}
│
│  💵 +${ganancia.toLocaleString()} monedas
│
╰────────────────────────╯`
      });
    }

    if (usuario.empresa.nivel === 0) {
      return sock.sendMessage(chatFrom, {
        text:
`╭─❖ 🏢 ${'𝑺𝑰𝑵 𝑬𝑴𝑷𝑹𝑬𝑺𝑨'} ❖─╮
│
│  Aún no tienes ninguna
│  empresa.
│
│  ➤ .empresa lista
│  ➤ .empresa comprar
│
╰────────────────────────╯`
      });
    }

    const info = nivelInfo(usuario.empresa.nivel);
    const ganancia = calcularGanancia(usuario);
    const siguiente = siguienteNivel(usuario.empresa.nivel);

    return sock.sendMessage(chatFrom, {
      text:
`╭─❖ 🏢 ${'𝑻𝑼 𝑬𝑴𝑷𝑹𝑬𝑺𝑨'} ❖─╮
│
│  ${info.nombre}
│  📈 ${info.gananciaHora.toLocaleString()} monedas/hora
│
│  💰 Sin cobrar: ${ganancia.toLocaleString()}
│  ${siguiente ? `⬆️ Siguiente: ${siguiente.nombre} (${siguiente.costo.toLocaleString()})` : '👑 Nivel máximo alcanzado'}
│
╰────────────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
➤ .empresa cobrar
➤ .empresa comprar
➤ .empresa lista
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
    });
  }
};
