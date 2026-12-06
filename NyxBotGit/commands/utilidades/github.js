import { luxGithub } from '../../utils/luxinfinity.js';

const caja = (t, ...l) => `╭─❖ ${t} ❖─╮\n│\n${l.filter(Boolean).map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

export default {
  name: 'github',
  aliases: ['gh', 'gitinfo'],
  category: 'Utilidades',
  description: '🐙 Info de un usuario de GitHub. Ej: .github torvalds',
  async execute(sock, msg, args, from) {
    const user = args[0]?.replace(/^@/, '');
    if (!user) {
      return sock.sendMessage(from, {
        text: caja('🐙 *GITHUB*', '❗ Indica un usuario.', '', '✎ *.github* torvalds'),
      }, { quoted: msg });
    }
    const r = await luxGithub(user);
    if (!r.ok) {
      return sock.sendMessage(from, {
        text: caja('⚠️ *ERROR*', `No encontré a *${user}*.`, r.message || ''),
      }, { quoted: msg });
    }
    const d = r.data || {};
    return sock.sendMessage(from, {
      text: caja(
        '🐙 *GITHUB*',
        `👤 *${d.name || d.login || user}*`,
        d.bio ? `📝 ${d.bio}` : null,
        `📦 Repos: ${d.public_repos ?? '?'}`,
        `👥 Followers: ${d.followers ?? '?'}`,
        `🔗 ${d.html_url || 'https://github.com/' + user}`,
      ),
    }, { quoted: msg });
  },
};
