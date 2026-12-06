export const caja = (t, ...l) =>
  `╭─❖ ${t} ❖─╮\n│\n${l.filter(Boolean).map((x) => `│  ${x}`).join('\n')}\n│\n╰──────────────────────╯`;

const pick = (d, ...claves) => {
  for (const k of claves) {
    const v = d?.[k];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return null;
};

const num = (v) => (typeof v === 'number' ? v.toLocaleString('es') : v);

export function formatearStalk(titulo, d, fallback) {
  const data = d && typeof d === 'object' ? d : {};
  const nombre = pick(data, 'full_name', 'fullName', 'name', 'nickname', 'title', 'username', 'handle') || fallback;
  const lineas = [
    `👤 ${nombre}`,
    pick(data, 'username', 'handle', 'unique_id') && `🔖 @${String(pick(data, 'username', 'handle', 'unique_id')).replace(/^@/, '')}`,
    pick(data, 'biography', 'bio', 'description', 'signature') && `📝 ${pick(data, 'biography', 'bio', 'description', 'signature')}`,
    pick(data, 'followers', 'follower_count', 'subscribers', 'subscriberCount') != null &&
      `👥 Seguidores: ${num(pick(data, 'followers', 'follower_count', 'subscribers', 'subscriberCount'))}`,
    pick(data, 'following', 'following_count') != null && `➡️ Siguiendo: ${num(pick(data, 'following', 'following_count'))}`,
    pick(data, 'posts', 'media_count', 'tweets', 'videos', 'videoCount', 'video_count') != null &&
      `📸 Publicaciones: ${num(pick(data, 'posts', 'media_count', 'tweets', 'videos', 'videoCount', 'video_count'))}`,
    pick(data, 'likes', 'hearts', 'heart_count') != null && `❤️ Likes: ${num(pick(data, 'likes', 'hearts', 'heart_count'))}`,
    pick(data, 'views', 'viewCount') != null && `👁️ Vistas: ${num(pick(data, 'views', 'viewCount'))}`,
    pick(data, 'verified', 'is_verified') ? '✅ Verificado' : null,
    pick(data, 'url', 'link', 'profile_url') && `🔗 ${pick(data, 'url', 'link', 'profile_url')}`,
  ].filter(Boolean);

  if (lineas.length <= 2) {
    let json = JSON.stringify(data, null, 2);
    if (json.length > 1500) json = json.slice(0, 1500) + '\n…';
    return caja(titulo, ...json.split('\n'));
  }
  return caja(titulo, ...lineas);
}

export function fotoDePerfil(d) {
  return pick(d, 'profile_pic_url', 'profilePic', 'profile_image', 'avatar', 'avatarUrl', 'avatar_url', 'thumbnail', 'image', 'picture');
}
