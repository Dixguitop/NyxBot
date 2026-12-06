const UA = {
  'User-Agent': 'NyxBot/2.0 (WhatsApp Bot)',
  Accept: 'application/json',
};


function luxNsfwFuente(categoria) {
  return {
    nombre: `luxinfinity-${categoria}`,
    url: `https://luxinfinity.vercel.app/api/nsfw/${categoria}`,
    headers: () => UA,
    extraer: (json) => {
      if (json?.status === false) return null;
      return json?.data?.url || json?.url || null;
    },
    tipo: 'imagen',
  };
}

function nsfwApi(categoria) {
  return {
    nombre: `n-sfw-${categoria}`,
    url: `https://api.n-sfw.com/nsfw/${categoria}`,
    headers: () => UA,
    extraer: (json) => json?.url || null,
    tipo: 'imagen',
  };
}

function waifuPics(tipo, categoria) {
  return {
    nombre: `waifu-pics-${tipo}-${categoria}`,
    url: `https://api.waifu.pics/${tipo}/${categoria}`,
    headers: () => UA,
    extraer: (json) => json?.url,
    tipo: 'imagen',
  };
}


function konachan(...tags) {
  const ban = '-loli -shota -child -underage -toddler -little_girl';
  const tagStr = [...tags, ban].join(' ');
  return {
    nombre: `konachan-${tags[0] || 'x'}`,
    url: `https://konachan.com/post.json?limit=12&tags=${encodeURIComponent(tagStr)}`,
    headers: () => UA,
    extraer: (json) => {
      if (!Array.isArray(json) || !json.length) return null;
      const seguros = json.filter((p) => {
        const t = String(p.tags || '').toLowerCase();
        return !/\bloli\b|\bshota\b|\bchild\b|\bunderage\b|\btoddler\b/.test(t);
      });
      const lista = seguros.length ? seguros : json;
      const pick = lista[Math.floor(Math.random() * lista.length)];
      return pick?.sample_url || pick?.jpeg_url || pick?.file_url || null;
    },
    tipo: 'imagen',
  };
}

function yandere(...tags) {
  const ban = '-loli -shota -child -underage -toddler -little_girl';
  const tagStr = [...tags, ban].join(' ');
  return {
    nombre: `yandere-${tags[0] || 'x'}`,
    url: `https://yande.re/post.json?limit=12&tags=${encodeURIComponent(tagStr)}`,
    headers: () => UA,
    extraer: (json) => {
      if (!Array.isArray(json) || !json.length) return null;
      const seguros = json.filter((p) => {
        const t = String(p.tags || '').toLowerCase();
        return !/\bloli\b|\bshota\b|\bchild\b|\bunderage\b|\btoddler\b/.test(t);
      });
      const lista = seguros.length ? seguros : json;
      const pick = lista[Math.floor(Math.random() * lista.length)];
      return pick?.sample_url || pick?.jpeg_url || pick?.file_url || null;
    },
    tipo: 'imagen',
  };
}

function purrbot(tipo, categoria, formato = 'gif') {
  return {
    nombre: `purrbot-${tipo}-${categoria}-${formato}`,
    url: `https://api.purrbot.site/v2/img/${tipo}/${categoria}/${formato}`,
    headers: () => UA,
    extraer: (json) => json?.link,
    tipo: formato === 'gif' ? 'gif' : 'imagen',
  };
}

export const CATEGORIAS = {
  cosplay: [
    waifuPics('sfw', 'waifu'),
    waifuPics('sfw', 'neko'),
    waifuPics('sfw', 'shinobu'),
  ],

  ass: [
    luxNsfwFuente('ass'),
    nsfwApi('ass'),
    nsfwApi('legs'),
  ],

  milf: [
    luxNsfwFuente('boobs'),
    nsfwApi('milf'),
    nsfwApi('hentai'),
  ],

  maid: [
    konachan('maid'),
    konachan('maid', 'rating:e'),
    yandere('maid'),
  ],

  hentai: [
    luxNsfwFuente('fuck'),
    nsfwApi('hentai'),
    nsfwApi('ecchi'),
    waifuPics('nsfw', 'waifu'),
  ],

  ero: [
    luxNsfwFuente('boobs'),
    nsfwApi('ecchi'),
    nsfwApi('hentai'),
  ],

  ecchi: [
    luxNsfwFuente('boobs'),
    nsfwApi('ecchi'),
    nsfwApi('legs'),
  ],

  paizuri: [
    luxNsfwFuente('boobs'),
    nsfwApi('paizuri'),
    nsfwApi('hentai'),
  ],

  oral: [
    luxNsfwFuente('blowjob'),
    nsfwApi('blowjob'),
    waifuPics('nsfw', 'blowjob'),
  ],

  selfies: [
    luxNsfwFuente('boobs'),
    nsfwApi('selfie'),
    nsfwApi('ecchi'),
  ],

  waifu: [
    luxNsfwFuente('ass'),
    nsfwApi('hentai'),
    nsfwApi('ecchi'),
    nsfwApi('neko'),
    waifuPics('nsfw', 'waifu'),
  ],

  variado: [
    luxNsfwFuente('ass'),
    luxNsfwFuente('boobs'),
    luxNsfwFuente('fuck'),
    nsfwApi('hentai'),
    nsfwApi('milf'),
    nsfwApi('ass'),
    nsfwApi('blowjob'),
  ],

  analgif: [
    luxNsfwFuente('anal'),
    purrbot('nsfw', 'anal', 'gif'),
  ],
  blowjobgif: [
    luxNsfwFuente('blowjob'),
    purrbot('nsfw', 'blowjob', 'gif'),
  ],
  cumgif: [
    luxNsfwFuente('cum'),
    purrbot('nsfw', 'cum', 'gif'),
  ],
  fuckgif: [
    luxNsfwFuente('fuck'),
    purrbot('nsfw', 'fuck', 'gif'),
  ],
  nekogif: [
    purrbot('nsfw', 'neko', 'gif'),
  ],
  pussylickgif: [
    luxNsfwFuente('pussylick'),
    purrbot('nsfw', 'pussylick', 'gif'),
  ],
  sologif: [
    luxNsfwFuente('solo'),
    purrbot('nsfw', 'solo', 'gif'),
  ],
  yurigif: [purrbot('nsfw', 'yuri', 'gif')],

  threesomefff: [
    luxNsfwFuente('yuri'),
    purrbot('nsfw', 'threesome_fff', 'gif'),
  ],
  threesomefmm: [
    luxNsfwFuente('fuck'),
    purrbot('nsfw', 'threesome_ffm', 'gif'),
  ],
  threesomemmf: [
    luxNsfwFuente('fuck'),
    purrbot('nsfw', 'threesome_mmf', 'gif'),
  ],

  boobs: [
    luxNsfwFuente('boobs'),
    nsfwApi('paizuri'),
    nsfwApi('ecchi'),
  ],
  gangbang: [
    luxNsfwFuente('gangbang'),
    nsfwApi('hentai'),
  ],
  yuri: [
    luxNsfwFuente('yuri'),
    nsfwApi('yuri'),
  ],
};

export const FUENTES_COSPLAY = CATEGORIAS.cosplay;
export const FUENTES_WAIFU = CATEGORIAS.waifu;
export const FUENTES_NSFW = CATEGORIAS.hentai;

export function fuentesNsfwPorTag(tag) {
  const t = String(tag || '').toLowerCase();
  return CATEGORIAS[t] || CATEGORIAS.hentai;
}
