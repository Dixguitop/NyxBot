const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.filter((x) => x !== null).map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

function icono(desc = '') {
  const d = desc.toLowerCase();
  if (/tormenta|thunder/.test(d)) return '⛈️';
  if (/nieve|snow|ventisca|aguanieve|sleet/.test(d)) return '❄️';
  if (/lluvia|llovizna|chubasco|rain|drizzle|shower/.test(d)) return '🌧️';
  if (/niebla|neblina|fog|mist|bruma/.test(d)) return '🌫️';
  if (/nublado|cubierto|overcast|cloud/.test(d)) return '☁️';
  if (/parcial|partly/.test(d)) return '⛅';
  if (/despejado|soleado|sunny|clear/.test(d)) return '☀️';
  return '🌡️';
}

const texto = (o) => o?.lang_es?.[0]?.value || o?.weatherDesc?.[0]?.value || '';

export default {
  name: 'clima',
  aliases: ['weather', 'tiempo'],
  category: 'Utilidades',
  description: '🌤️ Clima de una ciudad. Ej: .clima Bogotá',
  async execute(sock, msg, args, from) {
    const ciudad = args.join(' ').trim();
    if (!ciudad) {
      return sock.sendMessage(from, { text: caja('🌤️ *CLIMA*', '❗ Dime una ciudad.', '', '✎ *.clima* Medellín') });
    }
    await sock.sendMessage(from, { react: { text: '🌤️', key: msg.key } });
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 20_000);
      const res = await fetch(`https://wttr.in/${encodeURIComponent(ciudad)}?format=j1&lang=es`, {
        signal: ctl.signal, headers: { 'User-Agent': 'curl/8.0' },
      }).finally(() => clearTimeout(timer));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      const c = j.current_condition?.[0];
      if (!c) throw new Error('Sin datos');
      const area = j.nearest_area?.[0];
      const lugar = [area?.areaName?.[0]?.value, area?.country?.[0]?.value].filter(Boolean).join(', ') || ciudad;
      const desc = texto(c);
      const dias = (j.weather || []).slice(0, 3).map((d, i) => {
        const etiqueta = ['Hoy', 'Mañana', 'Pasado'][i];
        const dd = texto(d.hourly?.[4]);
        const lluvia = Math.max(...(d.hourly || []).map((h) => Number(h.chanceofrain || 0)), 0);
        return `${icono(dd)} *${etiqueta}:* ${d.mintempC}° / ${d.maxtempC}° · 🌧️ ${lluvia}%`;
      });
      await sock.sendMessage(from, {
        text: caja(
          `${icono(desc)} *CLIMA*`,
          `📍 *${lugar}*`, '',
          `${icono(desc)} ${desc}`,
          `🌡️ ${c.temp_C}°C (sensación ${c.FeelsLikeC}°C)`,
          `💧 Humedad: ${c.humidity}%`,
          `💨 Viento: ${c.windspeedKmph} km/h`,
          `☀️ Índice UV: ${c.uvIndex}`,
          '', '*Próximos días*', ...dias
        ),
      });
      await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
    } catch (e) {
      console.error('[.clima]', e.message);
      await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
      await sock.sendMessage(from, { text: caja('❌ *ERROR*', 'No encontré el clima de', `"${ciudad.slice(0, 40)}".`, 'Revisa el nombre o intenta luego.') });
    }
  },
};
