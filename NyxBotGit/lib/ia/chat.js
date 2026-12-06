import { completar } from './proveedores.js';
import { agregarMemoria, mensajesDeMemoria } from './memoria.js';

const PERSONALIDAD =
  process.env.IA_PERSONALIDAD ||
  'Eres Nyx, la asistente de NyxBot, un bot de WhatsApp. Tienes un carácter simpático, ágil y con un toque ' +
  'de picardía, pero siempre eres útil y respetuosa. Responde en el idioma del usuario (por defecto español), ' +
  'con respuestas claras y concisas pensadas para un chat. Usa formato de WhatsApp (*negrita*, _cursiva_) ' +
  'y NO uses tablas ni encabezados con #. Si no sabes algo, dilo con honestidad.';

function sistema(esGrupo) {
  const fecha = new Date().toLocaleString('es-CO', { dateStyle: 'full', timeStyle: 'short' });
  return {
    role: 'system',
    content:
      `${PERSONALIDAD}\nFecha y hora actual: ${fecha}.` +
      (esGrupo
        ? '\nEstás en un grupo: los mensajes de los usuarios vienen con el formato "Nombre: mensaje". ' +
          'Responde directamente, sin repetir el prefijo "Nombre:".'
        : ''),
  };
}

export async function preguntar(key, nombre, texto, { esGrupo = false, memoria = true } = {}) {
  const usuario = esGrupo ? `${nombre}: ${texto}` : texto;
  const historial = memoria ? mensajesDeMemoria(key) : [];
  const resp = await completar([sistema(esGrupo), ...historial, { role: 'user', content: usuario }]);
  if (memoria) {
    agregarMemoria(key, 'u', usuario);
    agregarMemoria(key, 'a', resp.texto);
  }
  return resp;
}
