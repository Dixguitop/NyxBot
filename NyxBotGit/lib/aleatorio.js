const bolsas = new Map();

export const rnd = (n) => Math.floor(Math.random() * n);
export const entre = (min, max) => min + rnd(max - min + 1);
export const elegir = (arr) => arr[rnd(arr.length)];

export function barajar(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function elegirVarios(arr, n) {
  return barajar(arr).slice(0, Math.min(n, arr.length));
}

export function elegirSinRepetir(clave, arr) {
  let bolsa = bolsas.get(clave);
  if (!bolsa || bolsa.length === 0 || bolsa.tam !== arr.length) {
    const previa = bolsa?.ultimo;
    bolsa = barajar([...arr.keys()]);
    bolsa.tam = arr.length;
    if (arr.length > 1 && bolsa[bolsa.length - 1] === previa) bolsa.unshift(bolsa.pop());
    bolsas.set(clave, bolsa);
  }
  const i = bolsa.pop();
  bolsa.ultimo = i;
  return arr[i];
}

export function barra(porcentaje, total = 10, lleno = '▰', vacio = '▱') {
  const n = Math.round((Math.max(0, Math.min(100, porcentaje)) / 100) * total);
  return lleno.repeat(n) + vacio.repeat(total - n);
}
