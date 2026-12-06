import { PREFIXES, isOwner, getSenderNumber, normalizeNumber } from '../config/config.js';
import { isAdminModeOn, isGroupAdmin } from '../commands/dueno/modoadmin.js';
import { isGronlyOn } from '../commands/dueno/gronly.js';
import { hayRestriccion, necesitaSuscripcion, MENSAJE_SUSCRIPCION } from '../commands/dueno/suscripcion.js';
import { isAntilinkOn, containsLink } from '../commands/moderacion/antilink.js';
import { registrarActividad } from './activityTracker.js';
import { estaIgnorado } from '../utils/ignorados.js';
import { resolverId } from '../lib/resolveJid.js';
import { isBotOff, isCommandBlocked, OWNER_EXENTO } from '../utils/botControl.js';
import { logComando } from '../lib/consola/index.js';
import { manejarConversacion, registrarParaResumen } from '../lib/ia/conversacional.js';
import { manejarViewOnce } from '../lib/antiviewonce.js';
import { manejarAfk } from '../lib/afk.js';
import fs from 'fs';
import path from 'path';

const bannedFilePath = path.resolve('./data/banned.json');
const disabledFilePath = path.resolve('./data/disabled.json');

let comandosUsados = 0;
const LIMITE_QUEJA = 50;

const MENSAJES_QUEJA = [
`╭─❖ 😤 *𝐒𝐎𝐁𝐑𝐄𝐂𝐀𝐑𝐆𝐀* ❖─╮
│
│  Ya van ⚡ *50 comandos* ⚡
│  seguidos entre todos ustedes.
│
│  🫠 Denme un respiro, porfa.
│
╰──────────────────────╯`,

`╭─❖ 🥵 *𝐂𝐀𝐋𝐄𝐍𝐓Á𝐍𝐃𝐎𝐒𝐄* ❖─╮
│
│  50 comandos y contando...
│  ☕ ¿alguien más necesita
│     un café aparte de mí?
│
╰──────────────────────╯`,

`╭─❖ 😮‍💨 *𝐂𝐀𝐍𝐒𝐀𝐃𝐎* ❖─╮
│
│  🔋 50 comandos usados.
│  Voy a fingir que no
│  estoy cansado.
│
╰──────────────────────╯`,

`╭─❖ 🚨 *𝐀𝐋𝐄𝐑𝐓𝐀* ❖─╮
│
│  📊 ¡50 comandos en el
│     contador!
│
│  🤖 El bot pide unas
│     vacaciones cortas.
│
╰──────────────────────╯`,

`╭─❖ 🔥 *𝐌𝐎𝐃𝐎 𝐇𝐎𝐑𝐍𝐎* ❖─╮
│
│  🌡️ Llevo 50 comandos
│     encima y ya humeo.
│
│  😵‍💫 Sigan, sigan, yo aquí
│     aguanto (creo).
│
╰──────────────────────╯`,

`╭─❖ 🎮 *𝐂𝐎𝐌𝐁𝐎 𝐗𝟓𝟎* ❖─╮
│
│  🕹️ ¡Combo de 50 comandos
│     desbloqueado!
│
│  🏆 Logro: "No me dejan
│     descansar"
│
╰──────────────────────╯`,

`╭─❖ 🧃 *𝐃𝐄𝐒𝐂𝐀𝐍𝐒𝐎* ❖─╮
│
│  💤 50 comandos ya...
│  🥤 voy por algo de tomar,
│     ya vuelvo (mentira,
│     no me puedo ir 😔)
│
╰──────────────────────╯`,

`╭─❖ ⚙️ *𝐒𝐎𝐁𝐑𝐄𝐔𝐒𝐎* ❖─╮
│
│  🛠️ Se detectaron 50
│     comandos consecutivos.
│
│  📉 Rendimiento emocional
│     del bot: bajando.
│
╰──────────────────────╯`,

`╭─❖ 👻 *𝐀𝐆𝐎𝐓𝐀𝐃𝐎* ❖─╮
│
│  💀 50 comandos después...
│  soy solo el fantasma de
│  el bot que era antes.
│
╰──────────────────────╯`,

`╭─❖ 📢 *𝐀𝐕𝐈𝐒𝐎 𝐎𝐅𝐈𝐂𝐈𝐀𝐋* ❖─╮
│
│  🧾 Se han registrado 50
│     comandos en total.
│
│  🙏 Un descansito no le
│     cae mal a nadie.
│
╰──────────────────────╯`,
];

function mandarQueja(sock, from) {
  const texto = MENSAJES_QUEJA[Math.floor(Math.random() * MENSAJES_QUEJA.length)];
  return sock.sendMessage(from, { text: texto });
}

