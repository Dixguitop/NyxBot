const acertijos = [
  { pregunta: 'Doy luz de día y me escondo de noche, ¿qué soy?', respuesta: 'el sol' },
  { pregunta: 'Brillo de noche y cambio de forma cada mes.', respuesta: 'la luna' },
  { pregunta: 'Somos miles y brillamos en el cielo oscuro.', respuesta: 'las estrellas' },
  { pregunta: 'Soy salada, enorme y llena de peces.', respuesta: 'el mar' },
  { pregunta: 'Corro entre montañas y nunca me canso.', respuesta: 'el rio' },
  { pregunta: 'Soy alta, de piedra, y a veces tengo nieve en la punta.', respuesta: 'la montana' },
  { pregunta: 'Tengo hojas, ramas y raíces, pero no camino.', respuesta: 'el arbol' },
  { pregunta: 'Muevo las hojas sin tocarlas y no se me puede ver.', respuesta: 'el viento' },
  { pregunta: 'Caigo del cielo y mojo la tierra.', respuesta: 'la lluvia' },
  { pregunta: 'Soy blanca, fría, y cubro el suelo en invierno.', respuesta: 'la nieve' },
  { pregunta: 'Doy calor y luz, pero si me tocas, quemo.', respuesta: 'el fuego' },
  { pregunta: 'Soy agua congelada y me derrito con el calor.', respuesta: 'el hielo' },
  { pregunta: 'Te muestro tal como eres, pero no soy una foto.', respuesta: 'el espejo' },
  { pregunta: 'Te sigo todo el día pero desaparezco de noche.', respuesta: 'la sombra' },
  { pregunta: 'Tengo manecillas y marco las horas.', respuesta: 'el reloj' },
  { pregunta: 'Abro puertas pero no tengo manos.', respuesta: 'la llave' },
  { pregunta: 'Me abres y me cierras, y separo dos cuartos.', respuesta: 'la puerta' },
  { pregunta: 'Dejo entrar la luz pero no el viento si estoy cerrada.', respuesta: 'la ventana' },
  { pregunta: 'Tengo muchas hojas pero no soy un árbol, y cuento historias.', respuesta: 'el libro' },
  { pregunta: 'Escribo con mi punta y me gasto poco a poco.', respuesta: 'el lapiz' },
  { pregunta: 'Tengo dos filos y corto el papel.', respuesta: 'las tijeras' },
  { pregunta: 'Soy delgada, tengo un ojo y ayudo a coser.', respuesta: 'la aguja' },
  { pregunta: 'Soy delgado, largo, y me enredo fácilmente.', respuesta: 'el hilo' },
  { pregunta: 'Soy pequeño y redondo, y cierro tu camisa.', respuesta: 'el boton' },
  { pregunta: 'Protejo tus pies cuando caminas por la calle.', respuesta: 'el zapato' },
  { pregunta: 'Me abres cuando llueve para no mojarte.', respuesta: 'el paraguas' },
  { pregunta: 'Doy luz pequeña y me derrito mientras ilumino.', respuesta: 'la vela' },
  { pregunta: 'Tengo cuatro patas y te sientas en mí.', respuesta: 'la silla' },
  { pregunta: 'Tengo cuatro patas pero no camino, y en mí comes.', respuesta: 'la mesa' },
  { pregunta: 'Me acuestas en mí cada noche para dormir.', respuesta: 'la cama' },
  { pregunta: 'Soy suave y sostengo tu cabeza mientras duermes.', respuesta: 'la almohada' },
  { pregunta: 'Hago espuma y te limpio las manos.', respuesta: 'el jabon' },
  { pregunta: 'Me usas para secarte después de bañarte.', respuesta: 'la toalla' },
  { pregunta: 'Tengo dientes pero no como, y ordeno tu cabello.', respuesta: 'el peine' },
  { pregunta: 'Tengo cerdas y limpio tus dientes cada día.', respuesta: 'el cepillo de dientes' },
  { pregunta: 'Soy blanco por dentro, la gallina me pone.', respuesta: 'el huevo' },
  { pregunta: 'Me hacen con harina y me comes en el desayuno.', respuesta: 'el pan' },
  { pregunta: 'Soy blanca, doy sabor, y en exceso hago daño.', respuesta: 'la sal' },
  { pregunta: 'Soy dulce, blanca, y endulzo tu café.', respuesta: 'el azucar' },
  { pregunta: 'Soy oscuro, caliente, y te despierto en la mañana.', respuesta: 'el cafe' },
  { pregunta: 'Soy blanca, la vaca me da, y acompaño el cereal.', respuesta: 'la leche' },
  { pregunta: 'Me hacen de leche y soy amarillo o blanco.', respuesta: 'el queso' },
  { pregunta: 'Soy roja o verde, crujiente, y cuelgo del árbol.', respuesta: 'la manzana' },
  { pregunta: 'Soy amarillo, curvo, y los monos me comen.', respuesta: 'el platano' },
  { pregunta: 'Soy naranja por fuera y por dentro también.', respuesta: 'la naranja' },
  { pregunta: 'Soy verde por fuera, roja por dentro, y tengo semillas negras.', respuesta: 'la sandia' },
  { pregunta: 'Maúllo, cazo ratones, y duermo casi todo el día.', respuesta: 'el gato' },
  { pregunta: 'Ladro, muevo la cola, y soy el mejor amigo del humano.', respuesta: 'el perro' },
  { pregunta: 'Nado en el agua y respiro con branquias.', respuesta: 'el pez' },
  { pregunta: 'Hago miel y pico si me molestas.', respuesta: 'la abeja' },
];

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, '')
    .trim();
}

