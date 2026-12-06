export const TOPE_HORAS = 24;

export const NIVELES_EMPRESA = [
  {
    nivel: 1,
    nombre: '🥖 Panadería',
    costo: 5000,
    gananciaHora: 200,
    descripcion: 'Un pequeño negocio de barrio para empezar a generar ingresos.',
  },
  {
    nivel: 2,
    nombre: '☕ Cafetería',
    costo: 20000,
    gananciaHora: 900,
    descripcion: 'Clientes fieles y buen café: las ganancias empiezan a subir.',
  },
  {
    nivel: 3,
    nombre: '🍔 Restaurante',
    costo: 80000,
    gananciaHora: 3500,
    descripcion: 'Un local concurrido que factura en serio.',
  },
  {
    nivel: 4,
    nombre: '🏨 Hotel',
    costo: 300000,
    gananciaHora: 15000,
    descripcion: 'Huéspedes todos los días, ingresos constantes y jugosos.',
  },
  {
    nivel: 5,
    nombre: '🏭 Fábrica',
    costo: 1200000,
    gananciaHora: 60000,
    descripcion: 'Producción a gran escala, ganancias industriales.',
  },
  {
    nivel: 6,
    nombre: '🏢 Corporación',
    costo: 5000000,
    gananciaHora: 250000,
    descripcion: 'La cima del imperio empresarial. Un monstruo de las ganancias.',
  },
];

export function nivelInfo(nivel) {
  return NIVELES_EMPRESA.find((n) => n.nivel === nivel) || null;
}

export function siguienteNivel(nivelActual) {
  return nivelInfo(nivelActual + 1);
}
