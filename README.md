<div align="center">

<img src="assets/readme/banner.jpg" width="100%" alt="NyxBot">

<a href="https://wa.me/573142351317?text=Hola%2C%20tengo%20un%20problema%20con%20NyxBot"><img src="https://img.shields.io/badge/CONTACTO%20WHATSAPP-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" alt="CONTACTO WHATSAPP"></a>
<a href="https://github.com/Axelix09"><img src="https://img.shields.io/badge/CR%C3%89DITOS%20AXELIX09-F107A3?style=for-the-badge&logo=github&logoColor=white" alt="CR%C3%89DITOS AXELIX09"></a>
<a href="https://luxinfinity.vercel.app/dashboard"><img src="https://img.shields.io/badge/API%20LUXINFINITY-8A2BE2?style=for-the-badge&logo=vercel&logoColor=white" alt="API LUXINFINITY"></a>

<sub>💜 Gracias a <a href="https://github.com/Axelix09"><b>Axelix09</b></a> por <a href="https://luxinfinity.vercel.app/dashboard"><b>LuxInfinity</b></a>, la API que usa este bot · <a href="#-créditos">todos los créditos</a></sub>

<a href="#-qué-trae"><img src="https://img.shields.io/badge/COMANDOS-2b1d4f?style=for-the-badge&logo=gnubash&logoColor=white" alt="COMANDOS"></a>
<a href="#-requisitos"><img src="https://img.shields.io/badge/REQUISITOS-2b1d4f?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="REQUISITOS"></a>
<a href="#-instalación"><img src="https://img.shields.io/badge/INSTALACI%C3%93N-2b1d4f?style=for-the-badge&logo=termux&logoColor=white" alt="INSTALACI%C3%93N"></a>
<a href="#-configuración"><img src="https://img.shields.io/badge/CONFIGURAR-2b1d4f?style=for-the-badge&logo=dotenv&logoColor=white" alt="CONFIGURAR"></a>
<a href="#-vincular-whatsapp"><img src="https://img.shields.io/badge/VINCULAR-2b1d4f?style=for-the-badge&logo=whatsapp&logoColor=white" alt="VINCULAR"></a>

<a href="#-si-algo-falla"><img src="https://img.shields.io/badge/PROBLEMAS-2b1d4f?style=for-the-badge" alt="PROBLEMAS"></a>
<a href="#-antes-de-dejarlo-corriendo"><img src="https://img.shields.io/badge/SEGURIDAD-2b1d4f?style=for-the-badge" alt="SEGURIDAD"></a>
<a href="#-sub-bots"><img src="https://img.shields.io/badge/SUB%20BOTS-2b1d4f?style=for-the-badge" alt="SUB BOTS"></a>
<a href="#-estructura-del-proyecto"><img src="https://img.shields.io/badge/ESTRUCTURA-2b1d4f?style=for-the-badge" alt="ESTRUCTURA"></a>
<a href="#-licencia"><img src="https://img.shields.io/badge/LICENCIA-2b1d4f?style=for-the-badge&logo=gnu&logoColor=white" alt="LICENCIA"></a>
<a href="https://github.com/Dixguitop/NyxBot/fork"><img src="https://img.shields.io/badge/FORK-181717?style=for-the-badge&logo=github&logoColor=white" alt="FORK"></a>

# 🌙 NyxBot

**Bot de WhatsApp con RPG, IA, descargas, stickers y moderación para grupos.**
228 comandos en 12 categorías. Escribe `.menu` y míralos todos.

<img src="https://readme-typing-svg.demolab.com?font=Baloo+2&weight=600&size=22&duration=2800&pause=1200&color=C77DFF&background=FFFFFF00&center=true&vCenter=true&width=640&height=52&lines=RPG%2C%20gacha%20y%20duelos;descargas%20de%20todo;IA%2C%20stickers%20y%20edici%C3%B3n;moderaci%C3%B3n%20para%20grupos" alt="Qué trae NyxBot">

<img alt="Node 22 o más" src="https://img.shields.io/badge/node-%E2%89%A522-2b1d4f?style=flat-square&logo=nodedotjs&logoColor=white">
<img alt="Termux" src="https://img.shields.io/badge/termux-compatible-2b1d4f?style=flat-square&logo=android&logoColor=white">
<img alt="Baileys" src="https://img.shields.io/badge/baileys-7.0-2b1d4f?style=flat-square">
<img alt="Licencia GPL-3.0" src="https://img.shields.io/badge/licencia-GPL--3.0-F107A3?style=flat-square">

