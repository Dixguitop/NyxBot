const TTL_MS = 5 * 60 * 1000;
const cache = new Map();

export const groupCache = {
  get(jid) {
    const entrada = cache.get(jid);
    if (!entrada) return undefined;
    if (entrada.hasta < Date.now()) {
      cache.delete(jid);
      return undefined;
    }
    return entrada.data;
  },
  set(jid, data) {
    cache.set(jid, { data, hasta: Date.now() + TTL_MS });
  },
  invalidar(jid) {
    cache.delete(jid);
  },
};

export function engancharGroupCache(sock) {
  const original = sock.groupMetadata.bind(sock);

  sock.groupMetadata = async (jid) => {
    const guardada = groupCache.get(jid);
    if (guardada) return guardada;
    const fresca = await original(jid);
    groupCache.set(jid, fresca);
    return fresca;
  };

  sock.ev.on('groups.upsert', (grupos) => {
    for (const g of grupos) groupCache.set(g.id, g);
  });
  sock.ev.on('groups.update', (cambios) => {
    for (const c of cambios) if (c.id) groupCache.invalidar(c.id);
  });
  sock.ev.on('group-participants.update', ({ id }) => {
    groupCache.invalidar(id);
  });
}
