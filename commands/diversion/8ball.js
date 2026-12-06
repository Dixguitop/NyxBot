const respuestas = [
  { texto: 'Sí, definitivamente.', tipo: 'positiva' },
  { texto: 'Es cierto.', tipo: 'positiva' },
  { texto: 'Sin duda.', tipo: 'positiva' },
  { texto: 'Sí, puedes confiar en ello.', tipo: 'positiva' },
  { texto: 'Como yo lo veo, sí.', tipo: 'positiva' },
  { texto: 'Muy probablemente.', tipo: 'positiva' },
  { texto: 'Buenas perspectivas.', tipo: 'positiva' },
  { texto: 'Las señales apuntan a que sí.', tipo: 'positiva' },
  { texto: 'Respuesta incierta, intenta de nuevo.', tipo: 'neutral' },
  { texto: 'Pregunta después.', tipo: 'neutral' },
  { texto: 'Mejor no te digo ahora.', tipo: 'neutral' },
  { texto: 'No puedo predecirlo.', tipo: 'neutral' },
  { texto: 'Concéntrate y pregunta otra vez.', tipo: 'neutral' },
  { texto: 'No cuentes con ello.', tipo: 'negativa' },
  { texto: 'Mi respuesta es no.', tipo: 'negativa' },
  { texto: 'Mis fuentes dicen que no.', tipo: 'negativa' },
  { texto: 'Las perspectivas no son buenas.', tipo: 'negativa' },
  { texto: 'Muy dudoso.', tipo: 'negativa' },
  { texto: 'Probablemente no.', tipo: 'negativa' },
  { texto: 'No lo creo.', tipo: 'negativa' },
];

const ICONOS = {
  positiva: '🟢',
  neutral: '🟡',
  negativa: '🔴',
};

export default {
  name: '8ball',
  category: 'Diversión',
  description: '『 🎱 』Hazle una pregunta a la bola 8 mágica',
  execute: async (sock, msg, args) => {
    if (!args.length) {
      return sock.sendMessage(msg.key.remoteJid, {
        text:
`▓▓▓▓▓▓ 𓆩 🎱 𓆪 ▓▓▓▓▓▓
⟨ ORÁCULO.SYS ⟩

⚠ Falta la consulta.

▸ Sintaxis:
  *.8ball ¿me irá bien hoy?*
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓`
      });
    }

    const pregunta = args.join(' ');
    const resp = respuestas[Math.floor(Math.random() * respuestas.length)];
    const icono = ICONOS[resp.tipo];

    await sock.sendMessage(msg.key.remoteJid, {
      text:
`▓▓▓▓▓▓ 𓆩 🎱 𓆪 ▓▓▓▓▓▓
⟨ ORÁCULO.SYS ONLINE ⟩
░░░░░░░░░░░░░░░░░░░░

▸ Consulta:
  "${pregunta}"

▸ Procesando... ⚡
▸ Analizando destino... 🔮

░░░░░░░░░░░░░░░░░░░░
${icono} *${resp.texto}*
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓`
    });
  }
};