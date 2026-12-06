import {
  getUsuario,
  agregarMonedas,
  agregarItem,
  quitarItem,
  formatearTiempoRestante,
} from '../../database/rpgDatabase.js';
import { buscarItem } from '../../database/items.js';
import { getColeccion, agregarPersonaje, quitarPersonaje } from '../../database/gachaDatabase.js';
import { resolverId } from '../../utils/resolverId.js';
import { obtenerMencionado } from '../../utils/actividadPareja.js';
import { propuestasPendientes } from '../../utils/propuestas.js';

import { marcoRpg } from '../../utils/diseno.js';
const TIEMPO_EXPIRA_MS = 90 * 1000;

function resolverEntrada(userId, nombreBuscado, cantidad) {
  const usuario = getUsuario(userId);
  const clave = Object.keys(usuario.inventario || {}).find(
    (k) => k.toLowerCase() === nombreBuscado.toLowerCase()
  );

  if (clave && (usuario.inventario[clave] || 0) >= cantidad) {
    const infoTienda = buscarItem(clave);
    return {
      tipo: 'inventario',
      id: clave,
      cantidad,
      disponible: usuario.inventario[clave],
      nombreMostrado: infoTienda?.nombre || clave,
      emoji: infoTienda ? '🗡️' : '📦',
    };
  }

  const coleccion = getColeccion(userId);
  const busq = nombreBuscado.toLowerCase();
  let personaje = coleccion.find((p) => p.nombre.toLowerCase() === busq);
  if (!personaje) personaje = coleccion.find((p) => p.nombre.toLowerCase().includes(busq));

  if (personaje && personaje.cantidad >= cantidad) {
    return {
      tipo: 'gacha',
      nombre: personaje.nombre,
      cantidad,
      disponible: personaje.cantidad,
      nombreMostrado: `${personaje.nombre} (${personaje.anime})`,
      emoji: '🎴',
    };
  }

  return null;
}

function parseLadoTexto(texto) {
  const entradas = texto.split(',').map((s) => s.trim()).filter(Boolean);
  if (entradas.length === 0) return null;

  const resultado = { monedas: 0, itemsTexto: [] };
  for (const entrada of entradas) {
    const match = entrada.match(/^(\d+)\s+(.+)$/);
    if (!match) return null;

    const cantidad = parseInt(match[1], 10);
    const nombre = match[2].trim();
    if (!cantidad || cantidad <= 0 || !nombre) return null;

    if (['moneda', 'monedas'].includes(nombre.toLowerCase())) {
      resultado.monedas += cantidad;
    } else {
      resultado.itemsTexto.push({ nombre, cantidad });
    }
  }
  return resultado;
}

function formatearLado(lado) {
  const partes = [];
  if (lado.monedas > 0) partes.push(`💰 *${lado.monedas.toLocaleString('es-ES')} monedas*`);
  for (const it of lado.items) {
    partes.push(`${it.emoji} *${it.cantidad}x ${it.nombreMostrado}*`);
  }
  return partes.map((p) => `   ✦ ${p}`).join('\n');
}

function moverEntrada(desde, hacia, entrada) {
  if (entrada.tipo === 'inventario') {
    quitarItem(desde, entrada.id, entrada.cantidad);
    agregarItem(hacia, entrada.id, entrada.cantidad);
  } else {
    for (let i = 0; i < entrada.cantidad; i++) {
      const personaje = quitarPersonaje(desde, entrada.nombre);
      if (personaje) {
        agregarPersonaje(hacia, {
          nombre: personaje.nombre,
          anime: personaje.anime,
          rareza: personaje.rareza,
        });
      }
    }
  }
}

function mensajeSinPropuesta() {
  return (
`╭─❖ 🤷 *SIN PROPUESTAS* ❖─╮
│
│  🔄 No tienes ningún trueque
│     pendiente por responder.
│
╰──────────────────────────╯`
  );
}

