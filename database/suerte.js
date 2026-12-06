const SUERTE_POR_PUNTO = 0.004;
const FACTOR_MAXIMO = 0.7;

export function factorSuerte(suerte = 0) {
  const s = Number(suerte) || 0;
  return Math.min(Math.max(s, 0) * SUERTE_POR_PUNTO, FACTOR_MAXIMO);
}

export function elegirConSuerte(items, suerte, gruposFavorecidos = [], campoPeso = 'chance') {
  const factor = factorSuerte(suerte);
  const pesos = items.map((item) => {
    const pesoBase = item[campoPeso] ?? 1;
    const favorecido = gruposFavorecidos.some((grupo) => grupo.includes(item));
    return favorecido ? pesoBase * (1 + factor) : pesoBase;
  });

  const total = pesos.reduce((acc, p) => acc + p, 0);
  if (total <= 0) return items[0];

  let roll = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    roll -= pesos[i];
    if (roll <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function elegirClaveConSuerte(pesosPorClave, suerte, clavesFavorecidas = []) {
  const factor = factorSuerte(suerte);
  const claves = Object.keys(pesosPorClave);
  const pesos = claves.map((clave) =>
    clavesFavorecidas.includes(clave) ? pesosPorClave[clave] * (1 + factor) : pesosPorClave[clave]
  );

  const total = pesos.reduce((acc, p) => acc + p, 0);
  if (total <= 0) return claves[0];

  let roll = Math.random() * total;
  for (let i = 0; i < claves.length; i++) {
    roll -= pesos[i];
    if (roll <= 0) return claves[i];
  }
  return claves[claves.length - 1];
}

export function bonusExitoPorSuerte(suerte = 0) {
  const s = Number(suerte) || 0;
  return Math.min(Math.max(s, 0) * SUERTE_POR_PUNTO, FACTOR_MAXIMO);
}
