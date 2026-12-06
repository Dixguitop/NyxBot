import dns from 'node:dns/promises';
import '../lib/network.js';
import { fetchSeguro, describirError } from '../utils/http.js';

const HOSTS = [
  ['AniList (.rw, .randomanime, .topanime)', 'https://graphql.anilist.co'],
  ['nekos.best (.tsundere, .hug, .kiss...)', 'https://nekos.best/api/v2/hug'],
  ['waifu.pics (.kill, .lick)', 'https://api.waifu.pics/sfw/kill'],
  ['waifu.im (.waifu, .cosplay...)', 'https://api.waifu.im/images?IncludedTags=waifu'],
  ['purrbot (gifs +18)', 'https://api.purrbot.site/v2/img/nsfw/neko/gif'],
  ['Genshin (.rw)', 'https://genshin.jmp.blue/characters'],
  ['WuWa (.rw)', 'https://wuwa-api.vercel.app/api/characters'],
  ['HSR (.rw)', 'https://hsr-api.vercel.app/api/v1/characters'],
  ['tikwm (.tiktok)', 'https://www.tikwm.com/api/'],
];

async function probarDns(host) {
  const v4 = await dns.resolve4(host).then((r) => `${r.length} IPv4`, () => 'sin IPv4');
  const v6 = await dns.resolve6(host).then((r) => `${r.length} IPv6`, () => 'sin IPv6');
  return `${v4}, ${v6}`;
}

async function probarFetch(url) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    return `✅ HTTP ${res.status} en ${Date.now() - t0} ms`;
  } catch (err) {
    return `❌ ${describirError(err)} tras ${Date.now() - t0} ms`;
  }
}

async function probarSeguro(url) {
  const t0 = Date.now();
  try {
    const res = await fetchSeguro(url, { timeoutMs: 8000 });
    return `✅ HTTP ${res.status} en ${Date.now() - t0} ms`;
  } catch (err) {
    return `❌ ${describirError(err)} tras ${Date.now() - t0} ms`;
  }
}

for (const [nombre, url] of HOSTS) {
  const host = new URL(url).hostname;
  console.log(`\n▶ ${nombre}\n  ${url}`);
  console.log(`  DNS:           ${await probarDns(host)}`);
  console.log(`  fetch normal:  ${await probarFetch(url)}`);
  console.log(`  fetchSeguro:   ${await probarSeguro(url)}`);
}
