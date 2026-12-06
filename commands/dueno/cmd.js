import { isOwner } from '../../config/config.js';
import {
  normalizar,
  COMANDOS_PROTEGIDOS,
  CATEGORIAS_PROTEGIDAS,
  getDisabled,
  disableCommand,
  enableCommand,
  disableCategory,
  enableCategory,
  clearScope,
} from '../../utils/botControl.js';

const OFF = ['off', 'apagar', 'desactivar', 'deshabilitar', 'disable'];
const ON = ['on', 'prender', 'activar', 'habilitar', 'enable'];
const LIST = ['list', 'lista', 'listar'];
const CATS = ['cats', 'categorias', 'categorías', 'categories'];
const TODO = ['all', 'todo', 'todos'];

function mapaCategorias(commands) {
  const mapa = new Map();
  for (const cmd of new Set(commands.values())) {
    const nombre = cmd.category || 'Sin categoría';
    const key = normalizar(nombre);
    if (!mapa.has(key)) mapa.set(key, { nombre, comandos: [] });
    mapa.get(key).comandos.push(cmd.name);
  }
  return mapa;
}

async function nombreGrupo(sock, jid) {
  try {
    const meta = await sock.groupMetadata(jid);
    return meta?.subject || null;
  } catch {
    return null;
  }
}

function ayuda() {
  return (
`╭─❖ 🚫 *COMANDOS Y CATEGORÍAS* ❖─╮
│
│  Actúa en el grupo donde lo
│  escribas (o con *global*).
│
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
📜 *¿Cómo usarlo?*
┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈
   ▸ *.cmd off warn kick*
   ▸ *.cmd off rpg* (categoría)
   ▸ *.cmd off cat rpg* (forzar cat.)
   ▸ *.cmd on warn*
   ▸ *.cmd on all* (reactiva todo)
   ▸ *.cmd list* (ver bloqueados)
   ▸ *.cmd cats* (ver categorías)
   ▸ añade *global* para todos
     los chats, o un *id@g.us*
╰──────────────────────────╯`
  );
}

function formatoLista(d, mapa) {
  const cmds = d.commands.map((c) => `.${c}`).join(', ');
  const cats = d.categories.map((k) => mapa.get(k)?.nombre || k).join(', ');
  const out = [];
  out.push(`│  ⛔ Comandos: ${cmds || '—'}`);
  out.push(`│  🗂️ Categorías: ${cats || '—'}`);
  return out.join('\n');
}