function respuestaEsCorrecta(respuestaUsuario, respuestaCorrecta) {
  const a = normalizar(respuestaUsuario);
  const b = normalizar(respuestaCorrecta);
  return a.includes(b) || b.includes(a);
}

export default {
  name: 'acertijo',
  category: 'Diversión',
  description: '『 🕯️』Te reta con un acertijo misterioso, ¡responde en el chat!',
  execute: async (sock, msg) => {
    const from = msg.key.remoteJid;
    const acertijo = acertijos[Math.floor(Math.random() * acertijos.length)];

    await sock.sendMessage(from, {
      text:
`╭─❰ 🕯️ 𝗨𝗡 𝗘𝗡𝗜𝗚𝗠𝗔 𝗦𝗨𝗥𝗚𝗘 ❱──╮
│
│  De entre las sombras,
│  una voz susurra...
│
│  🔮 *"${acertijo.pregunta}"*
│
│  ⏳ Tienes *30 segundos*
│  para descifrarlo...
│
╰──────────────⧫`
    });

    const listener = async ({ messages, type }) => {
      if (type !== 'notify') return;
      const respuestaMsg = messages[0];
      if (!respuestaMsg.message || respuestaMsg.key.remoteJid !== from) return;
      if (respuestaMsg.key.fromMe) return;

      const texto =
        respuestaMsg.message.conversation ||
        respuestaMsg.message.extendedTextMessage?.text ||
        '';

      if (!texto) return;

      if (respuestaEsCorrecta(texto, acertijo.respuesta)) {
        sock.ev.off('messages.upsert', listener);
        clearTimeout(timeout);
        const quienRespondio = respuestaMsg.key.participant || respuestaMsg.key.remoteJid;
        await sock.sendMessage(from, {
          text:
`╭───❰ ✨ ¡ENIGMA REVELADO! ❱───╮
│
│  @${quienRespondio.split('@')[0]} logró ver
│  a través de las sombras...
│
│  🕯️ La respuesta era:
│  ▸ *${acertijo.respuesta}*
│
╰──────────────⧫`,
          mentions: [quienRespondio]
        });
      }
    };

    sock.ev.on('messages.upsert', listener);

    const timeout = setTimeout(async () => {
      sock.ev.off('messages.upsert', listener);
      await sock.sendMessage(from, {
        text:
`╭─❰ ⏳ EL TIEMPO SE AGOTÓ ❱──╮
│
│  El enigma vuelve a las
│  sombras sin ser resuelto...
│
│  🕯️ La respuesta era:
│  ▸ *${acertijo.respuesta}*
│
╰──────────────⧫`
      });
    }, 30000);
  }
};