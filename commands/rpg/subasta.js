import { getUsuario, guardarUsuario, agregarMonedas, agregarItem } from '../../database/rpgDatabase.js';
import { buscarItem, estrellasDe } from '../../database/items.js';
import { quitarPersonaje, agregarPersonaje } from '../../database/gachaDatabase.js';
import { RAREZAS as RAREZAS_PERSONAJES } from '../../database/personajes.js';
import { subastas, generarIdSubasta } from '../../utils/subastas.js';
import { marcarMision } from '../../database/misionesDatabase.js';

import { marcoRpg } from '../../utils/diseno.js';
const MIN_MINUTOS = 2;
const MAX_MINUTOS = 180;
const MIN_PRECIO = 10;

function buscarClaveInventario(usuario, texto) {
  const busqueda = texto.toLowerCase().trim();
  const claves = Object.keys(usuario.inventario || {});
  let clave = claves.find((k) => k.toLowerCase() === busqueda);
  if (!clave) clave = claves.find((k) => k.toLowerCase().includes(busqueda));
  return clave || null;
}

function nombreMostrarItem(itemId) {
  const catalogo = buscarItem(itemId);
  if (catalogo) return `${catalogo.nombre} ${estrellasDe(catalogo.rareza)}`;
  return `📦 ${itemId.charAt(0).toUpperCase() + itemId.slice(1)}`;
}

function nombreMostrarPersonaje(personaje) {
  const rareza = RAREZAS_PERSONAJES[personaje.rareza];
  return `${rareza?.emoji || '⚪'} ${personaje.nombre} (${personaje.anime})`;
}

function tag(jid) {
  return '@' + jid.split('@')[0];
}

