import { marco } from '../../utils/diseno.js';
const FUNCIONES = {
  sqrt: Math.sqrt, abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan,
  log: Math.log10, ln: Math.log, round: Math.round, floor: Math.floor, ceil: Math.ceil, exp: Math.exp,
};
const CONSTANTES = { pi: Math.PI, e: Math.E };

export function evaluar(entrada) {
  const src = entrada
    .toLowerCase()
    .replace(/×|x(?=\s*[\d(])/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/\*\*/g, '^')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');
  if (!src || src.length > 150) throw new Error('Expresión inválida');
  let i = 0;

  const peek = () => src[i];
  function numero() {
    const m = src.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/);
    if (!m) throw new Error('Se esperaba un número');
    i += m[0].length;
    return parseFloat(m[0]);
  }
  function primario() {
    const c = peek();
    if (c === '(') {
      i++;
      const v = suma();
      if (peek() !== ')') throw new Error('Falta cerrar un paréntesis');
      i++;
      return v;
    }
    if (/[a-z]/.test(c || '')) {
      const nombre = src.slice(i).match(/^[a-z]+/)[0];
      i += nombre.length;
      if (nombre in CONSTANTES) return CONSTANTES[nombre];
      if (!(nombre in FUNCIONES)) throw new Error(`Desconocido: ${nombre}`);
      if (peek() !== '(') throw new Error(`Usa ${nombre}(...)`);
      i++;
      const v = suma();
      if (peek() !== ')') throw new Error('Falta cerrar un paréntesis');
      i++;
      return FUNCIONES[nombre](v);
    }
    return numero();
  }
  function unario() {
    if (peek() === '-') { i++; return -unario(); }
    if (peek() === '+') { i++; return unario(); }
    return potencia();
  }
  function potencia() {
    const base = primario();
    if (peek() === '^') { i++; return Math.pow(base, unario()); }
    return base;
  }
  function producto() {
    let v = unario();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = src[i++];
      const d = unario();
      if (op === '*') v *= d;
      else if (op === '/') { if (d === 0) throw new Error('División entre cero'); v /= d; }
      else v %= d;
    }
    return v;
  }
  function suma() {
    let v = producto();
    while (peek() === '+' || peek() === '-') {
      const op = src[i++];
      const d = producto();
      v = op === '+' ? v + d : v - d;
    }
    return v;
  }

  const r = suma();
  if (i < src.length) throw new Error(`Carácter no válido: "${src[i]}"`);
  if (!Number.isFinite(r)) throw new Error('Resultado no válido');
  return r;
}

const formato = (n) => (Number.isInteger(n) ? n.toLocaleString('en-US').replace(/,/g, ' ') : String(Number(n.toPrecision(12))));

export default {
  name: 'calc',
  aliases: ['calcular', 'calculadora', 'math'],
  category: 'Utilidades',
  description: '🧮 Calculadora. Ej: .calc (15+5)*3^2 | .calc sqrt(144)',
  async execute(sock, msg, args, from) {
    const expr = args.join(' ').trim();
    if (!expr) {
      return sock.sendMessage(from, {
        text: `╭─❖ 🧮 *CALCULADORA* ❖─╮\n│\n│  ❗ Escribe una operación.\n│\n│  ✎ *.calc* (15+5)*3^2\n│  ✎ *.calc* sqrt(144)/2\n│  ✎ *.calc* 17 % 5\n│\n╰──────────────────────╯`,
      });
    }
    try {
      const r = evaluar(expr);
      await sock.sendMessage(from, {
        text: `╭─❖ 🧮 *CALCULADORA* ❖─╮\n│\n│  ✎ ${expr.slice(0, 80)}\n│  ➜ *${formato(r)}*\n│\n╰──────────────────────╯`,
      });
    } catch (e) {
      await sock.sendMessage(from, { text: marco('❌', 'ERROR', `No pude calcular eso: ${e.message}`) });
    }
  },
};