function menuAyuda() {
  return (
`╔═══════════════════════════════╗
║   🔄✨ 𝑺𝑰𝑺𝑻𝑬𝑴𝑨 𝑫𝑬 𝑻𝑹𝑼𝑬𝑸𝑼𝑬 ✨🔄   ║
╚═══════════════════════════════╝

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
📜 *¿Cómo tradear?*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

➤ *.tradear @usuario <lo que ofreces> por <lo que pides>*

✧ Ejemplos:
   ▸ .tradear @juan 3 hierro, 500 monedas por 1 pico_diamante
   ▸ .tradear @juan 2 Piccolo por 1 Sukuna, 1000 monedas

🔹 Puedes combinar items de .minar, .cazar,
   .pescar, la .tienda, personajes de .rw
   y monedas, todos juntos en una misma oferta.

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✅ *.tradear aceptar @usuario*
❌ *.tradear rechazar @usuario*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

⚠️ Nadie recibe nada hasta que la
otra persona acepta el trueque.
╚═══════════════════════════════╝`
  );
}

export default {
  name: 'tradear',
  aliases: ['trade', 'intercambiar'],
  description: 'Ofrece un trueque de items/monedas a otro usuario. Uso: .tradear @usuario <ofreces> por <pides> | .tradear aceptar/rechazar @usuario',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const senderCrudo = msg.key.participant || msg.key.remoteJid;
    let sender = await resolverId(sock, senderCrudo);

    const subcomando = (args[0] || '').toLowerCase();

    if (subcomando === 'aceptar' || subcomando === 'rechazar') {
      const propuesta =
        propuestasPendientes.get(sender) || propuestasPendientes.get(senderCrudo);

      if (!propuesta || propuesta.tipo !== 'tradeo') {
        return sock.sendMessage(from, { text: mensajeSinPropuesta() }, { quoted: msg });
      }

      const mencionRaw = obtenerMencionado(msg);
      if (mencionRaw) {
        const mencion = await resolverId(sock, mencionRaw);
        if (mencion !== propuesta.proposer) {
          return sock.sendMessage(
            from,
            {
              text:
`╭─❖ ⚠️ *NO COINCIDE* ❖─╮
│
│  Esa mención no es de quien
│  te envió la propuesta de
│  trueque pendiente.
│
╰──────────────────────╯`,
            },
            { quoted: msg }
          );
        }
      }

      clearTimeout(propuesta.timeout);
      propuestasPendientes.delete(sender);
      propuestasPendientes.delete(senderCrudo);
      if (propuesta.targetCrudo) propuestasPendientes.delete(propuesta.targetCrudo);

      const proposerName = '@' + propuesta.proposer.split('@')[0];
      const targetName = '@' + sender.split('@')[0];

      if (subcomando === 'rechazar') {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ ❌ *TRUEQUE RECHAZADO* ❖─╮
│
│  ${targetName} rechazó la propuesta
│  de trueque de ${proposerName}.
│
│  🥀 Quizás en otra ocasión.
│
╰──────────────────────────╯`,
            mentions: [propuesta.proposer, sender],
          },
          { quoted: msg }
        );
      }

      const faltantes = [];

      for (const entrada of propuesta.ofrece.items) {
        const actual = resolverEntrada(propuesta.proposer, entrada.nombreOriginal, entrada.cantidad);
        if (!actual) faltantes.push(`${proposerName} ya no tiene ${entrada.cantidad}x ${entrada.nombreMostrado}`);
      }
      if (propuesta.ofrece.monedas > 0) {
        const u = getUsuario(propuesta.proposer);
        if (u.monedas < propuesta.ofrece.monedas) faltantes.push(`${proposerName} ya no tiene suficientes monedas`);
      }
      for (const entrada of propuesta.pide.items) {
        const actual = resolverEntrada(sender, entrada.nombreOriginal, entrada.cantidad);
        if (!actual) faltantes.push(`${targetName} ya no tiene ${entrada.cantidad}x ${entrada.nombreMostrado}`);
      }
      if (propuesta.pide.monedas > 0) {
        const u = getUsuario(sender);
        if (u.monedas < propuesta.pide.monedas) faltantes.push(`${targetName} ya no tiene suficientes monedas`);
      }

      if (faltantes.length > 0) {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ 💥 *TRUEQUE FALLIDO* ❖─╮
│
│  Algo cambió desde la
│  propuesta y ya no se puede
│  completar:
│
${faltantes.map((f) => `│  ✖ ${f}`).join('\n')}
│
╰──────────────────────────╯`,
            mentions: [propuesta.proposer, sender],
          },
          { quoted: msg }
        );
      }

      for (const entrada of propuesta.ofrece.items) {
        moverEntrada(propuesta.proposer, sender, entrada);
      }
      for (const entrada of propuesta.pide.items) {
        moverEntrada(sender, propuesta.proposer, entrada);
      }
      if (propuesta.ofrece.monedas > 0) {
        agregarMonedas(propuesta.proposer, -propuesta.ofrece.monedas);
        agregarMonedas(sender, propuesta.ofrece.monedas);
      }
      if (propuesta.pide.monedas > 0) {
        agregarMonedas(sender, -propuesta.pide.monedas);
        agregarMonedas(propuesta.proposer, propuesta.pide.monedas);
      }

      return sock.sendMessage(
        from,
        {
          text:
`╔═══════════════════════════════╗
║   🤝✨ ${'𝑻𝑹𝑼𝑬𝑸𝑼𝑬 𝑬𝑿𝑰𝑻𝑶𝑺𝑶'} ✨🤝   ║
╚═══════════════════════════════╝

　　${proposerName}　🔄　${targetName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
📤 ${proposerName} entregó:
${formatearLado(propuesta.ofrece)}

📥 ${targetName} entregó:
${formatearLado(propuesta.pide)}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

✧･｡ﾟ✧･｡ﾟ 💫 ${'¡𝑵𝑬𝑮𝑶𝑪𝑰𝑶 𝑪𝑬𝑹𝑹𝑨𝑫𝑶!'} 💫 ✧･｡ﾟ✧･｡ﾟ`,
          mentions: [propuesta.proposer, sender],
        },
        { quoted: msg }
      );
    }

    const objetivoRaw = obtenerMencionado(msg);
    if (!objetivoRaw) {
      return sock.sendMessage(from, { text: menuAyuda() }, { quoted: msg });
    }

    const target = await resolverId(sock, objetivoRaw);
    if (target === sender) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 🪞 *ERROR* ❖─╮