function finalizarSubasta(sock, id) {
  const subasta = subastas.get(id);
  if (!subasta) return;
  subastas.delete(id);

  if (!subasta.mejorPostor) {
    if (subasta.tipo === 'item') {
      agregarItem(subasta.vendedor, subasta.itemId, subasta.cantidad);
    } else {
      agregarPersonaje(subasta.vendedor, subasta.personaje);
    }
    return sock.sendMessage(subasta.chatJid, {
      text:
`╭─❖ 📭 ${'𝑺𝑼𝑩𝑨𝑺𝑻𝑨 𝑺𝑰𝑵 𝑷𝑼𝑱𝑨𝑺'} ❖─╮
│
│  ${subasta.nombreMostrar}
│
│  😶 Nadie pujó por este lote.
│  🔁 Se devolvió a ${tag(subasta.vendedor)}.
│
╰────────────────────────────╯`,
      mentions: [subasta.vendedor],
    });
  }

  if (subasta.tipo === 'item') {
    agregarItem(subasta.mejorPostor, subasta.itemId, subasta.cantidad);
  } else {
    agregarPersonaje(subasta.mejorPostor, subasta.personaje);
  }
  agregarMonedas(subasta.vendedor, subasta.precioActual);

  return sock.sendMessage(subasta.chatJid, {
    text:
`╔═══════════════════════════╗
║   🔨✨ ${'𝑺𝑼𝑩𝑨𝑺𝑻𝑨 𝑭𝑰𝑵𝑨𝑳𝑰𝒁𝑨𝑫𝑨'} ✨🔨   ║
╚═══════════════════════════╝

  ${subasta.nombreMostrar}

  🏆 Ganador: ${tag(subasta.mejorPostor)}
  💰 Precio final: ${subasta.precioActual} monedas
  🤝 Vendedor: ${tag(subasta.vendedor)}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ ¡Que lo disfrutes, ${tag(subasta.mejorPostor)}! 🎉
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
    mentions: [subasta.mejorPostor, subasta.vendedor],
  });
}

export default {
  name: 'subasta',
  category: 'RPG',
  description: 'Subasta un item de tu inventario o un personaje de tu colección gacha',
  execute: async (sock, msg, args, from) => {
    const chatFrom = from || msg.key.remoteJid;
    const sender = msg.key.participant || chatFrom;
    const sub = (args[0] || '').toLowerCase();

    if (!sub || sub === 'ayuda') {
      return sock.sendMessage(chatFrom, {
        text:
`╭─❖ 🔨 ${'𝑪𝑨𝑺𝑨 𝑫𝑬 𝑺𝑼𝑩𝑨𝑺𝑻𝑨𝑺'} ❖─╮
│
│  ➤ .subasta item <id> <precio> <min>
│  ➤ .subasta personaje <nombre> <precio> <min>
│  ➤ .subasta pujar <id> <monto>
│  ➤ .subasta lista
│  ➤ .subasta info <id>
│  ➤ .subasta cancelar <id>
│
│  ⏳ min = minutos que dura (2-180)
│
╰────────────────────────────╯
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
Ejemplo: .subasta item espada 500 10
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
      });
    }

    if (sub === 'lista') {
      if (subastas.size === 0) {
        return sock.sendMessage(chatFrom, {
          text:
`╭─❖ 📭 ${'𝑺𝑰𝑵 𝑺𝑼𝑩𝑨𝑺𝑻𝑨𝑺'} ❖─╮
│
│  No hay subastas activas
│  en este momento.
│
╰────────────────────────╯`
        });
      }
      let texto = `╭─❖ 🔨 ${'𝑺𝑼𝑩𝑨𝑺𝑻𝑨𝑺 𝑨𝑪𝑻𝑰𝑽𝑨𝑺'} ❖─╮\n│\n`;
      for (const [id, s] of subastas.entries()) {
        const restante = Math.max(0, Math.ceil((s.finTimestamp - Date.now()) / 60000));
        texto += `│  🆔 ${id} — ${s.nombreMostrar}\n│     💰 ${s.precioActual} monedas · ⏳ ${restante}m\n│\n`;
      }
      texto += `╰────────────────────────────╯`;
      return sock.sendMessage(chatFrom, { text: texto });
    }

    if (sub === 'info') {
      const id = (args[1] || '').toUpperCase();
      const s = subastas.get(id);
      if (!s) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `No existe ninguna subasta con el ID *${id}*.`)
        });
      }
      const restante = Math.max(0, Math.ceil((s.finTimestamp - Date.now()) / 60000));
      return sock.sendMessage(chatFrom, {
        text:
`╭─❖ 🔎 ${'𝑺𝑼𝑩𝑨𝑺𝑻𝑨'} #${id} ❖─╮
│
│  ${s.nombreMostrar}
│
│  🤝 Vendedor: ${tag(s.vendedor)}
│  💰 Precio actual: ${s.precioActual} monedas
│  🏆 Mejor postor: ${s.mejorPostor ? tag(s.mejorPostor) : 'nadie aún'}
│  ⏳ Tiempo restante: ${restante} min
│
╰────────────────────────────╯`,
        mentions: s.mejorPostor ? [s.vendedor, s.mejorPostor] : [s.vendedor],
      });
    }

    if (sub === 'cancelar') {
      const id = (args[1] || '').toUpperCase();
      const s = subastas.get(id);
      if (!s) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `No existe ninguna subasta con el ID *${id}*.`)
        });
      }
      if (s.vendedor !== sender) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('🚫', 'DENEGADO', `Solo ${tag(s.vendedor)} puede cancelar esta subasta.`),
          mentions: [s.vendedor],
        });
      }
      if (s.mejorPostor) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('🚫', 'DENEGADO', `No puedes cancelarla: ya tiene pujas. Deja que termine.`)
        });
      }
      clearTimeout(s.timeout);
      subastas.delete(id);
      if (s.tipo === 'item') {
        agregarItem(s.vendedor, s.itemId, s.cantidad);
      } else {
        agregarPersonaje(s.vendedor, s.personaje);
      }
      return sock.sendMessage(chatFrom, {
        text:
`╭─❖ 🗑️ ${'𝑺𝑼𝑩𝑨𝑺𝑻𝑨 𝑪𝑨𝑵𝑪𝑬𝑳𝑨𝑫𝑨'} ❖─╮
│
│  ${s.nombreMostrar}
│  se devolvió a tu inventario.
│
╰────────────────────────────╯`
      });
    }

    if (sub === 'pujar') {
      const id = (args[1] || '').toUpperCase();
      const monto = parseInt(args[2], 10);
      const s = subastas.get(id);

      if (!s) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `No existe ninguna subasta con el ID *${id}*.`)
        });
      }
      if (s.vendedor === sender) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('🚫', 'DENEGADO', `No puedes pujar en tu propia subasta.`)
        });
      }
      if (!Number.isInteger(monto) || monto <= s.precioActual) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `Tu puja debe ser un número mayor a ${s.precioActual} monedas.`)
        });
      }

      const pujador = getUsuario(sender);
      if (pujador.monedas < monto) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('💸', 'SIN MONEDAS', `No tienes suficientes monedas para pujar ${monto}.`)
        });
      }

      agregarMonedas(sender, -monto);
      if (s.mejorPostor) {
        agregarMonedas(s.mejorPostor, s.precioActual);
      }

      const postorAnterior = s.mejorPostor;
      s.mejorPostor = sender;
      s.precioActual = monto;
      marcarMision(sender, 'subastaPujar');

      return sock.sendMessage(chatFrom, {
        text:
`╭─❖ 💸 ${'𝑵𝑼𝑬𝑽𝑨 𝑷𝑼𝑱𝑨'} ❖─╮
│
│  🆔 Subasta ${id}
│  ${s.nombreMostrar}
│
│  🏆 ${tag(sender)} pujó
│     ${monto} monedas
│
╰────────────────────────────╯`,
        mentions: postorAnterior ? [sender, postorAnterior] : [sender],
      });
    }

    if (sub === 'item') {
      const minutos = parseInt(args[args.length - 1], 10);
      const precioInicial = parseInt(args[args.length - 2], 10);
      const itemTexto = args.slice(1, args.length - 2).join(' ');

      if (!itemTexto || !Number.isInteger(precioInicial) || !Number.isInteger(minutos)) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `Uso: .subasta item <id> <precio inicial> <minutos>\nEjemplo: .subasta item espada 500 10`)
        });
      }
      if (precioInicial < MIN_PRECIO) {
        return sock.sendMessage(chatFrom, { text: marcoRpg('❌', 'ERROR', `El precio inicial mínimo es ${MIN_PRECIO} monedas.`) });
      }
      if (minutos < MIN_MINUTOS || minutos > MAX_MINUTOS) {
        return sock.sendMessage(chatFrom, { text: marcoRpg('❌', 'ERROR', `La duración debe ser entre ${MIN_MINUTOS} y ${MAX_MINUTOS} minutos.`) });
      }

      const usuario = getUsuario(sender);
      const clave = buscarClaveInventario(usuario, itemTexto);
      if (!clave) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `No tienes *${itemTexto}* en tu inventario.`)
        });
      }

      usuario.inventario[clave] -= 1;
      if (usuario.inventario[clave] <= 0) delete usuario.inventario[clave];
      guardarUsuario(sender, usuario);

      const id = generarIdSubasta();
      const nombreMostrar = nombreMostrarItem(clave);
      const finTimestamp = Date.now() + minutos * 60000;

      const timeout = setTimeout(() => finalizarSubasta(sock, id), minutos * 60000);

      subastas.set(id, {
        tipo: 'item',
        itemId: clave,
        cantidad: 1,
        nombreMostrar,
        vendedor: sender,
        chatJid: chatFrom,
        precioActual: precioInicial,
        mejorPostor: null,
        finTimestamp,
        timeout,
      });
      marcarMision(sender, 'subastaVender');

      return sock.sendMessage(chatFrom, {
        text:
`╔═══════════════════════════╗
║   🔨✨ ${'𝑵𝑼𝑬𝑽𝑨 𝑺𝑼𝑩𝑨𝑺𝑻𝑨'} ✨🔨   ║
╚═══════════════════════════╝

  🆔 ID: ${id}
  ${nombreMostrar}

  🤝 Vendedor: ${tag(sender)}
  💰 Precio inicial: ${precioInicial} monedas
  ⏳ Duración: ${minutos} minutos

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ Puja con: .subasta pujar ${id} <monto>
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
        mentions: [sender],
      });
    }

    if (sub === 'personaje') {
      const minutos = parseInt(args[args.length - 1], 10);
      const precioInicial = parseInt(args[args.length - 2], 10);
      const nombreTexto = args.slice(1, args.length - 2).join(' ');

      if (!nombreTexto || !Number.isInteger(precioInicial) || !Number.isInteger(minutos)) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `Uso: .subasta personaje <nombre> <precio inicial> <minutos>\nEjemplo: .subasta personaje Naruto 5000 15`)
        });
      }
      if (precioInicial < MIN_PRECIO) {
        return sock.sendMessage(chatFrom, { text: marcoRpg('❌', 'ERROR', `El precio inicial mínimo es ${MIN_PRECIO} monedas.`) });
      }
      if (minutos < MIN_MINUTOS || minutos > MAX_MINUTOS) {
        return sock.sendMessage(chatFrom, { text: marcoRpg('❌', 'ERROR', `La duración debe ser entre ${MIN_MINUTOS} y ${MAX_MINUTOS} minutos.`) });
      }

      const personaje = quitarPersonaje(sender, nombreTexto);
      if (!personaje) {
        return sock.sendMessage(chatFrom, {
          text: marcoRpg('❌', 'ERROR', `No tienes a *${nombreTexto}* en tu colección.`)
        });
      }

      const id = generarIdSubasta();
      const nombreMostrar = nombreMostrarPersonaje(personaje);
      const finTimestamp = Date.now() + minutos * 60000;

      const timeout = setTimeout(() => finalizarSubasta(sock, id), minutos * 60000);

      subastas.set(id, {
        tipo: 'personaje',
        personaje: { nombre: personaje.nombre, anime: personaje.anime, rareza: personaje.rareza },
        nombreMostrar,
        vendedor: sender,
        chatJid: chatFrom,
        precioActual: precioInicial,
        mejorPostor: null,
        finTimestamp,
        timeout,
      });
      marcarMision(sender, 'subastaVender');

      return sock.sendMessage(chatFrom, {
        text:
`╔═══════════════════════════╗
║   🔨✨ ${'𝑵𝑼𝑬𝑽𝑨 𝑺𝑼𝑩𝑨𝑺𝑻𝑨'} ✨🔨   ║
╚═══════════════════════════╝

  🆔 ID: ${id}
  ${nombreMostrar}

  🤝 Vendedor: ${tag(sender)}
  💰 Precio inicial: ${precioInicial} monedas
  ⏳ Duración: ${minutos} minutos

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✧ Puja con: .subasta pujar ${id} <monto>
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`,
        mentions: [sender],
      });
    }

    return sock.sendMessage(chatFrom, {
      text: marcoRpg('❌', 'ERROR', `Subcomando desconocido. Usa *.subasta ayuda* para ver las opciones.`)
    });
  }
};
