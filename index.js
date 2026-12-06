import './lib/network.js';
import 'dotenv/config';
import { startBot } from './lib/connection.js';
import { handleMessages } from './events/messages.js';
import { handleGroupParticipants } from './events/groupParticipants.js';
import { loadCommands } from './lib/loadCommands.js';
import { mostrarBanner } from './lib/consola/index.js';
import { anotar } from './lib/diagnostico.js';

process.on('uncaughtException', (err) => {
  console.error('⚠️ Excepción no capturada (no se cierra el bot):', err);
  anotar(`uncaughtException: ${err?.stack || err}`);
});

process.on('unhandledRejection', (reason) => {
  console.error('⚠️ Rechazo de promesa no manejado:', reason);
  anotar(`unhandledRejection: ${reason?.stack || reason}`);
});

async function main() {
  mostrarBanner();
  const commands = await loadCommands();
  anotar(`Inicio del bot (${commands.size} comandos, pid ${process.pid}, node ${process.version})`);

  await startBot((sock) => {
    handleMessages(sock, commands);
    handleGroupParticipants(sock);
  });
}

main().catch((err) => {
  console.error('❌ El bot no pudo arrancar:', err);
  anotar(`Fallo al arrancar: ${err?.stack || err}`);
  process.exit(1);
});
