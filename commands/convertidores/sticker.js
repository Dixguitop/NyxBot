import { marco } from '../../utils/diseno.js';

import { downloadContentFromMessage } from '@whiskeysockets/baileys'
import { numeroDe, duracionLegible } from '../../lib/usuario.js'
import { crearSticker, ponerMetadatos, enviarSticker, MAX_VIDEO_SECONDS } from '../../lib/sticker.js'
import { metaFinal } from '../../lib/stickerMeta.js'
import { PREFIXES, isOwner, normalizeNumber } from '../../config/config.js'
import { resolverId } from '../../lib/resolveJid.js'
import { obtenerJSON, marcarCambio } from '../../lib/jsonStore.js'

const MAX_LOTE = 10
const PAUSA_ENTRE_STICKERS_MS = 700
const TIEMPO_MIN_SEG = 10
const TIEMPO_MAX_SEG = 3600
const RUTA_CFG = './data/stickerlote.json'

function cfg() {
  const d = obtenerJSON(RUTA_CFG, {})
  if (typeof d.tiempoSeg !== 'number') d.tiempoSeg = 0
  return d
}

const SUBS_AUDIO = ['audio', 'a', 'sonido']
const pideAudio = (v) => SUBS_AUDIO.includes(String(v || '').toLowerCase())

const sesiones = new Map()
const escuchando = new WeakSet()

const caja = (titulo, lineas) =>
  `╭─❖「 ${titulo} 」❖─╮\n│\n${lineas.map((l) => `│ ${l}`).join('\n')}\n│\n╰──────────────⬣`

const enviar = (sock, from, text, quoted) => sock.sendMessage(from, { text }, { quoted })

const reaccionar = (sock, msg, emoji) =>
  sock
    .sendMessage(msg.key.remoteJid, { react: { text: emoji, key: msg.key } }, { quoted: undefined })
    .catch(() => {})

const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

function desenvolverMensaje(message) {
  if (!message) return message
  if (message.ephemeralMessage) return desenvolverMensaje(message.ephemeralMessage.message)
  if (message.viewOnceMessage) return desenvolverMensaje(message.viewOnceMessage.message)
  if (message.viewOnceMessageV2) return desenvolverMensaje(message.viewOnceMessageV2.message)
  if (message.viewOnceMessageV2Extension) return desenvolverMensaje(message.viewOnceMessageV2Extension.message)
  if (message.documentWithCaptionMessage) return desenvolverMensaje(message.documentWithCaptionMessage.message)
  return message
}

function extraerMedia(m) {
  if (!m) return null
  if (m.imageMessage) return { media: m.imageMessage, esVideo: false, tipo: 'image', ext: 'jpg' }
  if (m.videoMessage) return { media: m.videoMessage, esVideo: true, tipo: 'video', ext: 'mp4' }
  const doc = m.documentMessage
  const mime = doc?.mimetype || ''
  if (doc && (mime.startsWith('video/') || mime === 'image/gif')) {
    return { media: doc, esVideo: true, tipo: 'document', ext: mime === 'image/gif' ? 'gif' : 'mp4' }
  }
  if (doc && mime.startsWith('image/')) return { media: doc, esVideo: false, tipo: 'document', ext: 'png' }
  return null
}

async function descargar(media, tipo) {
  const stream = await downloadContentFromMessage(media, tipo)
  const trozos = []
  for await (const t of stream) trozos.push(t)
  const buf = Buffer.concat(trozos)
  if (!buf.length) throw new Error('No se pudo descargar la media')
  return buf
}

async function claveDe(sock, msg) {
  const from = msg.key.remoteJid
  const crudo = msg.key.fromMe ? sock.user?.id : msg.key.participant || from
  const real = await resolverId(sock, crudo)
  return { from, k: `${from}|${normalizeNumber(real)}` }
}

function armarTimer(k) {
  const s = sesiones.get(k)
  if (!s) return
  clearTimeout(s.timer)
  s.timer = null
  const seg = cfg().tiempoSeg
  if (!seg) return
  s.timer = setTimeout(() => {
    finalizar(k, 'tiempo').catch((e) => console.error('[STICKER LOTE] Error al cerrar por tiempo:', e))
  }, seg * 1000)
  s.timer.unref?.()
}

