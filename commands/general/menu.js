import path from 'path';
import { fileURLToPath } from 'url';
import { obtenerImagenAleatoriaBuffer } from '../../utils/randomImage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CARPETA_IMAGENES = path.join(__dirname, '..', '..', 'assets', 'menu');

function aSansNegrita(str) {
  return [...str].map((ch) => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d5d4 + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d5ee + (c - 97));
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1d7ec + (c - 48));
    return ch;
  }).join('');
}

function aSansCursiva(str) {
  return [...str].map((ch) => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d608 + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d622 + (c - 97));
    return ch;
  }).join('');
}

function aSansNegritaCursiva(str) {
  return [...str].map((ch) => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d63c + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d656 + (c - 97));
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1d7ec + (c - 48));
    return ch;
  }).join('');
}

const ICONOS_CATEGORIA = {
  'general': '🌐',
  'admin': '👑',
  'administracion': '👑',
  'moderacion': '🛡️',
  'descargas': '📥',
  'descarga': '📥',
  'diversion': '🎉',
  'juegos': '🎮',
  'stickers': '🎴',
  'audio': '🎧',
  'imagenes': '🖼️',
  'imagen': '🖼️',
  'utilidades': '🧰',
  'utilidad': '🧰',
  'grupo': '👥',
  'grupos': '👥',
  'economia': '💰',
  'inteligencia artificial': '🤖',
  'ia': '🤖',
  'anime': '🎌',
  'nsfw': '🔞',
  'sin categoria': '❔',
};

function obtenerIcono(cat) {
  const clave = normalizar(cat);
  return ICONOS_CATEGORIA[clave] || '✨';
}

