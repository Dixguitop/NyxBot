import { marco } from '../../utils/diseno.js';
const mensajes = [
    'Hoy es tu día de suerte, aprovéchalo 🍀',
    'Cuidado, podrías tener un mal día.',
    'La suerte está de tu lado.',
    'Mejor no arriesgues nada hoy.',
    'Todo va a salir bien, confía.',
    'Hoy podrías encontrarte algo inesperado (bueno o malo).',
  ];
  
  export default {
    name: 'suerte',
    category: 'Diversión',
    description: 'Muestra la suerte de un miembro para hoy',
    execute: async (sock, msg) => {
      const sender = msg.key.participant || msg.key.remoteJid;
      const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
      const quoted = msg.message?.extendedTextMessage?.contextInfo?.participant;
      const target = mentioned?.[0] || quoted || sender;
  
      const targetName = '@' + target.split('@')[0];
      const porcentaje = Math.floor(Math.random() * 101);
      const mensaje = mensajes[Math.floor(Math.random() * mensajes.length)];
  
      await sock.sendMessage(msg.key.remoteJid, {
        text: marco('🔮', 'SUERTE', `Suerte de ${targetName}: *${porcentaje}%*\n_${mensaje}_`),
        mentions: [target]
      });
    }
  };