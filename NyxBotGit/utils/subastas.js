export const subastas = new Map();

let contador = 0;
export function generarIdSubasta() {
  contador += 1;
  return `S${contador}`;
}