</div>

---

## ✨ Qué trae

| | | |
|:--|:--|:--|
| ⚔️ **RPG**<br>Pelear, minar, pescar, granja, tienda, banco, gacha y duelos | 🎉 **Diversión**<br>Juegos, matrimonios, memes, chistes y gestos | 🎌 **Anime**<br>Imágenes, búsqueda y top de animes |
| 📥 **Descargas**<br>YouTube, Spotify, TikTok, Instagram, Mega, Drive y más | 🔎 **Búsquedas**<br>Google, YouTube, Spotify, TikTok, Pinterest y apps | 🎨 **Stickers**<br>Stickers, attp, brat, emojimix y conversiones |
| 🖌️ **Edición**<br>Quitar fondo, mejorar, pixelar, blur y más | 🧰 **Utilidades e IA**<br>Chat con IA, imágenes, traductor, QR, clima y más | 🛡️ **Moderación**<br>Antilink, warns, bienvenida, kick y control del grupo |
| 👑 **Dueño**<br>Apagar comandos, ban, broadcast y sub bots | 🌐 **General**<br>Menú y ping | 🔞 **NSFW**<br>Contenido +18, se apaga con `.cmd off nsfw` |

---

## 🚀 Instalación

Instala Termux desde **F-Droid** o su GitHub (el de Play Store da errores). Después pega esto:

```bash
pkg update -y && pkg upgrade -y
pkg install -y nodejs git ffmpeg python libwebp tmux
pip install -U yt-dlp yt-dlp-ejs
git clone https://github.com/Dixguitop/NyxBot.git
cd NyxBot
cp .env.example .env
npm install
```

Si hiciste fork, clona el link de tu fork en vez del original. Revisa con `node -v` que tengas Node 22 o más.

Ahora configura el bot (siguiente sección) y préndelo:

```bash
bash iniciar.sh
```