function agregar(s, k, msg, extraida) {
  const { media, esVideo, tipo, ext } = extraida
  if (s.items.length >= MAX_LOTE) return reaccionar(s.sock, msg, '❌')
  if (esVideo && (media.seconds || 0) > MAX_VIDEO_SECONDS) return reaccionar(s.sock, msg, '❌')

  const item = { msg, esVideo, ext, buffer: null, listo: null }
  item.listo = descargar(media, tipo)
    .then((buffer) => {
      item.buffer = buffer
      return reaccionar(s.sock, msg, '✔️')
    })
    .catch((err) => {
      console.error('[STICKER LOTE] No se pudo descargar:', err.message)
      const i = s.items.indexOf(item)
      if (i >= 0) s.items.splice(i, 1)
      return reaccionar(s.sock, msg, '❌')
    })
  s.items.push(item)
  armarTimer(k)
}

async function recolectar(sock, msg, type) {
  if (!sesiones.size || !msg.message) return
  if (type === 'append' && Date.now() - Number(msg.messageTimestamp) * 1000 > 30_000) return

  const m = desenvolverMensaje(msg.message)
  const extraida = extraerMedia(m)
  if (!extraida) return

  const caption = extraida.media.caption || ''
  if (PREFIXES.some((p) => caption.startsWith(p))) return

  const { k } = await claveDe(sock, msg)
  const s = sesiones.get(k)
  if (s) agregar(s, k, msg, extraida)
}

function asegurarEscucha(sock) {
  if (escuchando.has(sock.ev)) return
  escuchando.add(sock.ev)
  sock.ev.on('messages.upsert', ({ messages, type }) => {
    if (type !== 'notify' && type !== 'append') return
    for (const msg of messages) {
      recolectar(sock, msg, type).catch((e) => console.error('[STICKER LOTE]', e))
    }
  })
}

async function iniciarLote(sock, msg, from, conSonido = false) {
  const { k } = await claveDe(sock, msg)
  const previa = sesiones.get(k)
  if (previa) {
    return enviar(
      sock,
      from,
      caja('📦 𝗟𝗢𝗧𝗘 𝗔𝗖𝗧𝗜𝗩𝗢', [
        `✘ Ya tienes un lote abierto`,
        `   (${previa.items.length}/${MAX_LOTE}).`,
        '',
        '➤ Usa *.s end* para crearlos',
        '➤ o *.s cancelar* para descartarlos.',
      ]),
      msg
    )
  }

  const numero = numeroDe(sock, msg)
  const meta = metaFinal(numero, msg.pushName || numero)
  sesiones.set(k, { sock, from, meta, conSonido, items: [], timer: null })
  asegurarEscucha(sock)
  armarTimer(k)

  const seg = cfg().tiempoSeg
  const lineas = [
    `✎ Mándame hasta *${MAX_LOTE}* imágenes o videos.`,
    '✔️ = guardada   ❌ = rechazada',
    '',
    '➤ *.s end* → crear los stickers',
    '➤ *.s cancelar* → descartar todo',
    '',
    conSonido ? '🔊 Los videos conservarán su *sonido*.' : '🔇 Sin audio (usa *.s lote audio* para sonido).',
  ]
  if (seg) lineas.push('', `⏱️ Se cierra solo tras ${duracionLegible(seg * 1000)} sin actividad.`)
  return enviar(sock, from, caja('📦 𝗟𝗢𝗧𝗘 𝗜𝗡𝗜𝗖𝗜𝗔𝗗𝗢', lineas), msg)
}

