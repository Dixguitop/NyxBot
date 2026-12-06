import axios from '../../utils/axiosClient.js';
import { imagenParaEnviar } from '../../utils/descargarImagen.js';

export default {
  name: 'randomanime',
  aliases: ['ranime', 'anime'],
  description: 'Muestra un anime aleatorio',
  category: 'Anime',
  execute: async (sock, msg, args, from) => {
    try {
      const { data } = await axios.post(
        'https://graphql.anilist.co',
        {
          query: `
            query ($page: Int) {
              Page(page: $page, perPage: 50) {
                media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
                  id
                  title { romaji english }
                  averageScore
                  episodes
                  status
                  genres
                  description(asHtml: false)
                  coverImage { large }
                }
              }
            }
          `,
          variables: { page: Math.floor(Math.random() * 20) + 1 },
        },
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (data.errors) {
        throw new Error(data.errors[0]?.message || 'Error de AniList');
      }

      const lista = data?.data?.Page?.media || [];
      if (lista.length === 0) throw new Error('Lista vacía');

      const anime = lista[Math.floor(Math.random() * lista.length)];

      const titulo = anime.title.english || anime.title.romaji || 'Sin título';
      const generos = (anime.genres || []).join(', ') || 'Sin género';
      const score = anime.averageScore
        ? `${(anime.averageScore / 10).toFixed(1)}/10`
        : 'N/A';
      const episodios = anime.episodes ?? '?';
      const estado = anime.status || 'Desconocido';

      let sinopsis = anime.description || 'Sin sinopsis disponible.';
      sinopsis = sinopsis.replace(/<br\s*\/?>/gi, '\n').replace(/<\/?[^>]+>/g, '');
      if (sinopsis.length > 480) sinopsis = sinopsis.slice(0, 480) + '...';

      const imagenUrl = anime.coverImage?.large || null;

      const caption =
`╭─━━━〔 🎲 𝐑𝐀𝐍𝐃𝐎𝐌 𝐀𝐍𝐈𝐌𝐄 〕━━━─╮
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬

📺 *${titulo}*
⭐ Puntuación: ${score}
🎞️ Episodios: ${episodios}  ·  📡 ${estado}
🏷️ Género: ${generos}

📖 𝐒𝐢𝐧𝐨𝐩𝐬𝐢𝐬:
${sinopsis}

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;

      if (imagenUrl) {
        return sock.sendMessage(
          from,
          { image: await imagenParaEnviar(imagenUrl), caption },
          { quoted: msg }
        );
      }
      return sock.sendMessage(from, { text: caption }, { quoted: msg });
    } catch (err) {
      console.error('Error en .randomanime:', err.message);
      return sock.sendMessage(
        from,
        {
          text:
`◤━━━━━━━━━━━━━━━━━━◥
        ⚠️ 𝐄𝐑𝐑𝐎𝐑
◣━━━━━━━━━━━━━━━━━━◢

✦ No pude obtener un anime.
Intenta de nuevo en un momento.`,
        },
        { quoted: msg }
      );
    }
  },
};
