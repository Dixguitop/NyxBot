import { randomUUID } from 'crypto';

const FLAG_EXIF = 0x08;
const FLAG_ALPHA = 0x10;

export function crearExif({ pack = '', autor = '', emojis = [], id } = {}) {
  const json = Buffer.from(
    JSON.stringify({
      'sticker-pack-id': id || randomUUID(),
      'sticker-pack-name': String(pack),
      'sticker-pack-publisher': String(autor),
      emojis,
    }),
    'utf8'
  );
  const cabecera = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00,
    0x00, 0x00, 0x00, 0x00,
    0x16, 0x00, 0x00, 0x00,
  ]);
  cabecera.writeUInt32LE(json.length, 14);
  return Buffer.concat([cabecera, json]);
}

function leerChunks(webp) {
  const chunks = [];
  let o = 12;
  while (o + 8 <= webp.length) {
    const fourcc = webp.toString('ascii', o, o + 4);
    const size = webp.readUInt32LE(o + 4);
    if (o + 8 + size > webp.length) throw new Error('WebP truncado o corrupto');
    chunks.push({ fourcc, data: webp.subarray(o + 8, o + 8 + size) });
    o += 8 + size + (size & 1);
  }
  return chunks;
}

function dimensionesSimples(chunk) {
  const d = chunk.data;
  if (chunk.fourcc === 'VP8L') {
    if (d[0] !== 0x2f) throw new Error('VP8L inválido');
    const bits = d.readUInt32LE(1);
    return {
      ancho: (bits & 0x3fff) + 1,
      alto: ((bits >> 14) & 0x3fff) + 1,
      alfa: ((bits >> 28) & 1) === 1,
    };
  }
  if (d[3] !== 0x9d || d[4] !== 0x01 || d[5] !== 0x2a) throw new Error('VP8 inválido');
  return { ancho: d.readUInt16LE(6) & 0x3fff, alto: d.readUInt16LE(8) & 0x3fff, alfa: false };
}

function u24(buf, offset, valor) {
  buf[offset] = valor & 0xff;
  buf[offset + 1] = (valor >> 8) & 0xff;
  buf[offset + 2] = (valor >> 16) & 0xff;
}

export function inyectarExif(webp, exif) {
  if (
    !Buffer.isBuffer(webp) ||
    webp.length < 20 ||
    webp.toString('ascii', 0, 4) !== 'RIFF' ||
    webp.toString('ascii', 8, 12) !== 'WEBP'
  ) {
    throw new Error('El archivo no es un WebP válido');
  }

  let lista = leerChunks(webp).filter((c) => c.fourcc !== 'EXIF');
  let vp8x = lista.find((c) => c.fourcc === 'VP8X');

  if (!vp8x) {
    const imagen = lista.find((c) => c.fourcc === 'VP8 ' || c.fourcc === 'VP8L');
    if (!imagen) throw new Error('WebP sin datos de imagen');
    const { ancho, alto, alfa } = dimensionesSimples(imagen);
    const data = Buffer.alloc(10);
    data[0] = alfa ? FLAG_ALPHA : 0;
    u24(data, 4, ancho - 1);
    u24(data, 7, alto - 1);
    vp8x = { fourcc: 'VP8X', data };
    lista = [vp8x, ...lista];
  } else {
    vp8x = { fourcc: 'VP8X', data: Buffer.from(vp8x.data) };
    lista = lista.map((c) => (c.fourcc === 'VP8X' ? vp8x : c));
  }

  vp8x.data[0] |= FLAG_EXIF;
  lista.push({ fourcc: 'EXIF', data: exif });

  const partes = [Buffer.from('WEBP', 'ascii')];
  for (const c of lista) {
    const cab = Buffer.alloc(8);
    cab.write(c.fourcc, 0, 'ascii');
    cab.writeUInt32LE(c.data.length, 4);
    partes.push(cab, c.data);
    if (c.data.length & 1) partes.push(Buffer.alloc(1));
  }
  const cuerpo = Buffer.concat(partes);
  const riff = Buffer.alloc(8);
  riff.write('RIFF', 0, 'ascii');
  riff.writeUInt32LE(cuerpo.length, 4);
  return Buffer.concat([riff, cuerpo]);
}

export function estamparSticker(webp, { pack, autor, emojis } = {}) {
  return inyectarExif(webp, crearExif({ pack, autor, emojis }));
}

export function leerMetadatos(webp) {
  try {
    const exif = leerChunks(webp).find((c) => c.fourcc === 'EXIF');
    if (!exif) return null;
    const ini = exif.data.indexOf(0x7b);
    const json = JSON.parse(exif.data.subarray(ini).toString('utf8'));
    return { pack: json['sticker-pack-name'], autor: json['sticker-pack-publisher'] };
  } catch {
    return null;
  }
}
