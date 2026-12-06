import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'rpg.json');

function cargarDB() {
  if (!fs.existsSync(DB_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  } catch {
    return {};
  }
}

function guardarDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

const ESTADISTICAS_BASE = () => ({ fuerza: 0, defensa: 0, velocidad: 0, vida: 0, suerte: 0 });
export const PUNTOS_POR_NIVEL = 1;
export const STATS_VALIDAS = ['fuerza', 'defensa', 'velocidad', 'vida', 'suerte'];

export const BONUS_POR_PUNTO = { fuerza: 0.4, defensa: 0.4, velocidad: 0.4, vida: 0.8 };

const usuarioBase = () => ({
  monedas: 100,
  nivel: 1,
  xp: 0,
  xpMax: 100,
  inventario: {},
  cooldowns: {
    trabajar: 0,
    robar: 0,
    pelear: 0,
  },
  estadisticas: ESTADISTICAS_BASE(),
  puntosDisponibles: 0,
  efectos: {},
  suerteAbsoluta: false,
  prestigio: 0,
  comprasDiarias: {},
  comprasUnicas: {},
});

export const NIVEL_MAXIMO = 10000000;

export const BONUS_POR_PRESTIGIO = 0.03;

export function multiplicadorPrestigio(usuario) {
  return 1 + (usuario?.prestigio || 0) * BONUS_POR_PRESTIGIO;
}

const RANGOS_PRESTIGIO = [
  { min: 100, titulo: '🌈👑 Prestigio Trascendente' },
  { min: 75, titulo: '🌌🔱 Prestigio Cósmico' },
  { min: 50, titulo: '♾️ Prestigio Eterno' },
  { min: 35, titulo: '🔥👑 Prestigio Legendario' },
  { min: 25, titulo: '🟣 Prestigio Épico' },
  { min: 15, titulo: '🔵 Prestigio Avanzado' },
  { min: 10, titulo: '🟢 Prestigio Veterano' },
  { min: 5, titulo: '⚪ Prestigio Iniciado' },
  { min: 1, titulo: '✨ Prestigiado' },
];

export function tituloPrestigio(prestigio) {
  const n = prestigio || 0;
  if (n <= 0) return null;
  const rango = RANGOS_PRESTIGIO.find((r) => n >= r.min);
  return rango ? rango.titulo : null;
}

export function getUsuario(userId) {
  const db = cargarDB();
  if (!db[userId]) {
    db[userId] = usuarioBase();
    guardarDB(db);
  }
  const base = usuarioBase();
  return {
    ...base,
    ...db[userId],
    cooldowns: { ...base.cooldowns, ...(db[userId].cooldowns || {}) },
    inventario: { ...(db[userId].inventario || {}) },
    estadisticas: { ...base.estadisticas, ...(db[userId].estadisticas || {}) },
    puntosDisponibles: db[userId].puntosDisponibles ?? 0,
    efectos: { ...(db[userId].efectos || {}) },
    suerteAbsoluta: !!db[userId].suerteAbsoluta,
    prestigio: db[userId].prestigio || 0,
    comprasDiarias: { ...(db[userId].comprasDiarias || {}) },
    comprasUnicas: { ...(db[userId].comprasUnicas || {}) },
  };
}

export function guardarUsuario(userId, data) {
  const db = cargarDB();
  db[userId] = data;
  guardarDB(db);
}

export function agregarMonedas(userId, cantidad) {
  const usuario = getUsuario(userId);
  const monto = cantidad > 0 ? Math.round(cantidad * multiplicadorPrestigio(usuario)) : cantidad;
  usuario.monedas = Math.max(0, usuario.monedas + monto);
  guardarUsuario(userId, usuario);
  return usuario;
}

function multiplicadorPorNivel(nivel) {
  if (nivel < 10) return 1.12;
  if (nivel < 25) return 1.14;
  if (nivel < 50) return 1.09;
  if (nivel < 100) return 1.05;
  if (nivel < 200) return 1.028;
  if (nivel < 350) return 1.014;
  if (nivel < 550) return 1.007;
  if (nivel < 750) return 1.004;
  if (nivel < 1500) return 1.002;
  if (nivel < 3000) return 1.0012;
  if (nivel < 5000) return 1.0007;
  if (nivel < 7000) return 1.0004;
  if (nivel < 9000) return 1.0002;
  if (nivel < 10000) return 1.0001;
  if (nivel < 15000) return 1.00007;
  if (nivel < 25000) return 1.00005;
  if (nivel < 40000) return 1.00003;
  if (nivel < 60000) return 1.00002;
  if (nivel < 80000) return 1.000015;
  return 1.00001;
}

export function dificultadPorNivel(nivel) {
  if (nivel < 10) return '🟢 Fácil';
  if (nivel < 25) return '🟡 No tan fácil';
  if (nivel < 50) return '🟠 Difícil';
  if (nivel < 100) return '🔴 Muy difícil';
  if (nivel < 200) return '⚫ Extremo';
  if (nivel < 350) return '🟣 Brutal';
  if (nivel < 550) return '🌑 Casi imposible';
  if (nivel < 750) return '♾️ Límite del mundo';
  if (nivel < 1500) return '👑 Techo antiguo';
  if (nivel < 3000) return '🌘 Más allá del velo';
  if (nivel < 5000) return '🌪️ Tormenta eterna';
  if (nivel < 7000) return '🕳️ Abismo sin fondo';
  if (nivel < 9000) return '🌀 Singularidad';
  if (nivel < 10000) return '👑✨ Umbral final';
  if (nivel < 15000) return '🏔️✨ Nuevo umbral';
  if (nivel < 25000) return '🌈 Ascensión cósmica';
  if (nivel < 40000) return '👑🔱 Trono divino';
  if (nivel < 60000) return '🌌♾️ Más allá de los dioses';
  if (nivel < 80000) return '👁️ Ojo del infinito';
  if (nivel < 100000) return '🕳️👑 Borde de la trascendencia';
  return '🏔️ Nivel máximo — ¡momento de prestigiar!';
}

export function agregarXp(userId, cantidad) {
  const usuario = getUsuario(userId);

  if (usuario.nivel >= NIVEL_MAXIMO) {
    guardarUsuario(userId, usuario);
    return { usuario, subioNivel: false, nivelesGanados: 0, nivelMaximo: true };
  }

  usuario.xp += Math.round(cantidad * multiplicadorPrestigio(usuario));

  let subioNivel = false;
  let nivelesGanados = 0;
  while (usuario.xp >= usuario.xpMax && usuario.nivel < NIVEL_MAXIMO) {
    usuario.xp -= usuario.xpMax;
    usuario.xpMax = Math.floor(usuario.xpMax * multiplicadorPorNivel(usuario.nivel));
    usuario.nivel++;
    subioNivel = true;
    nivelesGanados++;
  }

  if (usuario.nivel >= NIVEL_MAXIMO) usuario.xp = Math.min(usuario.xp, usuario.xpMax);

  if (nivelesGanados > 0) {
    usuario.puntosDisponibles = (usuario.puntosDisponibles || 0) + nivelesGanados * PUNTOS_POR_NIVEL;
  }

  guardarUsuario(userId, usuario);
  return { usuario, subioNivel, nivelesGanados };
}

export function ajustarNivel(userId, cantidad) {
  const usuario = getUsuario(userId);
  const cant = Math.trunc(cantidad);
  const nivelAnterior = usuario.nivel;
  usuario.nivel = Math.min(NIVEL_MAXIMO, Math.max(1, usuario.nivel + cant));
  usuario.xp = 0;
  guardarUsuario(userId, usuario);
  return { usuario, nivelAnterior, diferencia: usuario.nivel - nivelAnterior };
}

export function quitarNiveles(userId, cantidad) {
  const cant = Math.max(0, Math.floor(cantidad));
  const { usuario, nivelAnterior } = ajustarNivel(userId, -cant);
  return { usuario, nivelAnterior, nivelesPerdidos: nivelAnterior - usuario.nivel };
}

export function agregarPuntosDisponibles(userId, cantidad) {
  const usuario = getUsuario(userId);
  usuario.puntosDisponibles = Math.max(0, (usuario.puntosDisponibles || 0) + Math.floor(cantidad));
  guardarUsuario(userId, usuario);
  return usuario;
}

export function asignarEstadistica(userId, stat, cantidad) {
  if (!STATS_VALIDAS.includes(stat)) return { ok: false, motivo: 'stat_invalida' };
  const cant = Math.floor(cantidad);
  if (!Number.isFinite(cant) || cant <= 0) return { ok: false, motivo: 'cantidad_invalida' };

  const usuario = getUsuario(userId);
  if ((usuario.puntosDisponibles || 0) < cant) {
    return { ok: false, motivo: 'sin_puntos', disponibles: usuario.puntosDisponibles || 0 };
  }

  usuario.puntosDisponibles -= cant;
  usuario.estadisticas[stat] = (usuario.estadisticas[stat] || 0) + cant;
  guardarUsuario(userId, usuario);
  return { ok: true, usuario };
}

export function calcularBonusEstadisticas(usuario) {
  const e = usuario?.estadisticas || {};
  return {
    fuerza: (e.fuerza || 0) * BONUS_POR_PUNTO.fuerza,
    defensa: (e.defensa || 0) * BONUS_POR_PUNTO.defensa,
    velocidad: (e.velocidad || 0) * BONUS_POR_PUNTO.velocidad,
    vida: (e.vida || 0) * BONUS_POR_PUNTO.vida,
  };
}

export function ponerCooldown(userId, tipo, ms) {
  const usuario = getUsuario(userId);
  usuario.cooldowns[tipo] = Date.now() + ms;
  guardarUsuario(userId, usuario);
}

export function obtenerCooldown(userId, tipo) {
  const usuario = getUsuario(userId);
  const restante = (usuario.cooldowns[tipo] || 0) - Date.now();
  return restante > 0 ? restante : 0;
}

export function agregarItem(userId, itemId, cantidad = 1) {
  const usuario = getUsuario(userId);
  usuario.inventario[itemId] = (usuario.inventario[itemId] || 0) + cantidad;
  guardarUsuario(userId, usuario);
  return usuario;
}

export function quitarItem(userId, itemId, cantidad = 1) {
  const usuario = getUsuario(userId);
  if (!usuario.inventario[itemId] || usuario.inventario[itemId] < cantidad) return false;
  usuario.inventario[itemId] -= cantidad;
  if (usuario.inventario[itemId] <= 0) delete usuario.inventario[itemId];
  guardarUsuario(userId, usuario);
  return true;
}

function fechaHoy() {
  return new Date().toISOString().slice(0, 10);
}

export function comprasHoy(userId, itemId) {
  const usuario = getUsuario(userId);
  const registro = usuario.comprasDiarias?.[itemId];
  if (!registro || registro.fecha !== fechaHoy()) return 0;
  return registro.cantidad;
}

export function registrarCompraDiaria(userId, itemId, cantidad) {
  const usuario = getUsuario(userId);
  const hoy = fechaHoy();
  const registro = usuario.comprasDiarias?.[itemId];
  const cantidadPrevia = registro && registro.fecha === hoy ? registro.cantidad : 0;

  usuario.comprasDiarias = {
    ...(usuario.comprasDiarias || {}),
    [itemId]: { cantidad: cantidadPrevia + cantidad, fecha: hoy },
  };
  guardarUsuario(userId, usuario);
  return usuario;
}

export function yaComproUnaVez(userId, itemId) {
  const usuario = getUsuario(userId);
  return !!usuario.comprasUnicas?.[itemId];
}

export function registrarCompraUnica(userId, itemId) {
  const usuario = getUsuario(userId);
  usuario.comprasUnicas = { ...(usuario.comprasUnicas || {}), [itemId]: true };
  guardarUsuario(userId, usuario);
  return usuario;
}

export function obtenerTop(campo = 'nivel', limite = 10) {
  const db = cargarDB();
  return Object.entries(db)
    .map(([userId, datos]) => ({ userId, ...datos }))
    .sort((a, b) => {
      if (campo === 'nivel') {
        if (b.nivel !== a.nivel) return b.nivel - a.nivel;
        return b.xp - a.xp;
      }
      return (b[campo] || 0) - (a[campo] || 0);
    })
    .slice(0, limite);
}

export function formatearTiempoRestante(ms) {
  const segundos = Math.ceil(ms / 1000);
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.floor((segundos % 3600) / 60);
  const segs = segundos % 60;

  if (horas > 0) return `${horas}h ${minutos}m`;
  if (minutos > 0) return `${minutos}m ${segs}s`;
  return `${segs}s`;
}

export function activarEfecto(userId, tipo, duracionMs) {
  const usuario = getUsuario(userId);
  usuario.efectos = { ...(usuario.efectos || {}), [tipo]: Date.now() + duracionMs };
  guardarUsuario(userId, usuario);
  return usuario;
}

export function tiempoRestanteEfecto(usuario, tipo) {
  const exp = usuario?.efectos?.[tipo] || 0;
  const restante = exp - Date.now();
  return restante > 0 ? restante : 0;
}

export function efectoActivo(usuario, tipo) {
  return tiempoRestanteEfecto(usuario, tipo) > 0;
}

export function factorEfecto(usuario, tipo) {
  if (!efectoActivo(usuario, tipo)) return 1;
  const match = /_x(\d+)$/.exec(tipo);
  return match ? parseInt(match[1], 10) : 2;
}

export function activarSuerteAbsoluta(userId, activar = true) {
  const usuario = getUsuario(userId);
  usuario.suerteAbsoluta = !!activar;
  guardarUsuario(userId, usuario);
  return usuario;
}

export function tieneSuerteAbsoluta(usuario) {
  return !!usuario?.suerteAbsoluta;
}

export function puedePrestigiar(usuario) {
  return (usuario?.nivel || 1) >= NIVEL_MAXIMO;
}

export function prestigiar(userId) {
  const usuario = getUsuario(userId);
  if (!puedePrestigiar(usuario)) {
    return { ok: false, motivo: 'nivel_insuficiente', nivel: usuario.nivel };
  }

  const nuevoPrestigio = (usuario.prestigio || 0) + 1;
  const reiniciado = {
    ...usuarioBase(),
    prestigio: nuevoPrestigio,
  };
  guardarUsuario(userId, reiniciado);
  return { ok: true, usuario: reiniciado, prestigio: nuevoPrestigio };
}

export function agregarPrestigio(userId, cantidad) {
  const usuario = getUsuario(userId);
  usuario.prestigio = Math.max(0, (usuario.prestigio || 0) + Math.floor(cantidad));
  guardarUsuario(userId, usuario);
  return usuario;
}

export function tituloPorNivel(nivel) {
  if (nivel >= 100000) return '🏔️♾️ Ser del Nivel Máximo';
  if (nivel >= 90000) return '👑🌈 Soberano de la Ascensión Final';
  if (nivel >= 80000) return '🌌👁️ Ojo que Todo lo Trasciende';
  if (nivel >= 70000) return '🔱♾️ Divinidad Absoluta';
  if (nivel >= 60000) return '🌠👑 Emperador de Realidades';
  if (nivel >= 50000) return '🌈🔱 Trono Cósmico';
  if (nivel >= 40000) return '♾️👁️ Sombra Trascendente';
  if (nivel >= 30000) return '🌌👑 Monarca del Infinito';
  if (nivel >= 20000) return '⚡🌈 Heraldo de la Eternidad';
  if (nivel >= 15000) return '🏔️✨ Guardián del Nuevo Umbral';
  if (nivel >= 10000) return '🏔️ Ser del Nivel Máximo (antiguo)';
  if (nivel >= 9000) return '👑✨ Guardián del Umbral Final';
  if (nivel >= 8000) return '🌀 Núcleo de la Singularidad';
  if (nivel >= 7000) return '🕳️ Señor del Abismo';
  if (nivel >= 6000) return '🌪️ Portador de la Tormenta Eterna';
  if (nivel >= 5000) return '🌘 Caminante Más Allá del Velo';
  if (nivel >= 4000) return '♾️🔱 Sombra del Infinito';
  if (nivel >= 3000) return '🌑👑 Monarca del Techo Antiguo';
  if (nivel >= 2000) return '⚡🌌 Heraldo Cósmico';
  if (nivel >= 1000) return '🏔️ Ser del Nivel Máximo (antiguo)';
  if (nivel >= 900) return '🕳️ Eco del Vacío';
  if (nivel >= 800) return '👁️ Vigilante Cósmico';
  if (nivel >= 700) return '🌠 Forjador de Realidades';
  if (nivel >= 600) return '⚡ Voluntad Absoluta';
  if (nivel >= 500) return '🔱 Soberano Eterno';
  if (nivel >= 400) return '🌌 Entidad Cósmica';
  if (nivel >= 300) return '♾️ Inmortal';
  if (nivel >= 200) return '☄️ Avatar Divino';
  if (nivel >= 150) return '🌌 Trascendente';
  if (nivel >= 120) return '🌟 Semidiós';
  if (nivel >= 100) return '💠 Héroe Épico';
  if (nivel >= 85) return '👑 Leyenda';
  if (nivel >= 70) return '🔥 Maestro';
  if (nivel >= 60) return '🛡️ Guerrero';
  if (nivel >= 45) return '⚔️ Veterano';
  if (nivel >= 25) return '🗡️ Aventurero';
  if (nivel >= 10) return '🌱 Novato';
  if (nivel >= 3) return '🐤 Principiante';
  return '🐣 Recluta';
}