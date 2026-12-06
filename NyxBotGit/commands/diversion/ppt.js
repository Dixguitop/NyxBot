const opciones = ['piedra', 'papel', 'tijera'];
const emojis = { piedra: '🪨', papel: '📄', tijera: '✂️' };

const frasesEspera = [
  'La tensión se puede cortar con papel... o con tijera 🤔',
  'Nadie sabe qué hay en la mente del rival 🧠',
  'El destino ya está decidido, solo falta revelarlo ✨',
];

const duelos = new Map();
const TIEMPO_LIMITE_MS = 2 * 60 * 1000;

function ganador(a, b) {
  if (a === b) return 'empate';
  const gana = { piedra: 'tijera', papel: 'piedra', tijera: 'papel' };
  return gana[a] === b ? 'a' : 'b';
}

function limpiarDuelo(duelo) {
  duelos.delete(duelo.challengerJid);
  duelos.delete(duelo.opponentJid);
  clearTimeout(duelo.timeout);
}

function numero(jid) {
  return jid.split('@')[0];
}

function azar(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

export default {
  name: 'ppt',
  category: 'Diversión',
  description: 'Reta a otro usuario a piedra, papel o tijera (elección privada)',
  execute: async (sock, msg, args) => {
    const remoteJid = msg.key.remoteJid;
    const esGrupo = remoteJid.endsWith('@g.us');

    if (esGrupo) {
      const challengerJid = msg.key.participant || remoteJid;
      const mencionados = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];

      if (mencionados.length !== 1) {
        return sock.sendMessage(remoteJid, {
          text:
`┌─────────────────────────────┐
│   ⚠️ 𝙐𝙎𝙊 𝙄𝙉𝘾𝙊𝙍𝙍𝙀𝘾𝙏𝙊 ⚠️
└─────────────────────────────┘

  🪨 　 📄 　 ✂️
  ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔
  Etiqueta a un rival digno
  para invocar el duelo.

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
✎ 𝘂𝘀𝗼: .ppt @usuario
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈`
        });
      }

      const opponentJid = mencionados[0];

      if (opponentJid === challengerJid) {
        return sock.sendMessage(remoteJid, {
          text:
`┌─────────────────────────────┐
│   🪞 𝙋𝘼𝙍𝘼𝘿𝙊𝙅𝘼 𝙀𝙓𝙄𝙎𝙏𝙀𝙉𝘾𝙄𝘼𝙇 🪞
└─────────────────────────────┘
No puedes retarte a ti mismo...
ni tu reflejo aceptaría. 👤↔️👤`
        });
      }

      if (duelos.has(challengerJid) || duelos.has(opponentJid)) {
        return sock.sendMessage(remoteJid, {
          text:
`┌─────────────────────────────┐
│   ⏳ 𝘿𝙐𝙀𝙇𝙊 𝙀𝙉 𝘾𝙐𝙍𝙎𝙊 ⏳
└─────────────────────────────┘
Uno de los dos ya tiene un
duelo pendiente. Termínenlo
o esperen a que expire. 🕐`
        });
      }

      const duelo = {
        groupJid: remoteJid,
        challengerJid,
        opponentJid,
        choices: {},
      };

      duelo.timeout = setTimeout(() => {
        if (duelos.has(challengerJid)) {
          limpiarDuelo(duelo);
          sock.sendMessage(remoteJid, {
            text:
`╔═══════════════════════════╗
║   ⌛💀 𝘿𝙐𝙀𝙇𝙊 𝘾𝘼𝘿𝘾𝘼𝘿𝘼𝘿𝙊 💀⌛   ║
╚═══════════════════════════╝

@${numero(challengerJid)} y @${numero(opponentJid)}
dejaron que el tiempo corriera...

⚔️ El honor queda sin resolver ⚔️`,
            mentions: [challengerJid, opponentJid]
          });
        }
      }, TIEMPO_LIMITE_MS);

      duelos.set(challengerJid, duelo);
      duelos.set(opponentJid, duelo);

      return sock.sendMessage(remoteJid, {
        text:
`╔═════════════════════════════════╗
║  ⚔️〔 𝙍𝙀𝙏𝙊 𝘿𝙀 𝙃𝙊𝙉𝙊𝙍: 𝙋𝙋𝙏 〕⚔️  ║
╚═════════════════════════════════╝
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

　　　  🥊 𝗘𝗡 𝗘𝗦𝗧𝗘 𝗥𝗜𝗡𝗖𝗢́𝗡 🥊

　　 👤 @${numero(challengerJid)}
　　　　　 desafía a
　　 👤 @${numero(opponentJid)}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
┌─── 📩 𝙄𝙉𝙎𝙏𝙍𝙐𝘾𝘾𝙄𝙊𝙉𝙀𝙎 ───┐
│
│  Envíenme su jugada
│  𝗣𝗢𝗥 𝗣𝗥𝗜𝗩𝗔𝗗𝗢 (no aquí):
│
│    🪨  .ppt piedra
│    📄  .ppt papel
│    ✂️  .ppt tijera
│
│  🔒 𝗦𝗲𝗰𝗿𝗲𝘁𝗼 𝗴𝗮𝗿𝗮𝗻𝘁𝗶𝘇𝗮𝗱𝗼
│  Nadie ve tu elección
│  hasta que ambos elijan.
│
│  ⏱️ Tienen 2 minutos
│  antes de que el duelo
│  se desvanezca...
│
└──────────────────────────┘
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`,
        mentions: [challengerJid, opponentJid]
      });
    }

    const senderJid = remoteJid;
    const elegido = args[0]?.toLowerCase();

    const duelo = duelos.get(senderJid);

    if (!duelo) {
      return sock.sendMessage(senderJid, {
        text:
`┌─────────────────────────────┐
│   🚫 𝙎𝙄𝙉 𝘿𝙐𝙀𝙇𝙊 𝘼𝘾𝙏𝙄𝙑𝙊 🚫
└─────────────────────────────┘
No tienes ningún reto pendiente.
Pide que te reten con:

　✎ .ppt @usuario 　(en el grupo)`
      });
    }

    if (!opciones.includes(elegido)) {
      return sock.sendMessage(senderJid, {
        text:
`┌─────────────────────────────┐
│   🪨📄✂️ 𝙀𝙇𝙄𝙂𝙀 𝘽𝙄𝙀𝙉
└─────────────────────────────┘
　🪨  .ppt piedra
　📄  .ppt papel
　✂️  .ppt tijera`
      });
    }

    if (duelo.choices[senderJid]) {
      return sock.sendMessage(senderJid, {
        text:
`┌─────────────────────────────┐
│   ✅ 𝙔𝘼 𝙀𝙇𝙀𝙂𝙄𝙎𝙏𝙀
└─────────────────────────────┘
Tu jugada ya quedó sellada
en la sombra. 🕶️ Espera a
que tu rival se decida...`
      });
    }

    duelo.choices[senderJid] = elegido;
    await sock.sendMessage(senderJid, {
      text:
`╔═══════════════════════════╗
║   🔒 𝙅𝙐𝙂𝘼𝘿𝘼 𝙎𝙀𝙇𝙇𝘼𝘿𝘼 🔒   ║
╚═══════════════════════════╝

${emojis[elegido]}  Elegiste: *${elegido}*

Tu decisión ha sido guardada
en absoluto secreto.

💭 ${azar(frasesEspera)}
⏳ Esperando al rival...`
    });

    const { challengerJid, opponentJid, groupJid } = duelo;
    if (!duelo.choices[challengerJid] || !duelo.choices[opponentJid]) return;

    const eleccionChallenger = duelo.choices[challengerJid];
    const eleccionOpponent = duelo.choices[opponentJid];
    const resultado = ganador(eleccionChallenger, eleccionOpponent);
    limpiarDuelo(duelo);

    let veredicto;
    if (resultado === 'empate') {
      veredicto =
`╔═══════════════════════════╗
║   🤝✨ 𝙀𝙈𝙋𝘼𝙏𝙀 ✨🤝   ║
╚═══════════════════════════╝
　　 Grandes mentes...
　　 piensan igual 🧠🧠`;
    } else {
      const ganadorJid = resultado === 'a' ? challengerJid : opponentJid;
      const perdedorJid = resultado === 'a' ? opponentJid : challengerJid;
      veredicto =
`╔═══════════════════════════╗
║  👑🏆 ¡𝙏𝙀𝙉𝙀𝙈𝙊𝙎 𝙂𝘼𝙉𝘼𝘿𝙊𝙍! 🏆👑  ║
╚═══════════════════════════╝

　　　　   ✨ @${numero(ganadorJid)} ✨
　　　  se corona vencedor/a

　　 😵 @${numero(perdedorJid)} cae
　　　　　  derrotado/a`;
    }

    const texto =
`╔═════════════════════════════════╗
║ ⚔️〔 𝙍𝙀𝙎𝙐𝙇𝙏𝘼𝘿𝙊 𝘿𝙀𝙇 𝘿𝙐𝙀𝙇𝙊 〕⚔️ ║
╚═════════════════════════════════╝
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

　👤 @${numero(challengerJid)}　　🆚　　@${numero(opponentJid)} 👤

　　${emojis[eleccionChallenger]}
　  *${eleccionChallenger}*　　　　　　*${eleccionOpponent}*
　　　　　　　　　　　　${emojis[eleccionOpponent]}

　　　　　⚡ ¡𝙍𝙀𝙑𝙀𝙇𝘼𝘿𝙊! ⚡

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

${veredicto}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

    await sock.sendMessage(groupJid, { text: texto, mentions: [challengerJid, opponentJid] });
  }
};