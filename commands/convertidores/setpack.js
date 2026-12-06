import { isOwner } from '../../config/config.js'
import { numeroDe } from '../../lib/usuario.js'
import { obtenerJSON, marcarCambio } from '../../lib/jsonStore.js'
import { metaFinal, guardarGlobal, parsearMeta, META_POR_DEFECTO, MAX_TEXTO } from '../../lib/stickerMeta.js'

const RUTA_META = './data/stickermeta.json'

function limpiarMetasDeUsuarios() {
  const d = obtenerJSON(RUTA_META, {})
  if (d.usuarios && Object.keys(d.usuarios).length) {
    d.usuarios = {}
    marcarCambio(RUTA_META, 500)
  }
}

export default {
  name: 'setpack',
  aliases: ['wm', 'setmeta', 'packname', 'setstickerinfo'],
  description: '👑 [OWNER] Cambia el pack y autor de todos los stickers. Ej: .setpack Mi Pack | Mi Autor',
  category: 'Dueño',

  execute: async (sock, msg, args, from) => {
    const responder = (text) => sock.sendMessage(from, { text }, { quoted: msg })

    if (!isOwner(msg)) {
      return responder('╭─❖ 🚫 *ACCESO DENEGADO* ❖─╮\n│\n│  Este comando es exclusivo\n│  del 👑 *Dueño* del bot.\n│\n╰──────────────────────╯')
    }

    limpiarMetasDeUsuarios()

    const numero = numeroDe(sock, msg)
    const nombre = msg.pushName || numero

    const ayuda = () => {
      const f = metaFinal(numero, nombre)
      return responder(
`╭─❖「 🏷️ 𝗠𝗘𝗧𝗔𝗗𝗔𝗧𝗢𝗦 」❖─╮
│
│ 📦 Pack: *${f.pack}*
│ ✍️ Autor: *${f.autor}*
│ 🌐 Aplican a todos los stickers
│
│ ✎ *.setpack* Pack | Autor
│ ✎ *.setpack* Pack
│ ✎ *.setpack* | Autor
│ ✎ *.setpack reset*
│
│ 🧩 Variables: {nombre} {numero}
│    {fecha} {bot}
│
╰──────────────⬣`
      )
    }

    if (!args.length) return ayuda()

    const primero = (args[0] || '').toLowerCase()

    if (['reset', 'reiniciar', 'borrar', 'default'].includes(primero)) {
      guardarGlobal({ ...META_POR_DEFECTO })
      const f = metaFinal(numero, nombre)
      return responder(
`╭─❖「 🔄 𝗥𝗘𝗦𝗘𝗧 」❖─╮
│
│ ✔ Volvieron los de por defecto
│ 📦 ${f.pack}
│ ✍️ ${f.autor}
│
╰──────────────⬣`
      )
    }

    const resto = primero === 'global' ? args.slice(1) : args
    const texto = resto.join(' ').replace(/\\n/g, '\n')

    const nuevo = parsearMeta(texto)
    if (nuevo.pack === undefined && nuevo.autor === undefined) return ayuda()

    guardarGlobal(nuevo)

    const f = metaFinal(numero, nombre)
    return responder(
`╭─❖「 ✅ 𝗚𝗨𝗔𝗥𝗗𝗔𝗗𝗢 」❖─╮
│
│ 🌐 Para todos los stickers
│ 📦 Pack: *${f.pack}*
│ ✍️ Autor: *${f.autor}*
│
│ 🎨 Máx. ${MAX_TEXTO} letras c/u.
│
╰──────────────⬣`
    )
  },
}
