import readline from 'node:readline/promises';
import { c, negrita, cursiva, etiquetas, ancho } from './ansi.js';
import { estado } from './estado.js';

const borde = c.azulV;
const barra = borde('┊');

function cajita(lineas) {
  const tapa = borde('┅'.repeat(Math.max(ancho() - 6, 16)));
  return [
    `${barra} ${borde('╭')}${tapa}`,
    ...lineas.map((l) => `${barra} ${borde('┊')} ${l}`),
    `${barra} ${borde('╰')}${tapa}`,
  ];
}

function pintarMenu() {
  const linea = c.azulV('⋯ ').repeat(Math.floor((Math.max(ancho() - 6, 16) + 1) / 2));
  const lineas = [
    `${borde('╭')}${linea}${borde('❱')}`,
    ...cajita([etiquetas.titulo(' ◈ MÉTODO DE VINCULACIÓN ')]),
    ...cajita([
      etiquetas.pregunta(' ¿CÓMO DESEAS CONECTARTE? '),
      `${negrita(c.rojoV('❱ Opción 1:'))} ${c.verdeV('Código QR.')}`,
      `${negrita(c.rojoV('❱ Opción 2:'))} ${c.verdeV('Código de 8 dígitos.')}`,
    ]),
    ...cajita([
      cursiva(c.magenta('Escribe solo el número de')),
      cursiva(c.magenta('la opción para conectarte.')),
    ]),
    `${borde('╰')}${linea}${borde('❱')}`,
  ];
  console.log(`\n${lineas.join('\n')}`);
}

const prompt = negrita(c.magentaV('❱❱ '));

export async function elegirMetodoVinculacion() {
  if (!process.stdin.isTTY) {
    estado.aviso('Sin terminal interactiva: se usará código QR.');
    return { usePairingCode: false, phoneNumber: null };
  }

  pintarMenu();

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.on('SIGINT', () => {
    rl.close();
    process.exit(0);
  });

  try {
    let opcion = (await rl.question(prompt)).trim();
    while (opcion !== '1' && opcion !== '2') {
      estado.error('Solo se permite 1 o 2 (sin letras ni símbolos).');
      opcion = (await rl.question(prompt)).trim();
    }

    if (opcion === '1') return { usePairingCode: false, phoneNumber: null };

    console.log(
      `\n${negrita(c.amarillo('Ingresa tu número de WhatsApp con código de país.'))}\n` +
        `${c.gris('Ejemplo: 573001234567 (sin + ni espacios)')}`
    );
    let numero = (await rl.question(prompt)).replace(/[\s+\-()]/g, '');
    while (!/^\d{8,15}$/.test(numero)) {
      estado.error('Número no válido: usa solo dígitos (8 a 15) con el código de país.');
      numero = (await rl.question(prompt)).replace(/[\s+\-()]/g, '');
    }
    return { usePairingCode: true, phoneNumber: numero };
  } finally {
    rl.close();
  }
}

export function mostrarCodigoVinculacion(codigo) {
  const cod = String(codigo).replace(/\W/g, '');
  const bonito = cod.length === 8 ? `${cod.slice(0, 4)}-${cod.slice(4)}` : cod;
  const w = Math.max(ancho() - 6, 16);
  console.log('');
  console.log(`${borde('╭')}${borde('┅'.repeat(w))}`);
  console.log(`${barra} ${etiquetas.titulo(' ◈ CÓDIGO DE VINCULACIÓN ')}`);
  console.log(`${barra}`);
  console.log(`${barra}    ${etiquetas.codigo(`  ${bonito}  `)}`);
  console.log(`${barra}`);
  console.log(`${barra} ${c.gris('En WhatsApp abre:')}`);
  console.log(`${barra} ${c.blanco('Ajustes ❱ Dispositivos vinculados')}`);
  console.log(`${barra} ${c.blanco('❱ Vincular con número de teléfono')}`);
  console.log(`${borde('╰')}${borde('┅'.repeat(w))}\n`);
}
