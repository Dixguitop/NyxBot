const MAYUS_INICIO = 0x1d5d4;
const MINUS_INICIO = 0x1d5ee;
const DIGITOS_INICIO = 0x1d7ec;

export function negrita(texto) {
  return [...String(texto)]
    .map((char) => {
      const code = char.codePointAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(MAYUS_INICIO + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(MINUS_INICIO + (code - 97));
      if (code >= 48 && code <= 57) return String.fromCodePoint(DIGITOS_INICIO + (code - 48));
      return char;
    })
    .join('');
}

export function barraProgreso(porcentaje, longitud = 10) {
  const llenos = Math.max(0, Math.min(longitud, Math.round((porcentaje / 100) * longitud)));
  const vacios = longitud - llenos;
  return '🟩'.repeat(llenos) + '⬜'.repeat(vacios);
}

export function formatearTiempo(ms) {
  const totalSeg = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSeg / 60);
  const seg = totalSeg % 60;
  return min > 0 ? `${min}m ${seg}s` : `${seg}s`;
}