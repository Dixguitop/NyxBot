const ESC = '\x1b[';
const activo = !process.env.NO_COLOR;

export const s = (...codigos) => (texto) =>
  activo ? `${ESC}${codigos.join(';')}m${texto}${ESC}0m` : String(texto);

export const c = {
  azul: s(34),
  azulV: s(94),
  cian: s(36),
  magenta: s(35),
  magentaV: s(95),
  verde: s(32),
  verdeV: s(92),
  amarillo: s(33),
  rojoV: s(91),
  gris: s(90),
  blanco: s(37),
};

export const negrita = s(1);
export const cursiva = s(3);

export const etiquetas = {
  titulo: s(1, 36, 44),
  pregunta: s(1, 33, 45),
  info: s(1, 37, 44),
  exito: s(1, 37, 42),
  aviso: s(1, 94, 103),
  error: s(1, 37, 41),
  bot: s(3, 37, 45),
  hora: s(30, 47),
  lugar: s(1, 105),
  codigo: s(1, 97, 45),
};

export const ancho = () => Math.min(Math.max((process.stdout.columns || 44) - 4, 26), 42);

export const limpiar = (t, max = 40) =>
  String(t ?? '').replace(/[\u0000-\u001f\u007f-\u009f]/g, '').slice(0, max);

export function letrasNegrita(texto) {
  return [...String(texto)]
    .map((ch) => {
      const k = ch.codePointAt(0);
      if (k >= 65 && k <= 90) return String.fromCodePoint(0x1d400 + (k - 65));
      if (k >= 97 && k <= 122) return String.fromCodePoint(0x1d41a + (k - 97));
      if (k >= 48 && k <= 57) return String.fromCodePoint(0x1d7ce + (k - 48));
      return ch;
    })
    .join('');
}

export function saludo(d = new Date()) {
  const h = d.getHours();
  if (h < 6) return 'Buenas madrugadas';
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

const dos = (n) => String(n).padStart(2, '0');

export function horaActual(d = new Date()) {
  return (
    `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)} ` +
    `${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`
  );
}