function normalizar(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const ESTILOS_BORDE = [
  { tl: '┏', tr: '┓', bl: '┗', br: '┛', h: '━', v: '┃' },
  { tl: '╔', tr: '╗', bl: '╚', br: '╝', h: '═', v: '║' },
  { tl: '╭', tr: '╮', bl: '╰', br: '╯', h: '─', v: '│' },
  { tl: '┌', tr: '┐', bl: '└', br: '┘', h: '┈', v: '┊' },
];

const VIÑETAS = ['➤', '✦', '◆', '▹', '❖', '⟡', '➣', '✧'];

const CHISPAS = ['✨', '💫', '⭐', '🌟', '💥', '🔥', '🌈', '⚡'];

function estiloPara(indice) {
  return ESTILOS_BORDE[indice % ESTILOS_BORDE.length];
}

function viñetaPara(indice) {
  return VIÑETAS[indice % VIÑETAS.length];
}

function chispaPara(indice) {
  return CHISPAS[indice % CHISPAS.length];
}

function caja(estilo, ...lineas) {
  const ancho = Math.max(...lineas.map((l) => [...l].length)) + 4;
  const top = `${estilo.tl}${estilo.h.repeat(ancho)}${estilo.tr}`;
  const bottom = `${estilo.bl}${estilo.h.repeat(ancho)}${estilo.br}`;
  const cuerpo = lineas
    .map((l) => `${estilo.v}  ${l}  ${estilo.v}`)
    .join('\n');
  return `${top}\n${cuerpo}\n${bottom}`;
}

async function enviarMenu(sock, from, msg, texto) {
  const imagenBuffer = obtenerImagenAleatoriaBuffer(CARPETA_IMAGENES);
  if (imagenBuffer) {
    return sock.sendMessage(from, { image: imagenBuffer, caption: texto }, { quoted: msg });
  }
  return sock.sendMessage(from, { text: texto }, { quoted: msg });
}

export default {
  name: 'menu',
  aliases: ['help', 'comandos'],
  description: 'Muestra la lista de comandos disponibles.',
  category: 'General',
  execute: async (sock, msg, args, from, commands) => {
    const comandosUnicos = [...new Set(commands.values())];

    const categorias = {};
    for (const command of comandosUnicos) {
      const cat = command.category || 'Sin categoría';
      if (!categorias[cat]) {
        categorias[cat] = [];
      }
      categorias[cat].push(command);
    }
    const listaCategorias = Object.keys(categorias).sort();
    const opcion = args[0];
    if (opcion) {
      const comoNumero = parseInt(opcion, 10);
      let nombreCategoria;

      if (!isNaN(comoNumero)) {
        nombreCategoria = listaCategorias[comoNumero - 1];
      } else {
        const opcionNormalizada = normalizar(opcion);
        nombreCategoria = listaCategorias.find(
          (cat) => normalizar(cat) === opcionNormalizada
        );
      }

      if (!nombreCategoria) {
        await sock.sendMessage(
          from,
          {
            text: `${caja(
              ESTILOS_BORDE[1],
              `⚠️ ${aSansNegrita('CATEGORIA NO ENCONTRADA')} ⚠️`
            )}

✧ No existe la categoría *${opcion}*.
➤ Escribe *.menu* para ver las categorías disponibles. 🔎`,
          },
          { quoted: msg }
        );
        return;
      }
      if (nombreCategoria.toLowerCase() === 'general') {
        let textoCompleto = `${caja(
          ESTILOS_BORDE[0],
          `🌟 ${aSansNegrita('TODOS LOS COMANDOS')} 🌟`
        )}
${aSansCursiva('Listado completo, organizado por sección')} ✦

`;

        listaCategorias.forEach((cat, i) => {
          const icono = obtenerIcono(cat);
          const estilo = estiloPara(i);
          const comandosDeCat = categorias[cat];
          const viñeta = viñetaPara(i);

          textoCompleto += `${caja(estilo, `${icono} ${aSansNegritaCursiva(cat.toUpperCase())} ${icono}`)}\n`;

          comandosDeCat.forEach((cmd, j) => {
            const chispa = chispaPara(j);
            textoCompleto += `  ${viñeta} 「 *.${aSansNegrita(cmd.name)}* 」 ${chispa}\n       ↳ _${cmd.description}_\n`;
          });

          textoCompleto += `  ${estilo.h.repeat(19)}\n\n`;
        });

        textoCompleto += `${caja(
          ESTILOS_BORDE[2],
          `🤖 ${aSansCursiva('Total de comandos')}: *${comandosUnicos.length}*`,
          `📂 ${aSansCursiva('Total de secciones')}: *${listaCategorias.length}*`
        )}`;

        await enviarMenu(sock, from, msg, textoCompleto);
        return;
      }

      const iconoCat = obtenerIcono(nombreCategoria);
      const posicionCategoria = listaCategorias.indexOf(nombreCategoria);
      const estiloCat = estiloPara(posicionCategoria);
      const comandosDeCategoria = categorias[nombreCategoria];
      let texto = `${caja(estiloCat, `${iconoCat} ${aSansNegritaCursiva(nombreCategoria.toUpperCase())} ${iconoCat}`)}\n\n`;
      comandosDeCategoria.forEach((cmd, i) => {
        const viñeta = viñetaPara(i);
        const chispa = chispaPara(i);
        texto += `  ${viñeta} 「 *.${aSansNegrita(cmd.name)}* 」 ${chispa}\n       ↳ _${cmd.description}_\n\n`;
      });
      texto += `${estiloCat.h.repeat(19)}\n🔙 ${aSansCursiva('Escribe')} *.menu* ${aSansCursiva('para volver a las categorías')}`;

      await enviarMenu(sock, from, msg, texto);
      return;
    }
    let texto = `${caja(ESTILOS_BORDE[0], `🌸 ${aSansNegrita('MENU PRINCIPAL')} 🌸`)}
✨ ${aSansCursiva('Elige una categoría y descubre todo lo que puedo hacer')} ✨

`;
    listaCategorias.forEach((cat, i) => {
      const icono = obtenerIcono(cat);
      const cantidad = categorias[cat].length;
      texto += `  ${icono} *${i + 1}.* 「 ${aSansNegritaCursiva(cat)} 」 ➜ _${cantidad} comando${cantidad !== 1 ? 's' : ''}_\n`;
    });
    texto += `
${'┈'.repeat(21)}
✏️ ${aSansCursiva('Escribe')} *.menu <número>* ${aSansCursiva('para ver los comandos de esa categoría')}
🤖 ${aSansCursiva('Total de comandos')}: *${comandosUnicos.length}*
${'┈'.repeat(21)}`;

    await enviarMenu(sock, from, msg, texto);
  },
};