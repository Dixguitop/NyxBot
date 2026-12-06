import { aSansNegrita, aSansCursiva } from '../../utils/fancyText.js';

const mensajes = [
  { min: 0, max: 20, texto: 'Mejor ni lo intenten... 💀' },
  { min: 21, max: 40, texto: 'Hay algo, pero falta mucho.' },
  { min: 41, max: 60, texto: 'Podría funcionar si le echan ganas.' },
  { min: 61, max: 80, texto: '¡Hacen buena pareja! 💕' },
  { min: 81, max: 100, texto: '¡Están destinados a estar juntos! 💘' },
];

function barraCompatibilidad(porcentaje) {
  const totalBloques = 10;
  const llenos = Math.round((porcentaje / 100) * totalBloques);
  const vacios = totalBloques - llenos;
  return '💗'.repeat(llenos) + '🤍'.repeat(vacios);
}

function emojiVeredicto(porcentaje) {
  if (porcentaje <= 20) return '💀';
  if (porcentaje <= 40) return '😬';
  if (porcentaje <= 60) return '🤔';
  if (porcentaje <= 80) return '💕';
  return '💘';
}

export default {
  name: 'ship',
  category: 'Diversión',
  description: 'Shipea a un miembro con alguien aleatorio del grupo',
  execute: async (sock, msg) => {
    const remoteJid = msg.key.remoteJid;

    if (!remoteJid.endsWith('@g.us')) {
      return sock.sendMessage(remoteJid, {
        text:
`┌─❖ ❗ ${aSansNegrita('SOLO EN GRUPOS')} ❖─┐
│
│  💌 Este comando solo funciona
│     dentro de un grupo.
│
└──────────────────────┘`,
      });
    }

    const sender = msg.key.participant || remoteJid;
    const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
    const target = mentioned?.[0] || quoted || sender;

    const groupMetadata = await sock.groupMetadata(remoteJid);
    const participantes = groupMetadata.participants
      .map(p => p.id)
      .filter(id => id !== target);

    if (participantes.length === 0) {
      return sock.sendMessage(remoteJid, {
        text:
`┌─❖ ❌ ${aSansNegrita('SIN CANDIDATOS')} ❖─┐
│
│  🥀 No hay suficientes miembros
│     en el grupo para shipear.
│
└──────────────────────┘`,
      });
    }

    const pareja = participantes[Math.floor(Math.random() * participantes.length)];
    const porcentaje = Math.floor(Math.random() * 101);
    const mensaje = mensajes.find(m => porcentaje >= m.min && porcentaje <= m.max).texto;

    const targetName = '@' + target.split('@')[0];
    const parejaName = '@' + pareja.split('@')[0];

    const barra = barraCompatibilidad(porcentaje);
    const veredicto = emojiVeredicto(porcentaje);

    await sock.sendMessage(remoteJid, {
      text:
`❀°• ${aSansNegrita('SHIP DEL DÍA')} •°❀
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

　　 ${targetName}
　　　 💞
　　 ${parejaName}

┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
💌 ${aSansNegrita('Compatibilidad')}: ${porcentaje}%
${barra}
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈

${veredicto}  ${aSansCursiva(mensaje)}  ${veredicto}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
❀｡•*✿ *° 　 °* ✿*•｡❀`,
      mentions: [target, pareja]
    });
  }
};