function getBanned() {
  if (!fs.existsSync(bannedFilePath)) return [];
  return JSON.parse(fs.readFileSync(bannedFilePath, 'utf-8'));
}

function getDisabledCommands() {
  if (!fs.existsSync(disabledFilePath)) return [];
  return JSON.parse(fs.readFileSync(disabledFilePath, 'utf-8'));
}

function withQuote(sock, msg) {
  return new Proxy(sock, {
    get(target, prop) {
      if (prop === 'sendMessage') {
        return (jid, content, options = {}) => {
          return target.sendMessage(jid, content, {
            quoted: msg,
            ...options,
          });
        };
      }
      const value = target[prop];
      return typeof value === 'function' ? value.bind(target) : value;
    }
  });
}

function obtenerObjetivo(msg) {
  const mencionado = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0];
  const citado = msg.message?.extendedTextMessage?.contextInfo?.participant;
  return mencionado || citado;
}

const TIMING = process.env.DEBUG_TIMING === '1';

export function handleMessages(sock, commands) {
  async function procesarMensaje(msg, type) {
    const t0 = Date.now();
    const retrasoLlegada = t0 - Number(msg.messageTimestamp) * 1000;
    if (!msg.message) return;

    msg.isSubBot = sock.isSubBot === true;

    if (type === 'append') {
      const msgTimestamp = Number(msg.messageTimestamp) * 1000;
      const esViejo = Date.now() - msgTimestamp > 30_000;
      if (esViejo) return;
    }

    const from = msg.key.remoteJid;

    let sender = msg.key.participant || msg.key.remoteJid;

    if (sender.endsWith('@lid') && from.endsWith('@g.us')) {
      const senderReal = await resolverId(sock, sender);
      if (senderReal !== sender) {
        sender = senderReal;
        msg.key.participant = senderReal;
      }
    }

    const senderNumber = sender?.split('@')[0];

    if (from.endsWith('@g.us') && !msg.key.fromMe) {
      registrarActividad(from, sender);
    }

    if (getBanned().includes(senderNumber)) return;

    await manejarViewOnce(sock, msg, from, sender);

    const body =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      msg.message.imageMessage?.caption ||
      msg.message.videoMessage?.caption ||
      '';

    if (!body) return;

    if (!PREFIXES.some((p) => body.startsWith(p))) registrarParaResumen(msg, body, from);

    if (from.endsWith('@g.us') && isBotOff(from)) {
      const pref = PREFIXES.find((p) => body.startsWith(p));
      const nombreCmd = pref ? body.slice(pref.length).trim().split(/\s+/)[0]?.toLowerCase() : '';
      let _n = nombreCmd;
      if (!commands.get(_n) && commands.aliases?.has(_n)) _n = commands.aliases.get(_n);
      const esComandoBot = commands.get(_n)?.name === 'bot';
      if (!(esComandoBot && isOwner(msg))) return;
    }

    if (from.endsWith('@g.us') && isAntilinkOn(from) && containsLink(body)) {
      const esOwner = isOwner(msg);
      const esAdmin = esOwner ? true : await isGroupAdmin(sock, from, sender);
      if (!esAdmin) {
        try {
          await sock.sendMessage(from, { delete: msg.key });
        } catch (error) {
          console.error('❌ No se pudo borrar el mensaje con link:', error);
        }
        await sock.sendMessage(from, {
          text:
            `╭─❖ 🔗 *LINK DETECTADO* ❖─╮\n` +
            `│\n` +
            `│  🚫 @${senderNumber}, no está\n` +
            `│  permitido enviar links\n` +
            `│  en este grupo.\n` +
            `│\n` +
            `╰──────────────────────╯`,
          mentions: [sender],
        });
        return;
      }
    }

    await manejarAfk(sock, msg, from, sender, body, commands);

    const usedPrefix = PREFIXES.find((p) => body.startsWith(p));
    if (!usedPrefix) {
      await manejarConversacion(sock, msg, body, from, sender, commands);
      return;
    }

    const withoutPrefix = body.slice(usedPrefix.length).trim();
    const args = withoutPrefix.split(/\s+/);
    const commandName = args.shift().toLowerCase();

    let resolvedName = commandName;
    if (!commands.get(commandName) && commands.aliases?.has(commandName)) {
      resolvedName = commands.aliases.get(commandName);
    }
    const command = commands.get(resolvedName);
    if (!command) return;

    logComando({
      bot: sock.user?.name || sock.user?.id?.split(':')[0],
      usuario: msg.pushName,
      esGrupo: from.endsWith('@g.us'),
      comando: `${usedPrefix}${command.name}`,
      categoria: command.category,
    });

    if (!(OWNER_EXENTO && isOwner(msg))) {
      const bloqueo = isCommandBlocked(command, from);
      if (bloqueo) {
        const donde = bloqueo.alcance === 'global' ? 'en todos los chats' : 'en este grupo';
        const que =
          bloqueo.tipo === 'categoria'
            ? `La categoría 🗂️ *${command.category || 'Sin categoría'}*\n│  (a la que pertenece *.${command.name}*)`
            : `El comando ⛔ *.${command.name}*`;
        return sock.sendMessage(
          from,
          {
            text:
              `╭─❖ 🚫 *DESHABILITADO* ❖─╮\n` +
              `│\n` +
              `│  ${que}\n` +
              `│  fue desactivado ${donde}\n` +
              `│  por el 👑 *Owner*.\n` +
              `│\n` +
              `╰──────────────────────╯`,
          },
          { quoted: msg }
        );
      }
    }

    if (hayRestriccion() && command.name !== 'menu' && !isOwner(msg)) {
      const numeroReal = normalizeNumber(await resolverId(sock, sender));
      if (necesitaSuscripcion(senderNumber, getSenderNumber(msg), numeroReal)) {
        return sock.sendMessage(from, { text: MENSAJE_SUSCRIPCION }, { quoted: msg });
      }
    }

    if (
      isGronlyOn() &&
      !from.endsWith('@g.us') &&
      command.name !== 'gronly' &&
      !isOwner(msg)
    ) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ 👥🔒 *𝑺𝑶𝑳𝑶 𝑮𝑹𝑼𝑷𝑶𝑺* 🔒👥 ❖─╮
│
│  🚫 Este bot solo funciona
│  dentro de 👥 *grupos* por ahora.
│
│  💬 Los chats privados están
│  desactivados temporalmente.
│
╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    comandosUsados++;
    if (comandosUsados >= LIMITE_QUEJA) {
      comandosUsados = 0;
      try {
        await mandarQueja(sock, from);
      } catch (error) {
        console.error('❌ No se pudo mandar el mensaje de queja:', error);
      }
    }

    if (
      from.endsWith('@g.us') &&
      command.name !== 'disable' &&
      command.name !== 'enable' &&
      getDisabledCommands().includes(command.name)
    ) {
      return sock.sendMessage(
        from,
        {
          text:
            `╭─❖ 🚫 *COMANDO DESHABILITADO* ❖─╮\n` +
            `│\n` +
            `│  El comando ⛔ *.${command.name}*\n` +
            `│  fue desactivado en este grupo.\n` +
            `│\n` +
            `│  📌 Un admin puede reactivarlo\n` +
            `│  con *.enable ${command.name}*\n` +
            `│\n` +
            `╰──────────────────────╯`,
        },
        { quoted: msg }
      );
    }

    if (from.endsWith('@g.us') && isAdminModeOn(from) && !isOwner(msg)) {
      const esAdmin = await isGroupAdmin(sock, from, sender);
      if (!esAdmin) {
        return sock.sendMessage(
          from,
          {
            text:
              `╭─❖ 🔒 *SOLO ADMINS* ❖─╮\n` +
              `│\n` +
              `│  El 🛡️ *modo admin* está\n` +
              `│  activo en este grupo.\n` +
              `│\n` +
              `│  Solo los 👮 *admins* pueden\n` +
              `│  usar el bot por ahora.\n` +
              `│\n` +
              `╰──────────────────────╯`,
          },
          { quoted: msg }
        );
      }
    }

    if (from.endsWith('@g.us') && command.bloqueaIgnorados) {
      const objetivo = obtenerObjetivo(msg);
      if (objetivo && estaIgnorado(from, objetivo)) {
        return sock.sendMessage(
          from,
          { text: '👻 Esa persona no puede ser objetivo de este comando.' },
          { quoted: msg }
        );
      }
    }

    try {
      const sockConQuote = withQuote(sock, msg);
      const tEjecucion = Date.now();
      await command.execute(sockConQuote, msg, args, from, commands);
      if (TIMING) {
        console.log(
          `⏱️ .${command.name} | llegada ~${retrasoLlegada}ms | ` +
          `preparación ${tEjecucion - t0}ms | ejecución ${Date.now() - tEjecucion}ms`
        );
      }
    } catch (error) {
      console.error(`❌ Error ejecutando el comando "${commandName}":`, error);
      await sock.sendMessage(from, { text: '⚠️ Ocurrió un error al ejecutar el comando.' });
    }
  }

  sock.ev.on('messages.upsert', ({ messages, type }) => {
    if (type !== 'notify' && type !== 'append') return;
    for (const msg of messages) {
      procesarMensaje(msg, type).catch((err) =>
        console.error('❌ Error procesando mensaje:', err)
      );
    }
  });
}