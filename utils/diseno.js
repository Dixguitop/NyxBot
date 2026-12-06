const lineasDe = (args) =>
  args
    .flat()
    .filter((x) => x !== null && x !== undefined && x !== false)
    .flatMap((x) => String(x).replace(/\r/g, '').split('\n'));

export function marco(emoji, titulo, ...cuerpo) {
  const lineas = lineasDe(cuerpo).map((l) => (l.trim() === '' ? '│' : `│  ${l}`));
  return [`╭─❰ ${emoji} ${titulo} ❱──╮`, '│', ...lineas, '│', '╰──────────────⧫'].join('\n');
}

export function procesando(emoji, titulo, ...cuerpo) {
  return marco(emoji, titulo, ...cuerpo, '', '⏳ ▰▰▰▱▱▱▱ _procesando…_');
}

export function negritaSerif(str) {
  return [...String(str).normalize('NFD').replace(/[\u0300-\u036f]/g, (m) => (m === '\u0303' ? m : ''))]
    .map((ch) => {
      const c = ch.codePointAt(0);
      if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d400 + (c - 65));
      if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d41a + (c - 97));
      if (c >= 48 && c <= 57) return String.fromCodePoint(0x1d7ce + (c - 48));
      return ch;
    })
    .join('')
    .normalize('NFC');
}

export function marcoRpg(emoji, titulo, ...cuerpo) {
  const lineas = lineasDe(cuerpo);
  return [
    '◤━━━━━━━━━━━━━━━━━━◥',
    `   ${emoji} ${negritaSerif(String(titulo).toUpperCase())}`,
    '◣━━━━━━━━━━━━━━━━━━◢',
    '',
    ...lineas.map((l) => (l.trim() === '' ? '' : `✦ ${l}`)),
  ].join('\n');
}

export function marcoMod(emoji, titulo, ...cuerpo) {
  const linea = '▬▬▬▬▬▬▬▬▬▬▬▬▬';
  const lineas = lineasDe(cuerpo).map((l) => (l.trim() === '' ? '' : `🔸 ${l}`));
  return [`『 ${emoji} 』 *${titulo}*`, linea, ...lineas, linea].join('\n');
}