async function finalizar(k, motivo = 'end', msgFin = null, sockActual = null) {
  const s = sesiones.get(k)
  if (!s) return false

  sesiones.delete(k)
  clearTimeout(s.timer)
  const { from, meta, conSonido } = s
  const sock = sockActual || s.sock
  const quotedFin = msgFin || undefined

  try {
    await Promise.allSettled(s.items.map((i) => i.listo))
    const items = s.items.filter((i) => i.buffer)

    if (!items.length) {
      await enviar(
        sock,
        from,
        caja('📦 𝗟𝗢𝗧𝗘 𝗩𝗔𝗖𝗜𝗢', ['✘ No mandaste ninguna imagen,', '   así que no hay nada que crear.']),
        quotedFin
      )
      return true
    }

    const cabecera = motivo === 'tiempo' ? '⏱️ Se acabó el tiempo del lote.\n│ ' : ''
    await enviar(
      sock,
      from,
      caja('⏳ 𝗣𝗥𝗢𝗖𝗘𝗦𝗔𝗡𝗗𝗢', [`${cabecera}🎨 Creando ${items.length} sticker${items.length === 1 ? '' : 's'}...`]),
      quotedFin
    )

    let fallos = 0
    let conSonido = 0
    let sinSonido = 0
    for (const item of items) {
      try {
        const data = await crearSticker(item.buffer, { esVideo: item.esVideo, ext: item.ext, meta, conSonido })
        const envio = await enviarSticker(sock, from, data, { quoted: item.msg })
        if (envio.conSonido) conSonido++
        else if (data.tuvoAudio) sinSonido++
      } catch (e) {
        fallos++
        console.error('[STICKER LOTE ERROR]', e)
      }
      item.buffer = null
      await esperar(PAUSA_ENTRE_STICKERS_MS)
    }

    if (fallos || sinSonido) {
      const lineas = []
      if (fallos) lineas.push(`✘ ${fallos} sticker${fallos === 1 ? '' : 's'} no se pudo crear.`)
      if (sinSonido) lineas.push(`🔇 ${sinSonido} salió${sinSonido === 1 ? '' : 'ieron'} sin sonido (no se pudo adjuntar).`)
      await enviar(sock, from, caja('⚠️ 𝗔𝗩𝗜𝗦𝗢', lineas), quotedFin)
    }
    console.log(`[STICKER LOTE] ${items.length - fallos} creados (${conSonido} con sonido), ${fallos} con error`)
    return true
  } finally {
    s.items = []
  }
}

function cancelarLote(k) {
  const s = sesiones.get(k)
  if (!s) return false
  clearTimeout(s.timer)
  sesiones.delete(k)
  s.items = []
  return true
}

async function configurarTiempo(sock, msg, from, valor) {
  if (!isOwner(msg)) {
    return enviar(sock, from, caja('🔒 𝗦𝗢𝗟𝗢 𝗢𝗪𝗡𝗘𝗥', ['✘ Solo el 👑 Owner puede cambiar', '   el tiempo del lote.']), msg)
  }

  const d = cfg()
  const v = String(valor || '').toLowerCase()

  if (!v) {
    const actual = d.tiempoSeg ? duracionLegible(d.tiempoSeg * 1000) : 'sin límite'
    return enviar(
      sock,
      from,
      caja('⏱️ 𝗧𝗜𝗘𝗠𝗣𝗢 𝗗𝗘𝗟 𝗟𝗢𝗧𝗘', [
        `✎ Actual: *${actual}*`,
        '',
        '➤ *.s tiempo 120* → 120 segundos',
        '➤ *.s tiempo 2m* → 2 minutos',
        '➤ *.s tiempo off* → sin límite',
      ]),
      msg
    )
  }

  let seg
  if (['off', 'no', '0', 'quitar'].includes(v)) {
    seg = 0
  } else {
    const m = v.match(/^(\d+)\s*(s|m)?$/)
    if (!m) {
      return enviar(sock, from, caja('❌ 𝗩𝗔𝗟𝗢𝗥 𝗜𝗡𝗩𝗔́𝗟𝗜𝗗𝗢', ['✘ Usa: *.s tiempo 120*, *.s tiempo 2m*', '   o *.s tiempo off*']), msg)
    }
    seg = Number(m[1]) * (m[2] === 'm' ? 60 : 1)
    if (seg < TIEMPO_MIN_SEG || seg > TIEMPO_MAX_SEG) {
      return enviar(
        sock,
        from,
        caja('❌ 𝗩𝗔𝗟𝗢𝗥 𝗙𝗨𝗘𝗥𝗔 𝗗𝗘 𝗥𝗔𝗡𝗚𝗢', [`✘ Entre ${TIEMPO_MIN_SEG} s y ${duracionLegible(TIEMPO_MAX_SEG * 1000)}.`]),
        msg
      )
    }
  }

  d.tiempoSeg = seg
  marcarCambio(RUTA_CFG, 500)
  for (const k of sesiones.keys()) armarTimer(k)

  return enviar(
    sock,
    from,
    caja('⏱️ 𝗧𝗜𝗘𝗠𝗣𝗢 𝗔𝗖𝗧𝗨𝗔𝗟𝗜𝗭𝗔𝗗𝗢', [
      seg
        ? `✔️ El lote se cerrará tras *${duracionLegible(seg * 1000)}*`
        : '✔️ El lote ya no tiene límite de tiempo.',
      ...(seg ? ['   sin actividad.'] : []),
    ]),
    msg
  )
}

