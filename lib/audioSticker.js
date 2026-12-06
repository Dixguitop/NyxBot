import { proto, prepareWAMessageMedia, generateWAMessageFromContent } from '@whiskeysockets/baileys';

const CAMPO_AUDIO_STICKER = 134;
const CAMPO_STICKER = 26;
const CAMPO_AUDIO_EN_STICKER = 26;
const CAMPO_MENSAJE_EN_FUTUREPROOF = 1;
const WIRE_LEN = 2;

export const MIME_AUDIO_STICKER = 'audio/ogg; codecs=opus';

function varint(n) {
  const out = [];
  while (n > 0x7f) {
    out.push((n % 128) | 0x80);
    n = Math.floor(n / 128);
  }
  out.push(n);
  return Buffer.from(out);
}

function campo(numero, bytes) {
  const buf = Buffer.from(bytes);
  return Buffer.concat([varint(numero * 8 + WIRE_LEN), varint(buf.length), buf]);
}

export function codificarAudioSticker(audioSticker) {
  const interno = audioSticker?.message?.stickerMessage;
  if (!interno) return null;

  const { audioMessage, ...stickerSinAudio } = interno;
  let sticker = Buffer.from(proto.Message.StickerMessage.encode(stickerSinAudio).finish());
  if (audioMessage) {
    const audio = Buffer.from(proto.Message.AudioMessage.encode(audioMessage).finish());
    sticker = Buffer.concat([sticker, campo(CAMPO_AUDIO_EN_STICKER, audio)]);
  }
  const mensaje = campo(CAMPO_STICKER, sticker);
  return campo(CAMPO_MENSAJE_EN_FUTUREPROOF, mensaje);
}

let modo = null;
let motivo = '';

function pruebaDeCodificacion() {
  const muestra = {
    audioStickerMessage: {
      message: {
        stickerMessage: {
          mimetype: 'image/webp',
          isAnimated: true,
          audioMessage: { mimetype: MIME_AUDIO_STICKER, seconds: 3 },
        },
      },
    },
  };
  const bytes = Buffer.from(proto.Message.encode(muestra).finish());
  return bytes.includes(Buffer.from(MIME_AUDIO_STICKER));
}

export function instalarSonidoSticker() {
  if (modo) return modo;
  try {
    if (typeof proto?.Message?.encode !== 'function' || !proto.Message.StickerMessage || !proto.Message.AudioMessage) {
      throw new Error('Esta versión de Baileys no expone proto.Message.encode');
    }

    if (pruebaDeCodificacion()) {
      modo = 'nativo';
      return modo;
    }

    const original = proto.Message.encode;
    proto.Message.encode = function encodeConSonido(mensaje, escritor) {
      const w = original.call(this, mensaje, escritor);
      const as = mensaje && mensaje.audioStickerMessage;
      if (as) {
        const bytes = codificarAudioSticker(as);
        if (bytes) w.uint32(CAMPO_AUDIO_STICKER * 8 + WIRE_LEN).bytes(bytes);
      }
      return w;
    };

    if (pruebaDeCodificacion()) {
      modo = 'parche';
    } else {
      proto.Message.encode = original;
      throw new Error('La autoprueba del parche no pasó');
    }
  } catch (err) {
    modo = 'no';
    motivo = err.message;
    console.warn(`[STICKER SONORO] Desactivado: ${err.message}. Los stickers saldrán sin sonido.`);
  }
  return modo;
}

export function soporteSonido() {
  return instalarSonidoSticker() !== 'no';
}

export function motivoSinSoporte() {
  instalarSonidoSticker();
  return motivo;
}

instalarSonidoSticker();

export async function enviarAudioSticker(sock, jid, datos, opts = {}) {
  if (!soporteSonido()) throw new Error(motivo || 'sin soporte para stickers con sonido');
  const { webp, audio, audioSegundos, esAnimado = true } = datos;
  if (!webp?.length || !audio?.length) throw new Error('Faltan el sticker o el audio');

  const subida = { upload: sock.waUploadToServer, logger: sock.logger };

  const [stk, aud] = await Promise.all([
    prepareWAMessageMedia({ sticker: webp }, subida),
    prepareWAMessageMedia(
      {
        audio,
        mimetype: MIME_AUDIO_STICKER,
        ptt: false,
        ...(audioSegundos ? { seconds: audioSegundos } : {}),
      },
      subida
    ),
  ]);
  if (!stk?.stickerMessage || !aud?.audioMessage) throw new Error('La subida de medios no devolvió datos');

  const base = generateWAMessageFromContent(
    jid,
    { stickerMessage: { ...stk.stickerMessage, mimetype: 'image/webp', isAnimated: Boolean(esAnimado), width: 512, height: 512 } },
    { userJid: sock.user?.id, quoted: opts.quoted, ephemeralExpiration: opts.ephemeralExpiration }
  );
  const contenido = base.message?.stickerMessage || base.message?.ephemeralMessage?.message?.stickerMessage;
  if (!contenido) throw new Error('No se pudo armar el sticker base');

  const mensaje = {
    audioStickerMessage: {
      message: { stickerMessage: { ...contenido, audioMessage: aud.audioMessage } },
    },
  };

  await sock.relayMessage(jid, mensaje, { messageId: base.key.id });
  return base;
}
