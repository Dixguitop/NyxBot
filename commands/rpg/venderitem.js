import { getUsuario, guardarUsuario, agregarMonedas } from '../../database/rpgDatabase.js';
import { buscarItem } from '../../database/items.js';
import { detectarCategoria, buscarMaterial, CATEGORIAS_MATERIALES } from '../../database/materiales.js';
import { resolverId } from '../../lib/resolveJid.js';

import { marcoRpg } from '../../utils/diseno.js';
async function venderPorCategoria(sock, msg, from, sender, usuario, categoriaKey, subArgs) {
  const cat = CATEGORIAS_MATERIALES[categoriaKey];
  const subTexto = subArgs.join(' ').trim();

  if (!subTexto) {
    return sock.sendMessage(
      from,
      {
        text: marcoRpg('⚠️', 'AVISO', `Indica qué quieres vender de ${cat.nombre}.
🔹 .venderitem ${categoriaKey} todos — vende todo lo que tengas de esta categoría
🔹 .venderitem ${categoriaKey} <nombre> — vende todas las unidades de ese material
🔹 .venderitem ${categoriaKey} <nombre> <cantidad> — vende esa cantidad

🎒 Usa .inventario para ver lo que tienes.`)
      },
      { quoted: msg }
    );
  }

  if (subTexto.toLowerCase() === 'todos') {
    let totalMonedas = 0;
    const vendidos = [];

    for (const material of cat.lista) {
      const cantidad = usuario.inventario[material.id] || 0;
      if (cantidad <= 0) continue;
      totalMonedas += material.precio * cantidad;
      vendidos.push(`${material.emoji} ${material.nombre} x${cantidad}`);
      delete usuario.inventario[material.id];
    }

    if (vendidos.length === 0) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('🎒', 'INVENTARIO', `No tienes ningún material de ${cat.nombre} en tu inventario.`) },
        { quoted: msg }
      );
    }

    guardarUsuario(sender, usuario);
    const actualizado = agregarMonedas(sender, totalMonedas);

    const textoResp =
`╭─━━━〔 💰 𝐕𝐄𝐍𝐓𝐀 𝐃𝐄 ${cat.nombre.toUpperCase()} 💰 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Vendiste:
${vendidos.map((v) => `   • ${v}`).join('\n')}

💰 Recibiste: +${totalMonedas.toLocaleString('es-ES')} monedas
💵 Saldo actual: ${actualizado.monedas.toLocaleString('es-ES')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    return sock.sendMessage(from, { text: textoResp }, { quoted: msg });
  }

  const partes = subTexto.split(' ');
  const ultimaParte = partes[partes.length - 1];
  const ultimaEsCantidad = partes.length > 1 && (/^\d+$/.test(ultimaParte) || ultimaParte.toLowerCase() === 'todos');

  const nombreMaterial = ultimaEsCantidad ? partes.slice(0, -1).join(' ') : subTexto;
  const cantidadPedida = ultimaEsCantidad ? ultimaParte : '1';

  const material = buscarMaterial(categoriaKey, nombreMaterial);
  if (!material) {
    return sock.sendMessage(
      from,
      { text: marcoRpg('⚠️', 'AVISO', `*${nombreMaterial}* no pertenece a ${cat.nombre} o no existe.`) },
      { quoted: msg }
    );
  }

  const cantidadDisponible = usuario.inventario[material.id] || 0;
  if (cantidadDisponible <= 0) {
    return sock.sendMessage(
      from,
      { text: marcoRpg('⚠️', 'AVISO', `No tienes ningún *${material.nombre}* en tu inventario.`) },
      { quoted: msg }
    );
  }

  const cantidad = cantidadPedida.toLowerCase() === 'todos' ? cantidadDisponible : parseInt(cantidadPedida, 10);

  if (!cantidad || cantidad <= 0) {
    return sock.sendMessage(from, { text: marcoRpg('⚠️', 'AVISO', 'Indica una cantidad válida.') }, { quoted: msg });
  }

  if (cantidad > cantidadDisponible) {
    return sock.sendMessage(
      from,
      { text: marcoRpg('⚠️', 'AVISO', `Solo tienes ${cantidadDisponible}x ${material.nombre}.`) },
      { quoted: msg }
    );
  }

  usuario.inventario[material.id] -= cantidad;
  if (usuario.inventario[material.id] <= 0) delete usuario.inventario[material.id];
  guardarUsuario(sender, usuario);

  const ganancia = material.precio * cantidad;
  const actualizado = agregarMonedas(sender, ganancia);

  const textoResp =
`╭─━━━〔 ✅ 𝐕𝐄𝐍𝐓𝐀 𝐄𝐗𝐈𝐓𝐎𝐒𝐀 ✅ 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Vendiste: ${material.emoji} ${material.nombre} x${cantidad}
💰 Precio unitario: ${material.precio.toLocaleString('es-ES')}
💰 Recibiste: +${ganancia.toLocaleString('es-ES')} monedas
💵 Saldo actual: ${actualizado.monedas.toLocaleString('es-ES')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

  return sock.sendMessage(from, { text: textoResp }, { quoted: msg });
}