export default {
  name: 'sticker',
  aliases: ['s', 'stiker', 'stic', 'figurinha'],
  description: '🎨 Convierte imagen, video o gif en sticker (sin audio). Con .s audio el video conserva su sonido (máx. 10 s). .s lote para varios',
  category: 'Convertidores',

  execute: async (sock, msg, args, from) => {
    const sub = (args[0] || '').toLowerCase()
    const conSonido = pideAudio(sub)

    if (sub === 'lote') return iniciarLote(sock, msg, from, pideAudio(args[1]))

    if (sub === 'end' || sub === 'fin') {
      const { k } = await claveDe(sock, msg)
      if (!sesiones.has(k)) {
        return enviar(
          sock,
          from,
          caja('📦 𝗦𝗜𝗡 𝗟𝗢𝗧𝗘', ['✘ No tienes un lote activo.', '', '➤ Empieza uno con *.s lote*']),
          msg
        )
      }
      return finalizar(k, 'end', msg, sock)
    }

    if (sub === 'cancelar') {
      const { k } = await claveDe(sock, msg)
      const hubo = cancelarLote(k)
      return enviar(
        sock,
        from,
        caja(
          hubo ? '🗑️ 𝗟𝗢𝗧𝗘 𝗖𝗔𝗡𝗖𝗘𝗟𝗔𝗗𝗢' : '📦 𝗦𝗜𝗡 𝗟𝗢𝗧𝗘',
          [hubo ? '✔️ Descarté todo lo guardado.' : '✘ No tienes un lote activo.']
        ),
        msg
      )
    }

    if (sub === 'tiempo') return configurarTiempo(sock, msg, from, args[1])

    const contextInfo =
      msg.message?.extendedTextMessage?.contextInfo ||
      msg.message?.imageMessage?.contextInfo ||
      msg.message?.videoMessage?.contextInfo

    if (!sub && sesiones.size && !contextInfo?.quotedMessage) {
      const propia = extraerMedia(desenvolverMensaje(msg.message))
      if (propia) {
        const { k } = await claveDe(sock, msg)
        const s = sesiones.get(k)
        if (s) return agregar(s, k, msg, propia)
      }
    }

    const targetMessage = desenvolverMensaje(contextInfo?.quotedMessage || msg.message)

    const imageMsg = targetMessage?.imageMessage
    const videoMsg = targetMessage?.videoMessage
    const stickerMsg = targetMessage?.stickerMessage
    const docMsg = targetMessage?.documentMessage
    const mimeDoc = docMsg?.mimetype || ''
    const docEsVideo = Boolean(docMsg) && (mimeDoc.startsWith('video/') || mimeDoc === 'image/gif')
    const docEsImagen = Boolean(docMsg) && mimeDoc.startsWith('image/') && mimeDoc !== 'image/gif'

    if (!imageMsg && !videoMsg && !stickerMsg && !docEsVideo && !docEsImagen) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖「 🖼️ 𝗦𝗧𝗜𝗖𝗞𝗘𝗥 𝗠𝗔𝗞𝗘𝗥 」❖─╮
│
│ ✘ Envía o responde a una
│    📷 imagen, 🎥 video o 🎞️ gif
│    para crear tu sticker.
│
│ ✎ *.s* → sticker SIN audio
│ 🔊 *.s audio* → video CON SONIDO
│    (atajo: *.s a*)
│
│ 📦 Para varios a la vez usa
│    *.s lote* y luego *.s end*
│    (*.s lote audio* para sonido)
│
╰──────────────⬣`,
        },
        { quoted: msg }
      )
    }

    if (videoMsg && (videoMsg.seconds || 0) > MAX_VIDEO_SECONDS) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖「 ⚠️ 𝗩𝗜𝗗𝗘𝗢 𝗠𝗨𝗬 𝗟𝗔𝗥𝗚𝗢 」❖─╮
│
│ ✘ El video supera el límite
│    de ⏱️ ${MAX_VIDEO_SECONDS} segundos.
│
│ ➤ Envía uno más corto e
│    inténtalo de nuevo.
│
╰──────────────⬣`,
        },
        { quoted: msg }
      )
    }

    const numero = numeroDe(sock, msg)
    const nombre = msg.pushName || numero
    const meta = metaFinal(numero, nombre)

    try {
      let data
      let eraVideo = false
      if (stickerMsg) {
        const original = await descargar(stickerMsg, 'sticker')
        data = { webp: ponerMetadatos(original, meta), esAnimado: Boolean(stickerMsg.isAnimated) }
      } else {
        await sock.sendMessage(
          from,
          { text: `╭─❖「 ⏳ 𝗣𝗥𝗢𝗖𝗘𝗦𝗔𝗡𝗗𝗢 」❖─╮\n│\n│ 🎨 Creando tu sticker...\n│\n╰──────────────⬣` },
          { quoted: msg }
        )
        const esVideo = Boolean(videoMsg) || docEsVideo
        eraVideo = esVideo
        const tipo = imageMsg ? 'image' : videoMsg ? 'video' : 'document'
        const ext = imageMsg ? 'jpg' : mimeDoc === 'image/gif' ? 'gif' : esVideo ? 'mp4' : 'png'
        const buffer = await descargar(imageMsg || videoMsg || docMsg, tipo)
        data = await crearSticker(buffer, { esVideo, ext, meta, conSonido })
      }

      const bytes = data.webp?.length || 0
      console.log(
        `[STICKER] bytes=${bytes} pidioAudio=${conSonido} audioFuente=${Boolean(data.tuvoAudio)} audioListo=${Boolean(data.audio?.length)} pack="${meta.pack}" autor="${meta.autor}"`
      )
      const envio = await enviarSticker(sock, from, data, { quoted: msg })
      console.log(`[STICKER] enviado conSonido=${envio.conSonido}${envio.error ? ' error=' + envio.error : ''}`)

      if (conSonido && eraVideo && !data.tuvoAudio) {
        await sock.sendMessage(
          from,
          { text: marco('🔇', 'SIN AUDIO', 'Ese video no tiene audio, así que el sticker salió normal.') },
          { quoted: msg }
        )
      }

      if (data.tuvoAudio && !envio.conSonido) {
        await sock.sendMessage(
          from,
          { text: marco('🔇', 'AVISO', 'El video tenía audio, pero el sticker salió *sin sonido* (no se pudo adjuntar). Revisa la consola del bot.') },
          { quoted: msg }
        )
      }
    } catch (e) {
      console.error('[STICKER ERROR]', e)
      await sock.sendMessage(
        from,
        {
          text:
`╭─❖「 ❌ 𝗘𝗥𝗥𝗢𝗥 」❖─╮
│
│ ✘ No fue posible crear
│    el sticker.
│
│ ➤ Inténtalo nuevamente 🔄
│
╰──────────────⬣`,
        },
        { quoted: msg }
      )
    }
  },
}
