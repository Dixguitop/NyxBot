import { fetchSeguro } from './http.js';

export async function enviarGif(sock, jid, urlGif, opciones = {}) {
  const res = await fetchSeguro(urlGif);
  if (!res.ok) {
    throw new Error(`No se pudo descargar el gif (status ${res.status})`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());

  return sock.sendMessage(
    jid,
    {
      video: buffer,
      gifPlayback: true,
      caption: opciones.caption || '',
    },
    opciones.quoted ? { quoted: opciones.quoted } : undefined
  );
}