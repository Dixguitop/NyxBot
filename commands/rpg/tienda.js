import { ITEMS, ITEMS_POR_RAREZA, RAREZAS, buscarItem, estrellasDe, NIVEL_RANGOS_POR_RAREZA } from '../../database/items.js';
import { obtenerSemilla, listaSemillas } from '../../database/semillas.js';
import { getUsuario, agregarMonedas, agregarItem, NIVEL_MAXIMO, comprasHoy, registrarCompraDiaria, yaComproUnaVez, registrarCompraUnica } from '../../database/rpgDatabase.js';
import { agregarSemillas } from '../../database/granjaDatabase.js';

function textoRequisitoNivel(rareza) {
  const rango = NIVEL_RANGOS_POR_RAREZA[rareza];
  if (!rango) return '';
  const [min, max] = rango;
  if (rareza === 'divina') return `nivel ${NIVEL_MAXIMO} (máx.)`;
  return `nivel ${min} - ${max}`;
}

const ORDEN_RAREZAS = ['comun', 'rara', 'epica', 'legendaria', 'mitica', 'divina'];

function formatearAtributos(item) {
  if (item.invencible) {
    return '   👑 𝗣𝗢𝗗𝗘𝗥 𝗔𝗕𝗦𝗢𝗟𝗨𝗧𝗢: victoria garantizada en .pelear y .duelo';
  }
  if (item.atributos) {
    const partes = [];
    if (item.atributos.fuerza) partes.push(`💪 *Fuerza +${item.atributos.fuerza}%*`);
    if (item.atributos.defensa) partes.push(`🛡️ Defensa +${item.atributos.defensa}%`);
    if (item.atributos.velocidad) partes.push(`💨 *Velocidad +${item.atributos.velocidad}%*`);
    if (item.atributos.vida) partes.push(`❤️ Vida +${item.atributos.vida}%`);
    if (partes.length === 0) return '';
    return `   ${partes.join('  ')}`;
  }
  if (item.efecto) {
    const minutos = Math.round((item.duracionMs || 0) / 60000);
    const etiquetas = {
      monedas_x2: '💰 Duplica monedas ganadas',
      xp_x2: '⭐ Duplica xp ganada',
      suerte_x2: '🍀 Duplica tu suerte',
      monedas_x3: '💰🌟 Triplica monedas ganadas',
      xp_x3: '⭐🌟 Triplica xp ganada',
      suerte_x3: '🍀🌟 Triplica tu suerte',
    };
    return `   ⚡ *${etiquetas[item.efecto] || 'Efecto especial'}* durante ${minutos} min\n   🔹 Se activa con .usepot ${item.id}`;
  }
  if (item.bonus) {
    return `   🔸 Bonus: +${item.bonus}`;
  }
  return '';
}

function formatearItem(item) {
  const stats = formatearAtributos(item);
  const textoNivel = item.tipo !== 'consumible' ? textoRequisitoNivel(item.rareza) : '';
  const prestigioMostrado = item.rareza === 'divina' ? (item.prestigioRequerido || 1) : item.prestigioRequerido;
  const textoPrestigio = prestigioMostrado ? ` + ${prestigioMostrado.toLocaleString('es-ES')} prestigio${prestigioMostrado > 1 ? 's' : ''}` : '';
  const requisito = textoNivel ? `\n   🔒 Requiere: ${textoNivel}${textoPrestigio}` : '';
  return (
    `*${item.nombre}*  ${estrellasDe(item.rareza)}\n` +
    `   💰 Precio: *${item.precio.toLocaleString('es-ES')} monedas*\n` +
    `   ⤷ ${item.descripcion}` +
    (stats ? `\n${stats}` : '') +
    requisito +
    `\n   🛒 .tienda comprar ${item.id} [cantidad]`
  );
}

function rangoPrecios(items) {
  const precios = items.map((i) => i.precio);
  const min = Math.min(...precios).toLocaleString('es-ES');
  const max = Math.max(...precios).toLocaleString('es-ES');
  return min === max ? `${min} monedas` : `${min} - ${max} monedas`;
}

