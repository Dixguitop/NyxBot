import { c, negrita, ancho } from './ansi.js';

const VIVO = Boolean(process.stdout.isTTY) && process.env.TERM !== 'dumb';
const BORRAR = '\r\x1b[2K';
const OCULTAR_CURSOR = '\x1b[?25l';
const MOSTRAR_CURSOR = '\x1b[?25h';

export function crearProgreso({ etiqueta, total }) {
  const inicio = Date.now();
  const digitos = String(total).length;
  let actual = 0;
  let ultimoDibujo = 0;
  let terminado = false;

  const restaurarCursor = () => process.stdout.write(MOSTRAR_CURSOR);

  function linea() {
    const pct = total ? Math.floor((actual / total) * 100) : 100;
    const barra = Math.min(Math.max(ancho() - 28, 8), 18);
    const llenas = Math.round((actual / (total || 1)) * barra);
    const cuenta = `${String(actual).padStart(digitos, '0')}/${total}`;

    return (
      `  ${c.cian('◈')} ${c.gris(etiqueta)} ` +
      `${c.cian('━'.repeat(llenas))}${c.gris('─'.repeat(barra - llenas))} ` +
      `${negrita(c.blanco(cuenta))} ${c.magentaV(`${String(pct).padStart(3)}%`)}`
    );
  }

  function dibujar(forzar = false) {
    if (!VIVO || terminado) return;
    const ahora = Date.now();
    if (!forzar && ahora - ultimoDibujo < 40) return;
    ultimoDibujo = ahora;
    process.stdout.write(BORRAR + linea());
  }

  if (VIVO) {
    process.stdout.write(OCULTAR_CURSOR);
    process.once('exit', restaurarCursor);
    dibujar(true);
  }

  return {
    avanzar(n = 1) {
      actual = Math.min(actual + n, total);
      dibujar(actual === total);
    },

    terminar(resumen) {
      if (terminado) return;
      terminado = true;
      if (VIVO) {
        process.stdout.write(BORRAR);
        restaurarCursor();
      }
      console.log(resumen);
    },

    get ms() {
      return Date.now() - inicio;
    },
  };
}
