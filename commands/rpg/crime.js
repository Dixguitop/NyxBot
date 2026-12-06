import {
  getUsuario,
  agregarMonedas,
  agregarXp,
  ponerCooldown,
  obtenerCooldown,
  formatearTiempoRestante,
  factorEfecto,
  tieneSuerteAbsoluta,
} from '../../database/rpgDatabase.js';

import { resolverId } from '../../utils/resolverId.js';
import { elegirClaveConSuerte } from '../../database/suerte.js';
import { marcoRpg } from '../../utils/diseno.js';

const COOLDOWN_MS = 60 * 60 * 1000;

const CATEGORIAS = {
  normal: {
    nombre: '🟢 NORMAL',
    probabilidad: 50,
    exito: 0.85,
    monedas: [5000, 20000],
    xp: [100000, 300000],
    multa: 2000,
    condenaMinMeses: 1,
    condenaMaxMeses: 6,
    crimenes: [
      '🍬 Robar un caramelo de la tienda',
      '🪑 Rayar una banca del parque',
      '🎬 Colarte al cine sin pagar',
      '🚲 Robar una bicicleta sin candado',
      '🚱 Orinar en la vía pública',
      '🍎 Robar frutas del mercado',
      '📝 Hacer trampa en un examen',
      '🥪 Robarle el almuerzo a un compañero',
      '🎨 Pintar grafiti en un muro',
      '🧢 Robar una gorra en el centro comercial',
      '🚌 Saltarte el torniquete del bus',
      '🔌 Robar un cargador de celular',
      '🎟️ Vender boletos falsos de rifa',
      '💵 Robar propinas de una mesa',
      '🎉 Colarte a una fiesta sin invitación',
      '☔ Robar un paraguas ajeno',
      '📞 Hacer una llamada de broma a emergencias',
      '🍭 Robar dulces de una piñata',
      '🅿️ Estacionarte en lugar de discapacitados',
      '📖 Robar una revista de la sala de espera',
      '📚 Copiar tarea y venderla',
      '🌷 Robar flores de un jardín ajeno',
      '🃏 Hacer trampa en las cartas',
      '📺 Robar un control remoto de un bar',
      '🗑️ Tirar basura en zona prohibida',
      '🏷️ Robar un letrero de "se vende"',
      '🎸 Colarte al concierto por la puerta trasera',
      '🍫 Robar snacks de la máquina expendedora',
      '🚻 Grafitear un baño público',
      '⚽ Robar un balón de fútbol del parque',
    ],
  },

  medio: {
    nombre: '🟡 MEDIO',
    probabilidad: 32,
    exito: 0.70,
    monedas: [2000000, 8000000],
    xp: [4000000, 10000000],
    multa: 100000,
    condenaMinMeses: 12,
    condenaMaxMeses: 60,
    crimenes: [
      '📱 Robar un celular en el bus',
      '🛍️ Vender productos pirata',
      '✍️ Falsificar una firma',
      '👕 Robar en una tienda de ropa',
      '💻 Hackear una cuenta de redes sociales',
      '🚵 Robar una bicicleta de montaña',
      '🎫 Estafar con una rifa falsa',
      '🔧 Robar herramientas de un taller',
      '✈️ Vender boletos de avión falsos',
      '🏋️ Clonar una tarjeta de gimnasio',
      '📺 Robar un televisor de una casa',
      '🕵️ Sobornar a un inspector',
      '🚚 Robar mercancía de un camión',
      '🪪 Falsificar un carnet estudiantil',
      '💊 Robar en una farmacia',
      '⏳ Vender medicamentos vencidos',
      '⚡ Robar el cableado de cobre de un poste',
      '🌐 Estafar por internet con productos falsos',
      '🛸 Robar un dron',
      '😨 Extorsionar a un vecino',
      '🔩 Robar en una ferretería',
      '🧾 Falsificar boletas de venta',
      '⛽ Robar combustible de un vehículo',
      '🎪 Vender entradas falsas a un evento',
      '🔊 Robar equipo de sonido de un bar',
      '📶 Hackear una wifi ajena para vender acceso',
      '🍬 Robar un cajero de dulces automático',
      '💉 Falsificar una receta médica',
      '🖥️ Robar en una tienda de electrónicos pequeños',
      '🎮 Vender copias falsificadas de videojuegos',
    ],
  },

  grave: {
    nombre: '🟠 GRAVE',
    probabilidad: 16.95,
    exito: 0.55,
    monedas: [8000000, 30000000],
    xp: [15000000, 40000000],
    multa: 4000000,
    condenaMinMeses: 60,
    condenaMaxMeses: 300,
    crimenes: [
      '💍 Asaltar una joyería',
      '🏦 Robar un banco pequeño',
      '🚗 Secuestrar un vehículo (carjacking)',
      '💊 Traficar drogas en pequeña escala',
      '🚛 Robar un camión de carga completo',
      '💵 Falsificar dinero',
      '💱 Asaltar una casa de cambio',
      '🔫 Robar armas de una armería',
      '😱 Extorsionar a un comerciante',
      '🤵 Secuestrar exprés a un empresario',
      '📦 Robar un cargamento de electrónicos',
      '🚐 Asaltar un furgón blindado (intento fallido)',
      '🔫 Traficar armas de fuego',
      '🧑‍💻 Robar identidad y vaciar cuentas bancarias',
      '🏚️ Asaltar una casa de empeño',
      '🛥️ Robar un yate pequeño',
      '🚧 Contrabandear mercancía por la frontera',
      '🚆 Asaltar un tren de carga',
      '🏭 Robar un almacén completo',
      '🛂 Falsificar pasaportes',
      '⛽ Asaltar a mano armada una gasolinera',
      '🚐 Robar un vehículo blindado de valores',
      '🚗 Traficar con partes de autos robados',
      '🎰 Asaltar una casa de apuestas',
      '🥇 Robar un cargamento de oro',
      '🏢 Extorsión a gran escala a un negocio',
      '🏦 Asaltar una sucursal bancaria',
      '🖼️ Robar una obra de arte de una galería',
      '🗂️ Traficar información confidencial de una empresa',
      '🎲 Asaltar un casino pequeño',
    ],
  },

  muy_grave: {
    nombre: '🔴 MUY GRAVE',
    probabilidad: 1,
    exito: 0.35,
    monedas: [10000000, 100000000],
    xp: [800000000, 2000000000],
    multa: 200000000,
    condenaMinPerpetuas: 1,
    condenaMaxPerpetuas: 10,
    crimenes: [
      '🏛️ Asaltar el Banco Central',
      '👑 Liderar un cartel de narcotráfico',
      '🕴️ Secuestrar a un político',
      '💣 Robar un banco internacional con explosivos',
      '🪖 Orquestar un golpe a una base militar',
      '✈️ Robar un avión de carga con oro',
      '🔪 Asesinar a un testigo protegido',
      '⛓️ Liderar una red de trata de personas',
      '🧨 Volar una bóveda bancaria con dinamita',
      '🚚 Robar el furgón blindado de la Reserva Federal',
      '🚂 Secuestrar un tren cargado de lingotes de oro',
      '🏰 Asaltar la casa de un magnate',
      '🖼️ Liderar un atraco a un museo nacional',
      '🛰️ Robar los planos de un satélite militar',
      '📈 Ejecutar un golpe a mano armada en la bolsa de valores',
      '🚢 Secuestrar un buque de carga en altamar',
      '🔫 Robar el arsenal de un cuartel',
      '🚔 Orquestar una fuga masiva de una prisión',
      '💎 Asaltar un tren blindado de diamantes',
      '🛫 Liderar un asalto a un aeropuerto internacional',
      '🖥️ Robar los servidores de un banco central',
      '🤵 Secuestrar a un embajador',
      '🔫 Asesinar a un capo rival',
      '💰 Robar la nómina completa de una multinacional',
      '🎰 Volar la caja fuerte de un casino de lujo',
      '⛓️ Liderar un motín armado en una prisión',
      '🚛 Robar un convoy militar de armamento pesado',
      '🏰 Asaltar la mansión de un narcotraficante rival',
      '🛬 Secuestrar un vuelo comercial',
      '💍 Orquestar el robo del siglo a una joyería real',
    ],
  },

  extremadamente_grave: {
    nombre: '🟣 EXTREMADAMENTE GRAVE',
    probabilidad: 0.05,
    exito: 0.15,
    monedas: [2000000000, 1000000000000],
    xp: [5000000000000, 15000000000000],
    multa: 10000000000000,
    condenaMinPerpetuas: 1000,
    condenaMaxPerpetuas: 10000,
    crimenes: [
      '🥇 Robar la Reserva de Oro Nacional',
      '🏛️ Derrocar un gobierno',
      '☢️ Robar los códigos nucleares',
      '🏦 Asaltar la bóveda de la Reserva Federal mundial',
      '⚔️ Liderar un golpe de estado',
      '🚢 Robar un submarino nuclear',
      '🕵️ Vender secretos de estado a otra nación',
      '☢️ Orquestar el robo de una ojiva nuclear',
      '⛪ Asaltar el Vaticano',
      '👑 Robar las joyas de la corona de un imperio',
      '🌐 Hackear el sistema financiero mundial',
      '🕴️ Secuestrar al presidente de una superpotencia',
      '👽 Robar el Área 51',
      '📉 Controlar el mercado bursátil mundial ilegalmente',
      '🏦 Asaltar la bóveda de Fort Knox',
      '☢️ Vender armas nucleares en el mercado negro',
      '💥 Orquestar una crisis económica global con fines de lucro',
      '🥇 Robar el oro de todos los bancos centrales del mundo',
      '🌍 Liderar una organización criminal transnacional que domina el planeta',
      '🏢 Asaltar la sede de la ONU',
      '🛸 Robar tecnología alienígena de un laboratorio secreto',
      '🗳️ Manipular elecciones mundiales desde las sombras',
      '💎 Robar el mayor yacimiento de diamantes del mundo',
      '🌎 Secuestrar a todos los líderes del G20',
      '💱 Crear y controlar una moneda mundial ilegal',
      '🏦 Asaltar la bóveda más segura del mundo',
      '🔬 Robar el proyecto de investigación más clasificado del planeta',
      '📊 Orquestar el golpe financiero más grande de la historia',
      '🛢️ Controlar el suministro mundial de petróleo mediante chantaje',
      '🌐 Ejecutar el atraco perfecto: robar todo, en todas partes, a la vez',
    ],
  },
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const CATEGORIAS_FAVORECIDAS = ['medio', 'grave', 'muy_grave', 'extremadamente_grave'];

function elegirCategoria(suerte, suerteAbsoluta) {
  if (suerteAbsoluta) return 'extremadamente_grave';
  const pesos = {};
  for (const key of Object.keys(CATEGORIAS)) pesos[key] = CATEGORIAS[key].probabilidad;
  return elegirClaveConSuerte(pesos, suerte, CATEGORIAS_FAVORECIDAS);
}

function elegirCrimen(categoriaKey) {
  const cat = CATEGORIAS[categoriaKey];
  const crimen = cat.crimenes[randInt(0, cat.crimenes.length - 1)];
  return { crimen, cat };
}

function formatearNumero(n) {
  return n.toLocaleString('es-CO');
}

function generarCondena(categoriaKey, cat) {
  if (categoriaKey === 'muy_grave' || categoriaKey === 'extremadamente_grave') {
    const perpetuas = randInt(cat.condenaMinPerpetuas, cat.condenaMaxPerpetuas);
    return `⛓️ *${perpetuas} cadena${perpetuas > 1 ? 's' : ''} perpetua${perpetuas > 1 ? 's' : ''}* ⛓️`;
  }
  const meses = randInt(cat.condenaMinMeses, cat.condenaMaxMeses);
  if (meses < 12) return `🔒 *${meses} mes${meses > 1 ? 'es' : ''} de cárcel*`;
  const años = (meses / 12).toFixed(1).replace('.0', '');
  return `🔒 *${años} año${años != 1 ? 's' : ''} de cárcel*`;
}

export default {
  name: 'crime',
  aliases: ['crimen'],
  description: '『 🔫 』Comete un crimen: gana monedas y xp, o cae preso y pierdes algo de dinero',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);
    const senderName = '@' + sender.split('@')[0];

    const restante = obtenerCooldown(sender, 'crime');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text: marcoRpg('⏳', 'ESPERA', `Ya cometiste un crimen recientemente.\nVuelve a intentarlo en *${formatearTiempoRestante(restante)}*.`),
          mentions: [sender],
        },
        { quoted: msg }
      );
    }

    const usuarioPrevio = getUsuario(sender);
    const suerteAbsoluta = tieneSuerteAbsoluta(usuarioPrevio);
    const suerteEfectiva = (usuarioPrevio.estadisticas?.suerte || 0) * factorEfecto(usuarioPrevio, 'suerte_x2');
    const categoriaKey = elegirCategoria(suerteEfectiva, suerteAbsoluta);
    const { crimen, cat } = elegirCrimen(categoriaKey);

    const multMonedas = factorEfecto(usuarioPrevio, 'monedas_x2');
    const multXp = factorEfecto(usuarioPrevio, 'xp_x2');

    const exitoso = suerteAbsoluta || Math.random() <= cat.exito;

    ponerCooldown(sender, 'crime', COOLDOWN_MS);

    if (exitoso) {
      const monedas = randInt(cat.monedas[0], cat.monedas[1]) * multMonedas;
      const xp = randInt(cat.xp[0], cat.xp[1]) * multXp;

      agregarMonedas(sender, monedas);
      const { subioNivel, nivelesGanados, usuario } = agregarXp(sender, xp);

      let texto =
        `『 ✦ C R I M E N   E X I T O S O ✦ 』\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `👤 ${senderName}\n` +
        `🎭 Categoría: ${cat.nombre}\n` +
        `🕶️ Crimen: ${crimen}\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `💰 Monedas ganadas: *+${formatearNumero(monedas)}*${multMonedas > 1 ? ' 💰✨(x2)' : ''}\n` +
        `⭐ XP ganada: *+${formatearNumero(xp)}*${multXp > 1 ? ' ⭐✨(x2)' : ''}\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `😎 Te saliste con la tuya... por ahora.`;

      if (subioNivel) {
        texto += `\n\n🎉 ¡Subiste ${nivelesGanados} nivel${nivelesGanados > 1 ? 'es' : ''}! Ahora eres nivel *${usuario.nivel}*.`;
      }

      return sock.sendMessage(from, { text: texto, mentions: [sender] }, { quoted: msg });
    } else {
      const condenaTexto = generarCondena(categoriaKey, cat);
      const usuario = getUsuario(sender);
      const multaReal = Math.min(cat.multa, usuario.monedas);
      agregarMonedas(sender, -multaReal);

      const texto =
        `『 ✖ T E   A T R A P A R O N ✖ 』\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `👤 ${senderName}\n` +
        `🚓 Categoría: ${cat.nombre}\n` +
        `🕶️ Intentaste: ${crimen}\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `👮‍♂️ La policía te atrapó en el acto.\n` +
        `⚖️ Condena: ${condenaTexto}\n` +
        `💸 Multa pagada: *-${formatearNumero(multaReal)}* monedas\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `💀 El crimen no siempre paga...`;

      return sock.sendMessage(from, { text: texto, mentions: [sender] }, { quoted: msg });
    }
  },
};
