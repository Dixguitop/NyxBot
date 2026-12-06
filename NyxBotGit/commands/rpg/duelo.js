import { getUsuario, agregarMonedas, agregarXp, quitarNiveles, calcularBonusEstadisticas } from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';
import { buscarItem, calcularBonusItems } from '../../database/items.js';

import { marcoRpg } from '../../utils/diseno.js';
const XP_GANADOR = 5000000;
const NIVELES_PERDEDOR = 10000;
const TIEMPO_EXPIRACION_MS = 5 * 60 * 1000;

const duelosPendientes = new Map();

function limpiarExpirados() {
  const ahora = Date.now();
  for (const [key, reto] of duelosPendientes) {
    if (ahora - reto.timestamp > TIEMPO_EXPIRACION_MS) {
      duelosPendientes.delete(key);
    }
  }
}

function poderDeCombate(usuario) {
  const bonusEspada = usuario.inventario['espada'] ? (buscarItem('espada')?.bonus || 0) : 0;
  const bonusEscudo = usuario.inventario['escudo'] ? (buscarItem('escudo')?.bonus || 0) : 0;
  const bonusItems = calcularBonusItems(usuario);
  const bonusStats = calcularBonusEstadisticas(usuario);

  const ataqueBase = 10 + usuario.nivel * 2 + bonusEspada;
  const defensaBase = usuario.nivel + bonusEscudo;
  const velocidadBase = 10;

  const ataque = ataqueBase * (1 + (bonusItems.fuerza + bonusStats.fuerza) / 100);
  const defensa = defensaBase * (1 + (bonusItems.defensa + bonusStats.defensa) / 100);
  const velocidad = velocidadBase * (1 + (bonusItems.velocidad + bonusStats.velocidad) / 100);
  const vidaBonusTotal = bonusItems.vida + bonusStats.vida;
  const vidaExtra = vidaBonusTotal > 0 ? (100 * vidaBonusTotal) / 100 : 0;

  const poder = ataque + defensa + velocidad / 5 + vidaExtra / 20 + Math.floor(Math.random() * 20);

  return { poder: Math.round(poder), invencible: bonusItems.invencible, itemInvencible: bonusItems.itemInvencible };
}

