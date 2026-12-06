import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isOwner } from '../../config/config.js';
import { resolverId } from '../../utils/resolverId.js';

import { marco } from '../../utils/diseno.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', '..', 'database', 'rpg.json');

function fusionarUsuarios(a, b) {
  return {
    ...a,
    monedas: (a.monedas || 0) + (b.monedas || 0),
    banco: (a.banco || 0) + (b.banco || 0),
    ...(b.nivel > a.nivel ? { nivel: b.nivel, xp: b.xp, xpMax: b.xpMax } : {}),
    inventario: Object.entries(b.inventario || {}).reduce(
      (inv, [item, cant]) => ({ ...inv, [item]: (inv[item] || 0) + cant }),
      { ...(a.inventario || {}) }
    ),
  };
}

export default {
  name: 'migrardb',
  aliases: ['fusionardb'],
  category: 'Dueño',
  description: '『 👑 』Fusiona cuentas duplicadas (@lid vs número real). Uso único.',

  execute: async (sock, msg, args, from, commands) => {
    if (!isOwner(msg)) {
      return sock.sendMessage(from, { text: marco('🚫', 'DENEGADO', 'Solo el owner puede usar esto.') }, { quoted: msg });
    }

    if (!fs.existsSync(dbPath)) {
      return sock.sendMessage(from, { text: marco('❌', 'ERROR', 'No se encontró rpg.json.') }, { quoted: msg });
    }

    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

    let fusionadas = 0;
    let sinResolver = 0;
    const detalle = [];

    const clavesConSufijo = Object.keys(db).filter((k) => /:\d+@/.test(k));
    for (const claveVieja of clavesConSufijo) {
      const claveLimpia = claveVieja.replace(/:\d+@/, '@');

      if (db[claveLimpia]) {
        db[claveLimpia] = fusionarUsuarios(db[claveLimpia], db[claveVieja]);
        delete db[claveVieja];
        fusionadas++;
        detalle.push(`• ${claveVieja.split('@')[0]} → ${claveLimpia.split('@')[0]} (sufijo dispositivo)`);
      } else {
        db[claveLimpia] = db[claveVieja];
        delete db[claveVieja];
        fusionadas++;
        detalle.push(`• ${claveVieja.split(':')[0]} (sufijo dispositivo quitado)`);
      }
    }

    const claves = Object.keys(db).filter((k) => k.endsWith('@lid'));

    for (const lidKey of claves) {
      const pnKey = await resolverId(sock, lidKey);

      if (pnKey === lidKey) {
        sinResolver++;
        continue;
      }

      if (db[pnKey]) {
        db[pnKey] = fusionarUsuarios(db[pnKey], db[lidKey]);
        delete db[lidKey];
        fusionadas++;
        detalle.push(`• ${lidKey.split('@')[0]} → ${pnKey.split('@')[0]}`);
      } else {
        db[pnKey] = db[lidKey];
        delete db[lidKey];
        fusionadas++;
        detalle.push(`• ${lidKey.split('@')[0]} → ${pnKey.split('@')[0]} (renombrada)`);
      }
    }

    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    const texto = `╭─❰ 🔧 MIGRACIÓN COMPLETA ❱──╮
│
│  ✅ Cuentas fusionadas/renombradas: ${fusionadas}
│  ⏳ Sin resolver todavía: ${sinResolver}
│
${detalle.length ? detalle.map((d) => `│  ${d}`).join('\n') + '\n│\n' : ''}${
      sinResolver > 0
        ? '│  ℹ️ Las que quedaron sin resolver se\n│  arreglarán solas apenas esos\n│  usuarios vuelvan a escribir en\n│  el grupo (podés correr .migrardb\n│  de nuevo más tarde).\n│\n'
        : ''
    }╰──────────────⧫`;

    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};