function menuPrincipal() {
  const resumenArmas = ORDEN_RAREZAS.map((r) => {
    const items = (ITEMS_POR_RAREZA[r] || []).filter((i) => i.tipo !== 'armadura');
    if (items.length === 0) return null;
    const meta = RAREZAS[r];
    return `${meta.emoji} *${meta.nombre}* ${estrellasDe(r)} — ${items.length} objeto${items.length > 1 ? 's' : ''} (${rangoPrecios(items)})`;
  }).filter(Boolean);

  const resumenArmaduras = ORDEN_RAREZAS.map((r) => {
    const items = (ITEMS_POR_RAREZA[r] || []).filter((i) => i.tipo === 'armadura');
    if (items.length === 0) return null;
    const meta = RAREZAS[r];
    return `${meta.emoji} *${meta.nombre}* ${estrellasDe(r)} — ${items.length} armadura${items.length > 1 ? 's' : ''} (${rangoPrecios(items)})`;
  }).filter(Boolean);

  return (
    `╭─━━━〔 👑 ✨ 𝑩𝑶𝑼𝑻𝑰𝑸𝑼𝑬 𝑹𝑬𝑨𝑳 ✨ 👑 〕━━━─╮\n` +
    `┃\n` +
    `┃   ⚜️  Artículos exclusivos para\n` +
    `┃       los más distinguidos\n` +
    `┃       aventureros del reino\n` +
    `┃\n` +
    `╰──────────────────────────────────╯\n\n` +
    `⚔️°• 𝑪𝑨𝑻𝑬𝑮𝑶𝑹𝑰́𝑨𝑺 𝑫𝑬 𝑪𝑶𝑴𝑩𝑨𝑻𝑬 •°⚔️\n` +
    `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n` +
    `${resumenArmas.join('\n')}\n\n` +
    `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n` +
    `🛡️°• 𝑨𝑹𝑴𝑨𝑫𝑼𝑹𝑨𝑺 •°🛡️\n` +
    `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n` +
    `${resumenArmaduras.join('\n')}\n\n` +
    `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n` +
    `🌱°• 𝑺𝑬𝑴𝑰𝑳𝑳𝑨𝑺 𝑫𝑬 𝑮𝑹𝑨𝑵𝑱𝑨 •°🌱\n` +
    `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n` +
    `${listaSemillas().length} semillas disponibles.\n` +
    `⤷ Usa .tienda semillas para verlas\n\n` +
    `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n` +
    `╭─❖ 🛍️ 𝑪𝑶́𝑴𝑶 𝑼𝑺𝑨𝑹 𝑳𝑨 𝑻𝑰𝑬𝑵𝑫𝑨 ❖─╮\n` +
    `│\n` +
    `│  ➤ .tienda armas — ver todo el\n` +
    `│    catálogo de combate completo\n` +
    `│  ➤ .tienda armas <rareza> — ej:\n` +
    `│    .tienda armas mitica\n` +
    `│  ➤ .tienda armaduras — ver todo\n` +
    `│    el catálogo de armaduras\n` +
    `│  ➤ .tienda armaduras <rareza> — ej:\n` +
    `│    .tienda armaduras mitica\n` +
    `│  ➤ .tienda comprar <item> [cantidad]\n` +
    `│    ej: .tienda comprar pocion 20\n` +
    `│\n` +
    `╰────────────────────────╯\n\n` +
    `✦･｡ﾟ✧･｡ﾟ✧ 𝑺𝑰𝑬𝑴𝑷𝑹𝑬 𝑨 𝑺𝑼 𝑺𝑬𝑹𝑽𝑰𝑪𝑰𝑶 ✧･｡ﾟ✧･｡ﾟ✦\n` +
    `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
  );
}

function armarBloquesPorRareza(rarezaFiltro, filtroTipo) {
  const rarezas = rarezaFiltro ? [rarezaFiltro] : ORDEN_RAREZAS;
  const bloques = [];

  for (const r of rarezas) {
    const items = (ITEMS_POR_RAREZA[r] || []).filter(filtroTipo);
    if (items.length === 0) continue;
    const meta = RAREZAS[r];
    const lineas = items.map(formatearItem).join('\n\n');
    bloques.push(
      `${meta.color} °• ${meta.emoji} 𝗥𝗔𝗥𝗘𝗭𝗔 ${meta.nombre.toUpperCase()} ${estrellasDe(r)} •° ${meta.color}\n` +
      `▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n${lineas}`
    );
  }

  return bloques;
}

function catalogoArmas(rarezaFiltro) {
  const bloques = armarBloquesPorRareza(rarezaFiltro, (i) => i.tipo !== 'armadura');

  if (bloques.length === 0) {
    return `⚠️ No encontré objetos de esa rareza. Usa: ${ORDEN_RAREZAS.join(', ')}`;
  }

  return (
    `╭─━━━〔 ⚔️ 𝑪𝑨𝑻𝑨́𝑳𝑶𝑮𝑶 𝑫𝑬 𝑪𝑶𝑴𝑩𝑨𝑻𝑬 ⚔️ 〕━━━─╮\n\n` +
    `${bloques.join('\n\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n')}\n\n` +
    `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n` +
    `🛒 Compra con: .tienda comprar <item>`
  );
}

function catalogoArmaduras(rarezaFiltro) {
  const bloques = armarBloquesPorRareza(rarezaFiltro, (i) => i.tipo === 'armadura');

  if (bloques.length === 0) {
    return `⚠️ No encontré armaduras de esa rareza. Usa: ${ORDEN_RAREZAS.join(', ')}`;
  }

  return (
    `╔═══════════════════════════════════════╗\n` +
    `║   🛡️✨ 𝑨 𝑹 𝑴 𝑨 𝑫 𝑼 𝑹 𝑨 𝑺 ✨🛡️   ║\n` +
    `╚═══════════════════════════════════════╝\n\n` +
    `${bloques.join('\n\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n\n')}\n\n` +
    `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n` +
    `🛒 Compra con: .tienda comprar <item>`
  );
}

function catalogoSemillas() {
  const lineasSemillas = listaSemillas().map(
    (s) =>
      `${s.emoji} *${s.nombre}* — ${s.rareza}\n   💰 Precio: ${s.precio} monedas\n   ⤷ .tienda comprar ${s.id} <cantidad>`
  );

  return (
    `╭─━━━〔 🌱 𝑺𝑬𝑴𝑰𝑳𝑳𝑨𝑺 𝑫𝑬 𝑮𝑹𝑨𝑵𝑱𝑨 🌱 〕━━━─╮\n\n` +
    `${lineasSemillas.join('\n\n')}\n\n` +
    `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`
  );
}

export default {
  name: 'tienda',
  aliases: ['shop', 'store'],
  description: 'Muestra la tienda o compra items/semillas. Uso: .tienda armas [rareza] | .tienda armaduras [rareza] | .tienda semillas | .tienda comprar <item> [cantidad]',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    const sender = msg.key.participant || msg.key.remoteJid;
    const accion = (args[0] || '').toLowerCase();

    if (['comprar', 'buy'].includes(accion)) {
      const productoId = args[1];
      const cantidad = Math.max(1, parseInt(args[2], 10) || 1);

      const item = buscarItem(productoId);
      const semilla = !item ? obtenerSemilla(productoId) : null;

      if (!item && !semilla) {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ ⚠️ 𝑰𝑻𝑬𝑴 𝑵𝑶 𝑬𝑵𝑪𝑶𝑵𝑻𝑹𝑨𝑫𝑶 ❖─╮
│
│  💎 Ese artículo no forma
│     parte de nuestra colección.
│
│  🛍️ Usa 𝘴.𝘵𝘪𝘦𝘯𝘥𝘢 para ver
│     el catálogo disponible.
│
╰─────────────────────────╯`,
          },
          { quoted: msg }
        );
      }

      const producto = item || semilla;
      const esEquipoUnico = item?.tipo === 'arma' || item?.tipo === 'armadura';
      const cantidadFinal = esEquipoUnico ? 1 : (item?.limiteCantidad ? Math.min(cantidad, item.limiteCantidad) : cantidad);
      const precioTotal = producto.precio * cantidadFinal;

      const usuario = getUsuario(sender);

      if (item && item.tipo !== 'consumible' && item.rareza && NIVEL_RANGOS_POR_RAREZA[item.rareza]) {
        if (item.rareza === 'divina') {
          const prestigioNecesario = item.prestigioRequerido || 1;
          if (usuario.nivel < NIVEL_MAXIMO || (usuario.prestigio || 0) < prestigioNecesario) {
            return sock.sendMessage(
              from,
              {
                text:
`╭─❖ 🔒 𝑹𝑬𝑸𝑼𝑰𝑺𝑰𝑻𝑶 𝑵𝑶 𝑪𝑼𝑴𝑷𝑳𝑰𝑫𝑶 ❖─╮
│
│  🔴 Este objeto es de rareza Divina.
│  📊 Requisitos:
│    ⤷ Nivel ${NIVEL_MAXIMO} (tienes: ${usuario.nivel})
│    ⤷ ${prestigioNecesario.toLocaleString('es-ES')} prestigio${prestigioNecesario > 1 ? 's' : ''} (tienes: ${usuario.prestigio || 0})
│
│  ⤷ Usa .prestigio al llegar al
│    nivel máximo para desbloquearlo.
│
╰──────────────────────────╯`,
              },
              { quoted: msg }
            );
          }
        } else {
          const [nivelMin, nivelMax] = NIVEL_RANGOS_POR_RAREZA[item.rareza];
          if (usuario.nivel < nivelMin) {
            const meta = RAREZAS[item.rareza];
            return sock.sendMessage(
              from,
              {
                text:
`╭─❖ 🔒 𝑵𝑰𝑽𝑬𝑳 𝑭𝑼𝑬𝑹𝑨 𝑫𝑬 𝑹𝑨𝑵𝑮𝑶 ❖─╮
│
│  ${meta?.emoji || '🔒'} Este objeto es de rareza ${meta?.nombre || item.rareza}.
│  📊 Rango permitido: nivel ${nivelMin} - ${nivelMax}
│  🔹 Tu nivel actual: ${usuario.nivel}
│
│  ⤷ Sigue subiendo de nivel para desbloquear esta compra.
│
╰──────────────────────────╯`,
              },
              { quoted: msg }
            );
          }
        }
      }

      if (item && item.prestigioRequerido && (usuario.prestigio || 0) < item.prestigioRequerido) {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ 🌟 𝑷𝑹𝑬𝑺𝑻𝑰𝑮𝑰𝑶 𝑰𝑵𝑺𝑼𝑭𝑰𝑪𝑰𝑬𝑵𝑻𝑬 ❖─╮
│
│  ${RAREZAS[item.rareza]?.emoji || '🔒'} *${item.nombre}* exige un
│  nivel de prestigio más alto.
│
│  📊 Requiere: ${item.prestigioRequerido} prestigio${item.prestigioRequerido > 1 ? 's' : ''}
│  🔹 Tu prestigio actual: ${usuario.prestigio || 0}
│
│  ⤷ Sigue prestigiando con
│    .prestigio para desbloquearlo.
│
╰──────────────────────────╯`,
          },
          { quoted: msg }
        );
      }

      if (esEquipoUnico && yaComproUnaVez(sender, item.id)) {
        const etiqueta = item.tipo === 'armadura' ? 'ARMADURA' : 'ARMA';
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ 🗡️ 𝒀𝑨 𝑻𝑰𝑬𝑵𝑬𝑺 𝑬𝑺𝑻𝑨 ${etiqueta} ❖─╮
│
│  ⚠️ Ya compraste *${item.nombre}*.
│
│  🔒 Cada arma/armadura solo se puede
│     adquirir 1 vez por usuario,
│     para siempre. No se permiten
│     compras repetidas ni en
│     cantidad.
│
╰──────────────────────────╯`,
          },
          { quoted: msg }
        );
      }

      if (item && item.limiteUnaVez && yaComproUnaVez(sender, item.id)) {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ 🌟 𝑬𝑫𝑰𝑪𝑰𝑶́𝑵 𝑼́𝑵𝑰𝑪𝑨 ❖─╮
│
│  ⚠️ Ya compraste *${item.nombre}*.
│
│  🔒 Este objeto solo se puede
│     adquirir 1 vez por usuario,
│     para siempre.
│
╰──────────────────────────╯`,
          },
          { quoted: msg }
        );
      }

      if (item && item.limiteDiario) {
        const yaComprado = comprasHoy(sender, item.id);
        if (yaComprado + cantidadFinal > item.limiteDiario) {
          const disponibleHoy = Math.max(0, item.limiteDiario - yaComprado);
          return sock.sendMessage(
            from,
            {
              text:
`╭─❖ 📅 𝑳𝑰́𝑴𝑰𝑻𝑬 𝑫𝑰𝑨𝑹𝑰𝑶 ❖─╮
│
│  ⚠️ Ese objeto tiene un máximo
│     de ${item.limiteDiario.toLocaleString('es-ES')} compras por día.
│
│  🔹 Ya compraste hoy: ${yaComprado.toLocaleString('es-ES')}
│  🔹 Te quedan hoy: ${disponibleHoy.toLocaleString('es-ES')}
│
│  ⏳ El límite se reinicia
│     mañana.
│
╰──────────────────────────╯`,
            },
            { quoted: msg }
          );
        }
      }

      if (usuario.monedas < precioTotal) {
        return sock.sendMessage(
          from,
          {
            text:
`╭─❖ 💸 𝑭𝑶𝑵𝑫𝑶𝑺 𝑰𝑵𝑺𝑼𝑭𝑰𝑪𝑰𝑬𝑵𝑻𝑬𝑺 ❖─╮
│
│  👛 Tu saldo no alcanza
│     para esta adquisición.
│
│  🪙 Te faltan: ${(precioTotal - usuario.monedas).toLocaleString('es-ES')} monedas
│
╰──────────────────────────╯`,
          },
          { quoted: msg }
        );
      }

      agregarMonedas(sender, -precioTotal);

      if (item) {
        agregarItem(sender, item.id, cantidadFinal);
        if (item.limiteDiario) registrarCompraDiaria(sender, item.id, cantidadFinal);
        if (item.limiteUnaVez || esEquipoUnico) registrarCompraUnica(sender, item.id);
      } else {
        agregarSemillas(sender, semilla.id, cantidadFinal);
      }

      const nombreMostrado = item
        ? `${item.nombre}${cantidadFinal > 1 ? `  x${cantidadFinal}` : ''}`
        : `${semilla.emoji} ${semilla.nombre}`;
      const descripcionMostrada = item
        ? cantidadFinal > 1
          ? `${cantidadFinal} unidades — ${item.descripcion}`
          : item.descripcion
        : `${cantidadFinal} semilla${cantidadFinal > 1 ? 's' : ''} lista${cantidadFinal > 1 ? 's' : ''} para .sembrar ${semilla.id}`;
      const rarezaMostrada = item ? `\n┃  ${RAREZAS[item.rareza]?.emoji || ''}  Rareza: ${RAREZAS[item.rareza]?.nombre || '—'} ${estrellasDe(item.rareza)}` : '';

      return sock.sendMessage(
        from,
        {
          text:
`╔═══════════════════════════╗
║  💎✨ 𝑪𝑶𝑴𝑷𝑹𝑨 𝑬𝑿𝑰𝑻𝑶𝑺𝑨 ✨💎  ║
╚═══════════════════════════╝

　　　　👑
　　　　│
　　　　▼
　　  ${nombreMostrado}

┏━━━━━━━━━━━━━━━━━━━━━┓
┃  💰  Pagaste: ${precioTotal.toLocaleString('es-ES')} monedas
┃  📦  ${descripcionMostrada}${rarezaMostrada}
┗━━━━━━━━━━━━━━━━━━━━━┛

✦･｡ﾟ 𝑮𝑹𝑨𝑪𝑰𝑨𝑺 𝑷𝑶𝑹 𝑺𝑼 𝑪𝑶𝑴𝑷𝑹𝑨 ﾟ｡･✦`
        },
        { quoted: msg }
      );
    }

    if (['armas', 'items', 'catalogo'].includes(accion)) {
      const rarezaPedida = (args[1] || '').toLowerCase();
      const rarezaValida = ORDEN_RAREZAS.includes(rarezaPedida) ? rarezaPedida : null;
      return sock.sendMessage(from, { text: catalogoArmas(rarezaValida) }, { quoted: msg });
    }

    if (['armaduras', 'armors', 'armadura'].includes(accion)) {
      const rarezaPedida = (args[1] || '').toLowerCase();
      const rarezaValida = ORDEN_RAREZAS.includes(rarezaPedida) ? rarezaPedida : null;
      return sock.sendMessage(from, { text: catalogoArmaduras(rarezaValida) }, { quoted: msg });
    }

    if (['semillas', 'seeds'].includes(accion)) {
      return sock.sendMessage(from, { text: catalogoSemillas() }, { quoted: msg });
    }

    if (ORDEN_RAREZAS.includes(accion)) {
      return sock.sendMessage(from, { text: catalogoArmas(accion) }, { quoted: msg });
    }

    await sock.sendMessage(from, { text: menuPrincipal() }, { quoted: msg });
  },
};