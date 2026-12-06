import { fetchSeguro, describirError } from '../utils/http.js';

export async function buscarImagenPersonaje(nombre) {
    const query = `
      query ($search: String) {
        Character(search: $search) {
          image {
            large
          }
        }
      }
    `;
  
    try {
      const respuesta = await fetchSeguro('https://graphql.anilist.co', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ query, variables: { search: nombre } }),
        timeoutMs: 8000,
      });
  
      if (!respuesta.ok) return null;
  
      const json = await respuesta.json();
      return json?.data?.Character?.image?.large || null;
    } catch (error) {
      console.error('❌ Error consultando AniList:', describirError(error));
      return null;
    }
  }