import { completar } from '../../lib/ia/proveedores.js';
import { ultimosMensajes } from '../../lib/ia/memoria.js';
import { aWhatsApp, enviarLargo, mensajeObjetivo, revisarCooldown, textoDeMensaje } from '../../lib/ia/util.js';

import { marco } from '../../utils/diseno.js';
export default {
  name: 'resumir',
  aliases: ['resumen', 'tldr', 'summary'],
  category: 'Inteligencia Artificial',
  description: 'Resume los últimos mensajes del grupo (.resumir 50) o un texto al que respondas',
  async execute(sock, msg, args, from) {
    const sender = msg.key.participant || from;
    const { citado } = mensajeObjetivo(msg);
    const textoCitado = textoDeMensaje(citado).trim();

    let contenido;
    let titulo;
    if (textoCitado) {
      contenido = textoCitado.slice(0, 12000);
      titulo = 'del mensaje';
    } else {
      if (!from.endsWith('@g.us')) {
        return sock.sendMessage(from, { text: marco('❗', 'FALTA ALGO', 'Responde a un texto con *.resumir* para resumirlo. En grupos también resumo los últimos mensajes.') });
      }
      const n = Math.min(300, Math.max(10, parseInt(args[0]) || 100));
      const mensajes = ultimosMensajes(from, n);
      if (mensajes.length < 5) {
        return sock.sendMessage(from, {
          text: `╭─❖ 📝 *RESUMIR* ❖─╮\n│\n│  Aún no tengo suficientes\n│  mensajes de este grupo.\n│\n│  ℹ️ Solo guardo lo que se escribe\n│  mientras estoy conectado.\n│\n╰──────────────────────╯`,
        });
      }
      contenido = mensajes.map((m) => `${m.n}: ${m.t}`).join('\n').slice(-14000);
      titulo = `de los últimos ${mensajes.length} mensajes`;
    }

    const espera = revisarCooldown(`${from}|${sender}`);
    if (espera) return sock.sendMessage(from, { text: marco('⏳', 'ESPERA', `Espera ${espera}s.`) });

    await sock.sendMessage(from, { react: { text: '📝', key: msg.key } });
    try {
      const { texto } = await completar(
        [
          {
            role: 'system',
            content:
              'Resume la conversación o texto en español con formato WhatsApp. Estructura: una frase de contexto, ' +
              'luego los puntos principales en viñetas cortas (•), y al final decisiones o pendientes si los hay. ' +
              'Menciona quién dijo qué solo cuando importe. Sé breve (máx. 200 palabras). No inventes nada.',
          },
          { role: 'user', content: contenido },
        ],
        { temperature: 0.3, maxTokens: 1500 }
      );
      await enviarLargo(sock, from, `📝 *RESUMEN ${titulo.toUpperCase()}*\n\n${aWhatsApp(texto)}`);
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('Error en .resumir:', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No pude generar el resumen ahora. Intenta de nuevo.') });
    }
  },
};