│
│  No puedes tradear contigo
│  mismo/a.
│
╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    if (propuestasPendientes.has(target) || propuestasPendientes.has(objetivoRaw)) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⏳ *OCUPADO/A* ❖─╮
│
│  Esa persona ya tiene una
│  propuesta pendiente.
│  Espera a que responda.
│
╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const textoCompleto = msg.message?.extendedTextMessage?.text || msg.message?.conversation || '';
    let resto = textoCompleto.replace(/^[.\/#!]\S+\s*/, '');
    const numeroMencion = objetivoRaw.split('@')[0];
    resto = resto.replace(`@${numeroMencion}`, '').trim();

    const partes = resto.split(/\s+por\s+/i);
    if (partes.length !== 2 || !partes[0].trim() || !partes[1].trim()) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⚠️ *FORMATO INVÁLIDO* ❖─╮
│
│  Usa:
│  .tradear @usuario <ofreces>
│  por <pides>
│
│  Ejemplo:
│  .tradear @juan 3 hierro,
│  500 monedas por 1 pico
│
╰──────────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    const ofertaTexto = parseLadoTexto(partes[0]);
    const pedidoTexto = parseLadoTexto(partes[1]);

    if (!ofertaTexto || !pedidoTexto) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⚠️ *FORMATO INVÁLIDO* ❖─╮
│
│  Cada item debe ir como
│  "<cantidad> <nombre>",
│  separados por comas.
│
│  Ejemplo:
│  3 hierro, 500 monedas
│
╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    if (ofertaTexto.itemsTexto.length === 0 && ofertaTexto.monedas === 0) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⚠️', 'AVISO', 'No puedes ofrecer un trueque vacío. Incluye al menos un item o monedas.') },
        { quoted: msg }
      );
    }
    if (pedidoTexto.itemsTexto.length === 0 && pedidoTexto.monedas === 0) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⚠️', 'AVISO', 'No puedes pedir un trueque vacío. Incluye al menos un item o monedas.') },
        { quoted: msg }
      );
    }

    const ofreceItems = [];
    for (const { nombre, cantidad } of ofertaTexto.itemsTexto) {
      const resuelto = resolverEntrada(sender, nombre, cantidad);
      if (!resuelto) {
        return sock.sendMessage(
          from,
          { text: marcoRpg('❌', 'ERROR', `No tienes *${cantidad}x ${nombre}* para ofrecer (revisa tu .inventario o tu colección de .rw).`) },
          { quoted: msg }
        );
      }
      ofreceItems.push({ ...resuelto, nombreOriginal: nombre });
    }
    if (ofertaTexto.monedas > 0) {
      const usuario = getUsuario(sender);
      if (usuario.monedas < ofertaTexto.monedas) {
        return sock.sendMessage(
          from,
          { text: marcoRpg('❌', 'ERROR', `No tienes ${ofertaTexto.monedas.toLocaleString('es-ES')} monedas para ofrecer.`) },
          { quoted: msg }
        );
      }
    }

    const pideItems = pedidoTexto.itemsTexto.map(({ nombre, cantidad }) => ({
      tipo: 'pendiente',
      nombreOriginal: nombre,
      cantidad,
      nombreMostrado: nombre,
      emoji: '❔',
    }));

    const ofrece = { monedas: ofertaTexto.monedas, items: ofreceItems };
    const pide = { monedas: pedidoTexto.monedas, items: pideItems };

    const timeout = setTimeout(() => {
      propuestasPendientes.delete(target);
      propuestasPendientes.delete(objetivoRaw);
      sock.sendMessage(from, {
        text:
`╭─❖ ⌛ *TRUEQUE EXPIRADO* ❖─╮
│
│  El tiempo se agotó y la
│  propuesta de trueque quedó
│  sin responder.
│
╰──────────────────────────╯`,
      });
    }, TIEMPO_EXPIRA_MS);

    const propuestaData = {
      proposer: sender,
      target,
      targetCrudo: objetivoRaw,
      chatJid: from,
      timeout,
      tipo: 'tradeo',
      ofrece,
      pide,
    };

    propuestasPendientes.set(target, propuestaData);
    if (objetivoRaw !== target) propuestasPendientes.set(objetivoRaw, propuestaData);

    const senderName = '@' + sender.split('@')[0];
    const targetName = '@' + target.split('@')[0];

    return sock.sendMessage(
      from,
      {
        text:
`╔═══════════════════════════════╗
║   🔄✨ ${'𝑷𝑹𝑶𝑷𝑼𝑬𝑺𝑻𝑨 𝑫𝑬 𝑻𝑹𝑼𝑬𝑸𝑼𝑬'} ✨🔄   ║
╚═══════════════════════════════╝

　　　${senderName}
　　　　 🤝
　　　　 ▼
　　　🔄 💱 🔄
　　　　 ▲
　　　　 🤝
　　　${targetName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
📤 *${senderName} ofrece:*
${formatearLado(ofrece)}

📥 *${senderName} pide a cambio:*
${formatearLado(pide)}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

⏳ ${targetName}, tienes 1 minuto y
   medio para responder con
   *.tradear aceptar ${senderName}*
   o *.tradear rechazar ${senderName}*

✧･｡ﾟ✧･｡ﾟ 💱 ${'¿𝑻𝑹𝑨𝑻𝑶 𝑯𝑬𝑪𝑯𝑶?'} 💱 ✧･｡ﾟ✧･｡ﾟ✦`,
        mentions: [sender, target],
      }
    );
  },
};