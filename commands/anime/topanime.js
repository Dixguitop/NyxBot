import axios from '../../utils/axiosClient.js';
import { imagenParaEnviar } from '../../utils/descargarImagen.js';
import { marco } from '../../utils/diseno.js';

const FILTROS = {
  bypopularity: { sort: 'POPULARITY_DESC', label: 'Por popularidad' },
  byscore:      { sort: 'SCORE_DESC', label: 'Por puntuación' },
  airing:       { sort: 'POPULARITY_DESC', status: 'RELEASING', label: 'En emisión' },
  upcoming:     { sort: 'POPULARITY_DESC', status: 'NOT_YET_RELEASED', label: 'Próximamente' },
  tv:           { sort: 'POPULARITY_DESC', format: 'TV', label: 'Series TV' },
  movie:        { sort: 'POPULARITY_DESC', format: 'MOVIE', label: 'Películas' },
  ova:          { sort: 'POPULARITY_DESC', format: 'OVA', label: 'OVAs' },
  special:      { sort: 'POPULARITY_DESC', format: 'SPECIAL', label: 'Especiales' },
};

const MEDALLAS = ['🥇', '🥈', '🥉'];

export default {
  name: 'topanime',
  aliases: ['topanimes'],
  description: 'Muestra el top 10 de animes (usa .topanime [filtro])',
  category: 'Anime',
  execute: async (sock, msg, args, from) => {
    const filtroKey = FILTROS[args[0]] ? args[0] : 'bypopularity';
    const filtro = FILTROS[filtroKey];

    try {
      let mediaFilter = 'type: ANIME, sort: ' + filtro.sort + ', isAdult: false';
      if (filtro.status) mediaFilter += ', status: ' + filtro.status;
      if (filtro.format) mediaFilter += ', format: ' + filtro.format;

      const query = `
        query {
          Page(page: 1, perPage: 10) {
            media(${mediaFilter}) {
              title {
                romaji
                english
              }
              averageScore
              coverImage {
                large
              }
            }
          }
        }
      `;

      const { data } = await axios.post(
        'https://graphql.anilist.co',
        { query },
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (data.errors) {
        console.error('AniList errors:', JSON.stringify(data.errors, null, 2));
        throw new Error(data.errors[0]?.message || 'Error de AniList');
      }

      const animes = data?.data?.Page?.media || [];

      if (animes.length === 0) {
        return sock.sendMessage(
          from,
          { text: marco('⚠️', 'SIN RESULTADOS', `No se encontraron resultados para *${filtro.label}*.`) },
          { quoted: msg }
        );
      }

      let lista = '';
      for (let i = 0; i < animes.length; i++) {
        const a = animes[i];
        const puesto = MEDALLAS[i] || ('▸ #' + (i + 1));
        const titulo = a.title.english || a.title.romaji || 'Sin título';
        const score = a.averageScore ? ('⭐ ' + (a.averageScore / 10).toFixed(1)) : '⭐ N/A';

        lista += puesto + ' *' + titulo + '*\n     ' + score;
        if (i < animes.length - 1) lista += '\n\n';
      }

      const caption =
`╭─━━━〔 🏆 𝐓𝐎𝐏 𝐀𝐍𝐈𝐌𝐄 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
📌 Filtro: *${filtro.label}*

${lista}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
✦ Filtros: bypopularity · byscore · airing
  upcoming · tv · movie · ova · special
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      const portada = animes[0]?.coverImage?.large;
      if (portada) {
        return sock.sendMessage(
          from,
          { image: await imagenParaEnviar(portada), caption },
          { quoted: msg }
        );
      }
      return sock.sendMessage(from, { text: caption }, { quoted: msg });
    } catch (err) {
      console.error('Error en .topanime:', err.message);
      return sock.sendMessage(
        from,
        {
          text:
`◤━━━━━━━━━━━━━━━━━━◥
        ⚠️ 𝐄𝐑𝐑𝐎𝐑
◣━━━━━━━━━━━━━━━━━━◢

✦ No pude obtener el top.
Intenta de nuevo en un momento.`,
        },
        { quoted: msg }
      );
    }
  },
};
