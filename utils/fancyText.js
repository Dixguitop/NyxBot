export function aSansNegrita(str) {
  return [...str].map((ch) => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d5d4 + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d5ee + (c - 97));
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1d7ec + (c - 48));
    return ch;
  }).join('');
}

export function aSansCursiva(str) {
  return [...str].map((ch) => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d608 + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d622 + (c - 97));
    return ch;
  }).join('');
}

export function aSansNegritaCursiva(str) {
  return [...str].map((ch) => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1d63c + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1d656 + (c - 97));
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1d7ec + (c - 48));
    return ch;
  }).join('');
}