async function resolverDuelo(sock, msg, from, senderId, targetId, apuesta) {
  const retador = getUsuario(senderId);
  const rival = getUsuario(targetId);

  if (apuesta > 0 && retador.monedas < apuesta) {
    return sock.sendMessage(
      from,
      { text: marcoRpg('💸', 'SIN MONEDAS', `@${senderId.split('@')[0]} ya no tiene suficientes monedas para esa apuesta. Duelo cancelado.`), mentions: [senderId] },
      { quoted: msg }
    );
  }
  if (apuesta > 0 && rival.monedas < apuesta) {
    return sock.sendMessage(
      from,
      { text: marcoRpg('💸', 'SIN MONEDAS', `@${targetId.split('@')[0]} ya no tiene suficientes monedas para esa apuesta. Duelo cancelado.`), mentions: [targetId] },
      { quoted: msg }
    );
  }

  const resultadoRetador = poderDeCombate(retador);
  const resultadoRival = poderDeCombate(rival);

  const numeroRetador = senderId.split('@')[0];
  const numeroRival = targetId.split('@')[0];

  let ganadorEsRetador;
  let esDivino = false;
  let nombreItemDivino = null;

  if (resultadoRetador.invencible && !resultadoRival.invencible) {
    ganadorEsRetador = true;
    esDivino = true;
    nombreItemDivino = resultadoRetador.itemInvencible;
  } else if (resultadoRival.invencible && !resultadoRetador.invencible) {
    ganadorEsRetador = false;
    esDivino = true;
    nombreItemDivino = resultadoRival.itemInvencible;
  } else if (resultadoRetador.invencible && resultadoRival.invencible) {
    ganadorEsRetador = Math.random() < 0.5;
    esDivino = true;
    nombreItemDivino = ganadorEsRetador ? resultadoRetador.itemInvencible : resultadoRival.itemInvencible;
  } else {
    ganadorEsRetador = resultadoRetador.poder >= resultadoRival.poder;
  }

  const ganadorId = ganadorEsRetador ? senderId : targetId;
  const perdedorId = ganadorEsRetador ? targetId : senderId;

  if (apuesta > 0) {
    agregarMonedas(ganadorId, apuesta);
    agregarMonedas(perdedorId, -apuesta);
  }

  agregarXp(ganadorId, XP_GANADOR);
  const resultadoPenalizacion = quitarNiveles(perdedorId, NIVELES_PERDEDOR);

  const numeroGanador = ganadorId.split('@')[0];

  const lineaPoder = esDivino
    ? `👑 ${nombreItemDivino} hace que el resultado sea absoluto, no hay poder que lo iguale.`
    : `⚔️ Poder de combate:\n   @${numeroRetador}: ${resultadoRetador.poder}\n   @${numeroRival}: ${resultadoRival.poder}`;

  const texto =
`╭─━━━〔 ⚔️ 𝐃𝐔𝐄𝐋𝐎 ⚔️ 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

🔴 @${numeroRetador}  𝐕𝐒  @${numeroRival} 🔵

${lineaPoder}

🏆 Ganador: @${numeroGanador}
${apuesta > 0 ? `💰 Se llevó: ${apuesta} monedas de la apuesta` : '💰 Duelo amistoso (sin apuesta)'}
✨ XP ganada: +${XP_GANADOR.toLocaleString('es')} (ganador)
💀 Niveles perdidos: -${resultadoPenalizacion.nivelesPerdidos.toLocaleString('es')} (perdedor, ahora nivel ${resultadoPenalizacion.usuario.nivel.toLocaleString('es')})

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

  await sock.sendMessage(
    from,
    { text: texto, mentions: [senderId, targetId] },
    { quoted: msg }
  );
}

export default {
  name: 'duelo',
  aliases: ['duel', 'retar'],
  description:
    'Reta a otro usuario a un duelo apostando monedas. Uso: .duelo @usuario <apuesta>\n' +
    'El retado acepta con: .duelo aceptar @retador\n' +
    'El retado rechaza con: .duelo rechazar @retador\n' +
    'El retador cancela su reto con: .duelo cancelar',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    limpiarExpirados();

    const sender = await resolverId(sock, msg.key.participant || msg.key.remoteJid);
    const subcomando = args[0]?.toLowerCase();

    const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
    const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;

    if (subcomando === 'aceptar') {
      const retadorMencionado = await resolverId(sock, mencionado || citado);
      const key = `${from}:${sender}`;
      const reto = duelosPendientes.get(key);

      if (!reto) {
        return sock.sendMessage(
          from,
          { text: marcoRpg('❌', 'ERROR', 'No tienes ningún duelo pendiente por aceptar.\n\n🔹 Alguien debe retarte primero con: .duelo @usuario <apuesta>') },
          { quoted: msg }
        );
      }

      if (retadorMencionado && retadorMencionado !== reto.retador) {
        return sock.sendMessage(
          from,
          {
            text: marcoRpg('⚠️', 'AVISO', `Ese no es quien te retó. Usa:\n.duelo aceptar @${reto.retador.split('@')[0]}`),
            mentions: [reto.retador],
          },
          { quoted: msg }
        );
      }

      duelosPendientes.delete(key);
      return resolverDuelo(sock, msg, from, reto.retador, sender, reto.apuesta);
    }

    if (subcomando === 'rechazar' || subcomando === 'rechazo') {
      const retadorMencionado = await resolverId(sock, mencionado || citado);
      const key = `${from}:${sender}`;
      const reto = duelosPendientes.get(key);

      if (!reto) {
        return sock.sendMessage(from, { text: marcoRpg('❌', 'ERROR', 'No tienes ningún duelo pendiente para rechazar.') }, { quoted: msg });
      }

      if (retadorMencionado && retadorMencionado !== reto.retador) {
        return sock.sendMessage(
          from,
          {
            text: marcoRpg('⚠️', 'AVISO', `Ese no es quien te retó. Usa:\n.duelo rechazar @${reto.retador.split('@')[0]}`),
            mentions: [reto.retador],
          },
          { quoted: msg }
        );
      }

      duelosPendientes.delete(key);
      return sock.sendMessage(
        from,
        { text: marcoRpg('🙅', 'AVISO', `@${sender.split('@')[0]} rechazó el duelo de @${reto.retador.split('@')[0]}.`), mentions: [sender, reto.retador] },
        { quoted: msg }
      );
    }

    if (subcomando === 'cancelar' || subcomando === 'cancel') {
      const rivalMencionado = await resolverId(sock, mencionado || citado);
      let keyEncontrada = null;

      for (const [key, reto] of duelosPendientes) {
        const esDeEsteChat = key.startsWith(`${from}:`);
        const esMiReto = reto.retador === sender;
        const coincideRival = !rivalMencionado || key === `${from}:${rivalMencionado}`;
        if (esDeEsteChat && esMiReto && coincideRival) {
          keyEncontrada = key;
          break;
        }
      }

      if (!keyEncontrada) {
        return sock.sendMessage(from, { text: marcoRpg('❌', 'ERROR', 'No tienes ningún duelo pendiente para cancelar.') }, { quoted: msg });
      }

      duelosPendientes.delete(keyEncontrada);
      return sock.sendMessage(from, { text: marcoRpg('🚫', 'DENEGADO', 'Reto de duelo cancelado.') }, { quoted: msg });
    }

    const targetId = await resolverId(sock, mencionado || citado);

    if (!targetId) {
      return sock.sendMessage(
        from,
        {
          text:
`◤━━━━━━━━━━━━━━━━━━◥
      ⚠️ 𝐅𝐀𝐋𝐓𝐀 𝐑𝐈𝐕𝐀𝐋
◣━━━━━━━━━━━━━━━━━━◢

✦ Menciona o responde al
mensaje de la persona que
quieres retar.

🔹 Ejemplo: .duelo @usuario 100
🔹 El retado acepta con: .duelo aceptar @tú`
        },
        { quoted: msg }
      );
    }

    if (targetId === sender) {
      return sock.sendMessage(from, { text: marcoRpg('🙃', 'UPS', 'No puedes retarte a ti mismo.') }, { quoted: msg });
    }

    const apuestaArg = args.find((a) => /^\d+$/.test(a));
    const apuesta = apuestaArg ? parseInt(apuestaArg, 10) : 0;

    if (apuesta < 0) {
      return sock.sendMessage(from, { text: marcoRpg('⚠️', 'AVISO', 'La apuesta debe ser un número positivo.') }, { quoted: msg });
    }

    const retador = getUsuario(sender);
    const rival = getUsuario(targetId);

    if (apuesta > 0 && retador.monedas < apuesta) {
      return sock.sendMessage(from, { text: marcoRpg('💸', 'SIN MONEDAS', 'No tienes suficientes monedas para esa apuesta.') }, { quoted: msg });
    }
    if (apuesta > 0 && rival.monedas < apuesta) {
      return sock.sendMessage(
        from,
        { text: marcoRpg('💸', 'SIN MONEDAS', `@${targetId.split('@')[0]} no tiene suficientes monedas para esa apuesta.`), mentions: [targetId] },
        { quoted: msg }
      );
    }

    const key = `${from}:${targetId}`;
    duelosPendientes.set(key, { retador: sender, apuesta, timestamp: Date.now() });

    const numeroRetador = sender.split('@')[0];
    const numeroRival = targetId.split('@')[0];

    const texto =
`╭─━━━〔 ⚔️ 𝐑𝐄𝐓𝐎 𝐃𝐄 𝐃𝐔𝐄𝐋𝐎 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

🔴 @${numeroRetador} reta a 🔵 @${numeroRival}

${apuesta > 0 ? `💰 Apuesta: ${apuesta} monedas` : '💰 Duelo amistoso (sin apuesta)'}

✅ @${numeroRival}, para aceptar escribe:
   .duelo aceptar @${numeroRetador}
❌ Para rechazar escribe:
   .duelo rechazar @${numeroRetador}

⏳ Tienes 5 minutos para responder, o el reto expira.
🚫 @${numeroRetador} puede cancelarlo con: .duelo cancelar

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    await sock.sendMessage(
      from,
      { text: texto, mentions: [sender, targetId] },
      { quoted: msg }
    );
  },
};