La primera vez te pide vincular WhatsApp, mira [Vincular WhatsApp](#-vincular-whatsapp). Cuando conecte escribe `.ping` y `.menu`.

Para que siga prendido al cerrar Termux: `tmux new -s nyx`, luego `bash iniciar.sh`, y sales con `Ctrl + B` y `D`. Desactiva también la optimización de batería de Termux.

<details>
<summary><b>Otras formas de bajarlo: zip o fork editado en GitHub</b></summary>

**Con zip:**

1. En GitHub: Code, Download ZIP. Renómbralo a `NyxBot.zip` y extráelo con tu explorador de archivos.
2. Edita `config/config.js` y `.env` con un editor de texto (si no ves `.env.example`, activa "Mostrar archivos ocultos"; cópialo y llámalo `.env`).
3. Cópialo a Termux y entra a la carpeta que tenga el `package.json`:

```bash
cp -r ~/storage/downloads/NyxBot ~/
cd ~/NyxBot
npm install
```

Si no existe `~/storage`, corre antes `termux-setup-storage`. No lo ejecutes desde Descargas, Android no deja.

**Con fork:** edita `config/config.js` desde la web de GitHub (lápiz) y sube las imágenes del menú en `assets/menu` con Add file, Upload files. Luego clona tu fork.

**Otros sistemas (Linux, macOS, Windows):** necesitas Node 22+, ffmpeg y yt-dlp instalados. Prende con `npm start` en vez de `iniciar.sh`.

</details>

---

## 📋 Requisitos

- **Node.js 22 o más**, **ffmpeg** (con `libwebp`) y **git**.
- **yt-dlp** y **yt-dlp-ejs** (con Python y pip) para `.play` y las descargas de YouTube.
- Un número de WhatsApp para el bot (mejor uno secundario) e internet estable.

| Recurso | Mínimo | Recomendado |
|---|---|---|
| RAM libre | 512 MB | 1 GB o más |
| Almacenamiento libre | 1 GB | 2 GB o más |
| CPU | 1 núcleo | 2 núcleos |

- Los valores son aproximados: ffmpeg y las descargas grandes gastan más.
- Cada sub bot gasta RAM extra.
- En celular te va bien con Android de 3 GB de RAM o más.
- En un host necesitas Node 22, ffmpeg y yt-dlp, y que no borre `auth/`, `data/` ni `database/` al reiniciar. Muchos hosts gratis no dejan instalarlos.

---

## 🔑 Configuración

**Tu número de dueño.** En `config/config.js` (`nano config/config.js`), con código de país, sin `+` ni espacios:

```js
export const OWNER_NUMBER = '573001234567';
```

**Tus claves.** Abre el `.env` (`nano .env`; guardas con `Ctrl + O`, `Enter` y sales con `Ctrl + X`). Las claves van después del `=`, sin comillas ni espacios:

```env
GROQ_API_KEY=tu_clave_aqui
```

| Variable | Para qué sirve | Dónde sacarla | ¿Obligatoria? |
|---|---|---|---|
| `GROQ_API_KEY` | IA (la recomendada) | <https://console.groq.com/keys> | Una de las de IA |
| `GEMINI_API_KEY` | IA | <https://aistudio.google.com/apikey> | Una de las de IA |
| `OPENROUTER_API_KEY` | IA | <https://openrouter.ai/keys> | Una de las de IA |
| `CEREBRAS_API_KEY` | IA | <https://cloud.cerebras.ai> | Una de las de IA |
| `MISTRAL_API_KEY` | IA | <https://console.mistral.ai> | Una de las de IA |
| `REMOVEBG_API_KEY` | `.removebg` | <https://www.remove.bg/api> | No |
| `TENOR_API_KEY` | `.emojimix` | Tenor API (Google Cloud) | No |
| `R34_API_KEY` y `R34_USER_ID` | Búsqueda por tags +18 | rule34.xxx, Cuenta, API Access Credentials | No |

Con una sola clave de IA ya funciona todo. Si pones varias y una falla, el bot pasa a la siguiente.

<details>
<summary><b>Ajustes avanzados del <code>.env</code> (opcionales)</b></summary>

El `.env.example` ya trae valores por defecto. Cambia solo lo que necesites:

- `IA_PROVEEDORES`: orden de los proveedores de IA.
- `GROQ_MODEL`, `GEMINI_MODEL`, `OPENROUTER_MODEL`, `CEREBRAS_MODEL`, `MISTRAL_MODEL`: modelos de cada proveedor. Si uno deja de existir, cámbialo aquí.
- `IA_COOLDOWN_SEG`, `IA_MEMORIA_MAX`, `IA_TIMEOUT_SEG`: espera, memoria y tiempo máximo de la IA.
- `IA_PERSONALIDAD`: la personalidad de la IA.
- `R34_EXCLUIR`: tags que siempre se excluyen en las búsquedas +18.
- `PLAY_MAX_MIN`, `PLAY_MAX_MB`, `PLAY_SIMULTANEOS`, `PLAY_LIMITE_SEG`: límites de `.play`.
- `YT_MAX_MIN` y `DL_MAX_MB`: límites de las descargas.
- `FFMPEG_PATH` y `FFPROBE_PATH`: solo si ffmpeg no está en el `PATH`.

</details>

<details>
<summary><b>🍪 Cookies de YouTube (solo si <code>.play</code> falla)</b></summary>

Si hay un `cookies.txt` junto al `package.json`, el bot se lo pasa a yt-dlp solo.

1. Exporta las cookies de YouTube en formato **Netscape** con una extensión del navegador (en Android sirve Firefox).
2. Guárdalo como `cookies.txt` en la carpeta del bot y reinicia.

Usa una cuenta secundaria: las cookies son tu sesión. El `.gitignore` ya lo excluye.

</details>

---

## 🔗 Vincular WhatsApp

La primera vez que prendes el bot te pregunta cómo conectarlo:

| | 🔢 Código de 8 dígitos | 📷 Código QR |
|:--|:--|:--|
| **Cuándo** | El bot corre en el mismo celular donde tienes WhatsApp (Termux) | Tienes otro celular para escanear |
| **En la consola escribes** | `2` y el número del bot | `1` |

**Con código (la recomendada):**

1. Escribe `2` y el número del bot con código de país, sin `+` ni espacios (`573001234567`).
2. Sale un código como `ABCD-1234`.
3. En el WhatsApp de ese número: **Ajustes, Dispositivos vinculados, Vincular un dispositivo, Vincular con el número de teléfono**. Escribe el código.

**Con QR:** escribe `1` y escanéalo desde otro celular en **Dispositivos vinculados, Vincular un dispositivo**. Sale una sola vez: si se vence, cierra con `Ctrl + C` y préndelo otra vez.

**Para que no falle:**

- La sesión queda en `auth/`. Mientras exista, el bot se reconecta solo.
- Para vincular otro número: `rm -rf auth` y prende de nuevo.
- Sin consola interactiva (hosts), usa el QR automáticamente.
- No lo tengas prendido dos veces con la misma sesión.

---

## 🖼️ Menú con imágenes

Pon imágenes `.jpg` en `assets/menu/`. Cada `.menu` manda una al azar. Si la carpeta está vacía, manda el menú en texto.

---

## 🤖 Sub bots

`.serbot` (también `.subbot` y `.jadibot`) conecta otro número como sub bot, por QR o código. Cada uno guarda su sesión en `subbots/` y gasta RAM extra: si tu celular va justo, usa pocos o ninguno.

---

## 🧩 Estructura del proyecto

```text
index.js            arranque del bot
iniciar.sh          lanzador para Termux (reinicia solo si se cae)
config/config.js    prefijos, nombre del bot y número del dueño
commands/           los comandos, una carpeta por categoría
events/             mensajes, entradas y salidas de grupo
lib/                conexión, descargas, stickers, IA y sub bots
utils/              ayudas de diseño, APIs y búsquedas
database/           RPG, gacha, granja y personajes
data/               ajustes de grupos (antilink, bienvenida, warns, baneados)
assets/menu/        imágenes del menú
auth/               tu sesión de WhatsApp (se crea al vincular)
subbots/            sesiones de sub bots (se crea con .serbot)
```

Para respaldo guarda `database/`, `data/`, `.env` y `auth/`.

---

## 🔧 Si algo falla

- **`.play` no descarga o YouTube pide iniciar sesión:** `pip install -U yt-dlp yt-dlp-ejs`. Si sigue, usa el `cookies.txt`.
- **`npm install` falla con `sharp`:** `npm install --cpu=wasm32 sharp`.
- **El bot no responde:** revisa el prefijo (`.`, `/` o `#`) y que no estén activos `.gronly`, `.modoadmin` o el bot apagado en ese grupo con `.bot`.
- **"WhatsApp cerró la sesión":** `rm -rf auth` y vincula de nuevo.
- **"Hay otra instancia usando esta sesión":** `pkill -f "node index.js"` y préndelo una sola vez.
- **La IA no responde:** falta la clave en el `.env`.
- **Los comandos de dueño no funcionan:** revisa `OWNER_NUMBER`, sin `+` ni espacios.
- **Stickers animados quietos:** tu ffmpeg no trae `libwebp`. Reinstala con `pkg install ffmpeg libwebp`.
- **`node` con versión vieja:** `pkg upgrade` y revisa con `node -v` (necesitas 22+).
- **Error de límite en una descarga o búsqueda:** espera unos segundos y reintenta.

---

## 🔒 Antes de dejarlo corriendo

- No compartas `auth/` ni `subbots/`: ahí están las sesiones de WhatsApp.
- No subas `.env` ni `cookies.txt` (el `.gitignore` ya los excluye).
- `OWNER_NUMBER` es quien controla el bot: pon solo tu número.
- Si no quieres contenido +18: `.cmd off nsfw`.

---

## 📄 Licencia

NyxBot va con licencia **GPL-3.0**. Puedes usarlo, modificarlo y compartirlo, pero si publicas tu versión tiene que seguir siendo código abierto con la misma licencia y conservando los créditos. Está en [`LICENSE`](LICENSE).

---

## 💜 Créditos

- **[Axelix09](https://github.com/Axelix09):** gracias por sus APIs (LuxInfinity), usé muchas en el bot. Documentación: <https://luxinfinity.vercel.app/dashboard>
- [Baileys](https://github.com/WhiskeySockets/Baileys), [yt-dlp](https://github.com/yt-dlp/yt-dlp) y [FFmpeg](https://ffmpeg.org/).

## 📞 ¿Tienes algún problema?

Escríbeme a mi WhatsApp con lo que intentabas hacer y el error que sale en la consola.

<div align="center">

### 👉 [**Abrir mi WhatsApp (+57 314 235 1317)**](https://wa.me/573142351317?text=Hola%2C%20tengo%20un%20problema%20con%20NyxBot) 👈

<br>

<a href="https://github.com/Dixguitop/NyxBot/stargazers"><img src="https://img.shields.io/github/stars/Dixguitop/NyxBot?style=for-the-badge&logo=github&logoColor=white&color=8A2BE2&labelColor=2b1d4f" alt="Estrellas"></a>
<a href="https://github.com/Dixguitop/NyxBot/forks"><img src="https://img.shields.io/github/forks/Dixguitop/NyxBot?style=for-the-badge&logo=github&logoColor=white&color=F107A3&labelColor=2b1d4f" alt="Forks"></a>

<br>

Hecho por **Dixguitoop** 🌙

</div>