export default {
  name: 'cmd',
  aliases: ['comando', 'cmds'],
  category: 'Dueño',
  description: '👑 [OWNER] 🚫 Deshabilita/habilita un comando o una categoría entera (por grupo o global)',

  async execute(sock, msg, args, from, commands) {
    if (!isOwner(msg)) {
      return sock.sendMessage(from, {
        text:
`╭─❍ ⛔ *ACCESO DENEGADO* ⛔ ❍─╮
│
│ 🚫 Este comando es exclusivo
│ del *Owner* del bot.
│
╰────────────────────╯`,
      });
    }

    const sub = (args[0] || '').toLowerCase();
    const mapa = mapaCategorias(commands);

    let global = false;
    let jidArg = null;
    let modoCat = false;
    const items = [];
    for (const raw of args.slice(1)) {
      const a = raw.toLowerCase();
      if (a === 'global') { global = true; continue; }
      if (a.endsWith('@g.us')) { jidArg = raw; continue; }
      if (a === 'cat' || a === 'categoria' || a === 'categoría') { modoCat = true; continue; }
      items.push({ texto: raw.replace(/^[./#]/, ''), cat: modoCat });
    }

    const enGrupo = from.endsWith('@g.us');
    const scope = global ? 'global' : (jidArg || (enGrupo ? from : null));
    const scopeTexto = global
      ? '🌍 Todos los chats'
      : scope === from
        ? '📍 Este grupo'
        : `📍 ${(await nombreGrupo(sock, scope)) || scope}`;

    if (CATS.includes(sub)) {
      const lineas = [...mapa.values()]
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
        .map((c) => `│  ➥ *${c.nombre}* (${c.comandos.length})`)
        .join('\n');
      return sock.sendMessage(from, {
        text:
`╭─❖ 🗂️ *CATEGORÍAS* ❖─╮
│
${lineas}
│
│  📌 *.cmd off <categoría>*
│
╰──────────────────────╯`,
      });
    }

    if (LIST.includes(sub)) {
      const partes = [];
      if (scope && scope !== 'global') {
        partes.push(`│  ${scopeTexto}:\n${formatoLista(getDisabled(scope), mapa)}`);
      }
      partes.push(`│  🌍 Global:\n${formatoLista(getDisabled('global'), mapa)}`);
      return sock.sendMessage(from, {
        text:
`╭─❖ 🚫 *DESHABILITADOS* ❖─╮
│
${partes.join('\n│\n')}
│
╰──────────────────────╯`,
      });
    }

    const esOff = OFF.includes(sub);
    const esOn = ON.includes(sub);

    if (!esOff && !esOn) {
      return sock.sendMessage(from, { text: ayuda() });
    }

    if (!scope) {
      return sock.sendMessage(from, {
        text:
`╭─❖ ⚠️ *FALTA EL ALCANCE* ❖─╮
│
│  Estás en privado. Añade:
│  ➜ *global* (todos los chats)
│  ➜ o el *id@g.us* del grupo
│
╰──────────────────────╯`,
      });
    }

    if (items.length === 0) {
      return sock.sendMessage(from, { text: ayuda() });
    }

    if (esOn && items.length === 1 && !items[0].cat && TODO.includes(items[0].texto.toLowerCase())) {
      const n = clearScope(scope);
      return sock.sendMessage(from, {
        text:
`╭─❖ ✅ *TODO REACTIVADO* ❖─╮
│
│  ${scopeTexto}
│  🧹 Se limpiaron *${n}* bloqueo(s).
│
╰──────────────────────╯`,
      });
    }

    const ok = { comandos: [], categorias: [] };
    const sinCambio = [];
    const protegidos = [];
    const noExiste = [];

    for (const item of items) {
      const nombreLower = item.texto.toLowerCase();
      const cmdObj = item.cat ? null : commands.get(nombreLower);

      if (cmdObj) {
        const nombre = cmdObj.name;
        if (esOff && COMANDOS_PROTEGIDOS.includes(nombre)) {
          protegidos.push(`.${nombre}`);
          continue;
        }
        const cambio = esOff ? disableCommand(scope, nombre) : enableCommand(scope, nombre);
        (cambio ? ok.comandos : sinCambio).push(`.${nombre}`);
        continue;
      }

      const key = normalizar(item.texto);
      const cat = mapa.get(key);
      if (cat) {
        if (esOff && CATEGORIAS_PROTEGIDAS.includes(key)) {
          protegidos.push(`categoría ${cat.nombre}`);
          continue;
        }
        const cambio = esOff ? disableCategory(scope, key) : enableCategory(scope, key);
        (cambio ? ok.categorias : sinCambio).push(cat.nombre);
        continue;
      }

      if (esOn && enableCommand(scope, nombreLower)) {
        ok.comandos.push(`.${nombreLower}`);
        continue;
      }

      noExiste.push(item.texto);
    }

    const cabecera = esOff ? '🚫 *DESHABILITADO* ' : '✅ *HABILITADO* ';
    const lineas = [`│  ${scopeTexto}`, '│'];
    if (ok.comandos.length) lineas.push(`│  ${esOff ? '⛔' : '🟢'} Comandos: ${ok.comandos.join(', ')}`);
    if (ok.categorias.length) lineas.push(`│  🗂️ Categorías: ${ok.categorias.join(', ')}`);
    if (sinCambio.length) {
      lineas.push(`│  ℹ️ Ya estaba${esOff ? ' deshabilitado' : ' habilitado'}: ${sinCambio.join(', ')}`);
    }
    if (protegidos.length) lineas.push(`│  🛡️ Protegido (no se puede): ${protegidos.join(', ')}`);
    if (noExiste.length) lineas.push(`│  ❓ No existe: ${noExiste.join(', ')}`);

    const huboCambios = ok.comandos.length || ok.categorias.length;
    if (huboCambios && esOff) {
      lineas.push('│', '│  🔄 Para revertir: *.cmd on ...*');
    }

    return sock.sendMessage(from, {
      text: `╭─❖ ${cabecera}❖─╮\n│\n${lineas.join('\n')}\n│\n╰──────────────────────╯`,
    });
  },
};
