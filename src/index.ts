import { AdventureOffer, AdventureRun } from './infrastructure/database/models/AdventureExpedition.js';
import { AdventureInventory, AdventureListing, AdventureReceipt } from './infrastructure/database/models/AdventureEconomy.js';
import { startAdventureWorker } from './infrastructure/adventure/worker.js';
import { AdventureItem } from './infrastructure/database/models/AdventureItem.js';
import { startRooms } from './infrastructure/voiceRooms/discord.js';
import { TemporaryRoom, VoicePolicy } from './infrastructure/voiceRooms/repository.js';
import { WelcomeSettings, WelcomeClaim } from './infrastructure/welcome/repository.js';
import { AdventureCharacter, AdventureMembership, AdventureConfig } from './infrastructure/database/models/Adventure.js';
import { SupportAgent } from './infrastructure/database/models/SupportAgent.js';
import { TeamSpace } from './infrastructure/database/models/TeamSpace.js';
import { ModerationFollowup } from './infrastructure/database/models/ModerationFollowup.js';
import { getMusicService } from './application/music/service.js';
import { ModerationCase } from './infrastructure/database/models/ModerationCase.js';
import { GuildRoleBinding } from './infrastructure/database/models/GuildRoleBinding.js';
import { Project } from './infrastructure/database/models/Project.js';
import { CollaborationProfile, Mentorship } from './infrastructure/database/models/Collaboration.js';
import { AutomationRule, AutomationJob } from './infrastructure/database/models/Automation.js';
import { BotControl, SystemEvent } from './infrastructure/database/models/BotControl.js';
import { startAutomationWorker } from './infrastructure/automations/worker.js';
import type { Server } from 'node:http';
import type { Client } from 'discord.js';
import { createInterface } from 'node:readline';
import { readConfig } from './infrastructure/config/env.js';
import { startupErrorMessage } from './infrastructure/config/startup-error.js';
import type { StartupStage } from './infrastructure/config/startup-error.js';
import { connectDatabase, disconnectDatabase } from './infrastructure/database/connection.js';
import { createBot } from './presentation/bot/client.js';
import { createApp } from './presentation/api/app.js';
import { WorkItem } from './infrastructure/database/models/WorkItem.js';
import { KnowledgeArticle } from './infrastructure/database/models/KnowledgeArticle.js';
import { GuildSettings } from './infrastructure/database/models/GuildSettings.js';
import { GuildPolicy } from './infrastructure/database/models/GuildPolicy.js';
import { SupportTicket } from './infrastructure/database/models/SupportTicket.js';
import { SupportMessage } from './infrastructure/database/models/SupportMessage.js';
import { SupportConfig } from './infrastructure/database/models/SupportConfig.js';

let server: Server | undefined;
let bot: Client | undefined;
let stopping = false;
let stopWorker: (() => Promise<void>) | undefined;
let startupStage: StartupStage = 'configuration';

async function shutdown(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;

  const deadline = setTimeout(() => process.exit(1), 10000);
  try {
    if (server?.listening) {
      await new Promise<void>((resolve, reject) => {
        server!.close((error) => error ? reject(error) : resolve());
        server!.closeIdleConnections();
      });
    }
    await stopWorker?.();
    if (bot) await getMusicService(bot).dispose();
    await bot?.destroy();
    await disconnectDatabase();
  } catch {
    console.error('No se pudo completar el cierre del backend.');
    process.exitCode = 1;
  } finally {
    // Do not let a leaked socket or retry timer keep the stopped backend alive.
    // This guard does not keep a clean process alive, but still bounds a stuck exit.
    deadline.unref();
  }
}

process.once('SIGINT', () => void shutdown());
process.once('SIGTERM', () => void shutdown());
if (process.env.HOST_PC_CONTROL === 'true') {
  const control = createInterface({ input: process.stdin });
  control.on('line', line => { if (line === 'shutdown') { control.close(); process.stdin.pause(); void shutdown(); } });
  control.once('close', () => { process.stdin.pause(); void shutdown(); });
}

try {
  const config = readConfig();
  bot = createBot(config);
  startupStage = 'mongodb';
  await connectDatabase(config.mongoUri, config.dnsServers);
  startupStage = 'indexes';
  await WorkItem.init(); // Crea y verifica el indice unico antes de aceptar solicitudes.
  await KnowledgeArticle.init();
  await GuildSettings.init();
  await GuildPolicy.init();
  await GuildRoleBinding.init();
  await ModerationCase.init();
  await ModerationFollowup.init();
  await TeamSpace.init();
  await Promise.all([AdventureOffer.init(), AdventureRun.init(), AdventureInventory.init(), AdventureListing.init(), AdventureReceipt.init(), AdventureItem.init(), AdventureCharacter.init(), AdventureMembership.init(), AdventureConfig.init(), SupportTicket.init(), SupportMessage.init(), SupportConfig.init(), SupportAgent.init()]);
  await Promise.all([TemporaryRoom.init(), VoicePolicy.init(), WelcomeSettings.init(), WelcomeClaim.init(), Project.init(), CollaborationProfile.init(), Mentorship.init(), AutomationRule.init(), AutomationJob.init(), BotControl.init(), SystemEvent.init()]);
  startupStage = 'discord';
  if (!stopping) await bot.login(config.discordToken);
  if (!stopping) {
    startupStage = 'http';
    const app = createApp({ config, bot, isStopping: () => stopping });
    await new Promise<void>((resolve, reject) => {
      server = app.listen(config.port, config.bindHost, () => resolve());
      server.once('error', reject);
    });
    server!.on('error', () => {
      console.error('Error del servidor HTTP.');
      void shutdown(1);
    });
    const stopRooms = startRooms(bot);
    const stopAutomation = startAutomationWorker(bot), stopAdventure = startAdventureWorker(bot);
    stopWorker = async () => { await Promise.all([stopRooms(), stopAutomation(), stopAdventure()]); };
    getMusicService(bot, config.audiusApiKey).startMaintenance(bot);
    console.info(`API disponible en el puerto ${config.port}.`);
  }
} catch (cause) {
  console.error(startupErrorMessage(startupStage, cause));
  await shutdown(1);
}