export default {
  name: 'venderitem',
  aliases: ['vi', 'liquidar'],
  description: '『 🛒 』Vende items de tu inventario al mismo precio al que se compran en la tienda. También permite vender por categoría: minerales, animales o peces.',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);

    const texto = args.join(' ').trim();

    if (!texto) {
      return sock.sendMessage(
        from,
        {
          text: marcoRpg('⚠️', 'AVISO', `Indica qué quieres vender.
🔹 .venderitem <item> — vende 1 unidad
🔹 .venderitem <item> <cantidad> — vende esa cantidad
🔹 .venderitem <item> todos — vende todas las unidades de ese item
🔹 .venderitem todos — vende todo lo vendible de tu inventario

⛏️ .venderitem minerales todos / <nombre> — vende minerales de .minar
🏹 .venderitem animales todos / <nombre> — vende presas de .cazar
🎣 .venderitem peces todos / <nombre> — vende peces de .pescar

🎒 Usa .inventario para ver tus items.`)
        },
        { quoted: msg }
      );
    }

    const usuario = getUsuario(sender);

    const partesTexto = texto.split(' ');
    const categoriaKey = detectarCategoria(partesTexto[0]);
    if (categoriaKey) {
      return venderPorCategoria(sock, msg, from, sender, usuario, categoriaKey, partesTexto.slice(1));
    }

    if (texto.toLowerCase() === 'todos') {
      let totalMonedas = 0;
      const vendidos = [];
      const noVendibles = [];

      for (const [itemId, cantidad] of Object.entries(usuario.inventario)) {
        if (!cantidad || cantidad <= 0) continue;
        const item = buscarItem(itemId);
        if (!item) {
          noVendibles.push(itemId);
          continue;
        }
        totalMonedas += item.precio * cantidad;
        vendidos.push(`${item.nombre} x${cantidad}`);
        delete usuario.inventario[itemId];
      }

      if (vendidos.length === 0) {
        return sock.sendMessage(
          from,
          { text: marcoRpg('🎒', 'INVENTARIO', 'No tienes ningún item vendible en tu inventario (no están en la tienda).') },
          { quoted: msg }
        );
      }

      guardarUsuario(sender, usuario);
      const actualizado = agregarMonedas(sender, totalMonedas);

      let textoResp =
`╭─━━━〔 💰 𝐕𝐄𝐍𝐓𝐀 𝐃𝐄 𝐈𝐍𝐕𝐄𝐍𝐓𝐀𝐑𝐈𝐎 💰 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Vendiste:
${vendidos.map((v) => `   • ${v}`).join('\n')}

💰 Recibiste: +${totalMonedas.toLocaleString('es-ES')} monedas
💵 Saldo actual: ${actualizado.monedas.toLocaleString('es-ES')}`;

      if (noVendibles.length > 0) {
        textoResp += `\n\n⚠️ No se vendieron (no están en la tienda ni son minerales/animales/peces):\n   ${noVendibles.join(', ')}\n💡 Prueba con .venderitem minerales todos / animales todos / peces todos`;
      }

      textoResp +=
`\n\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      return sock.sendMessage(from, { text: textoResp }, { quoted: msg });
    }

    const partes = texto.split(' ');
    const ultimaParte = partes[partes.length - 1];
    const ultimaEsCantidad = partes.length > 1 && (/^\d+$/.test(ultimaParte) || ultimaParte.toLowerCase() === 'todos');

    const nombreItem = ultimaEsCantidad ? partes.slice(0, -1).join(' ') : texto;
    const cantidadPedida = ultimaEsCantidad ? ultimaParte : '1';

    const item = buscarItem(nombreItem);
    if (!item) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⚠️', 'AVISO', `*${nombreItem}* no es un item vendible (no está en la tienda) o no existe.`) },
        { quoted: msg }
      );
    }

    const cantidadDisponible = usuario.inventario[item.id] || 0;
    if (cantidadDisponible <= 0) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⚠️', 'AVISO', `No tienes ningún *${item.nombre}* en tu inventario.`) },
        { quoted: msg }
      );
    }

    const cantidad = cantidadPedida.toLowerCase() === 'todos' ? cantidadDisponible : parseInt(cantidadPedida, 10);

    if (!cantidad || cantidad <= 0) {
      return sock.sendMessage(from, { text: marcoRpg('⚠️', 'AVISO', 'Indica una cantidad válida.') }, { quoted: msg });
    }

    if (cantidad > cantidadDisponible) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('⚠️', 'AVISO', `Solo tienes ${cantidadDisponible}x ${item.nombre}.`) },
        { quoted: msg }
      );
    }

    usuario.inventario[item.id] -= cantidad;
    if (usuario.inventario[item.id] <= 0) delete usuario.inventario[item.id];
    guardarUsuario(sender, usuario);

    const ganancia = item.precio * cantidad;
    const actualizado = agregarMonedas(sender, ganancia);

    const textoResp =
`╭─━━━〔 ✅ 𝐕𝐄𝐍𝐓𝐀 𝐄𝐗𝐈𝐓𝐎𝐒𝐀 ✅ 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

Vendiste: ${item.nombre} x${cantidad}
💰 Precio unitario: ${item.precio.toLocaleString('es-ES')}
💰 Recibiste: +${ganancia.toLocaleString('es-ES')} monedas
💵 Saldo actual: ${actualizado.monedas.toLocaleString('es-ES')}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    await sock.sendMessage(from, { text: textoResp }, { quoted: msg });
  },
};
