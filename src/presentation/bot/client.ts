import { onMemberJoined } from '../../infrastructure/welcome/discord.js';
import { getMusicService } from '../../application/music/service.js';
import { Client, Events, GatewayIntentBits } from 'discord.js';
import { createInteractionHandler } from './handler.js';
import type { Config } from '../../infrastructure/config/env.js';
import { logEvent } from '../../application/operations/service.js';
import { logRecord, observeDiscordRest, traceOperation } from '../../infrastructure/observability/logging.js';

export function createBot(config: Pick<Config, 'ownerIds' | 'dashboardOrigin'> & Partial<Pick<Config, 'audiusApiKey'>>) {
  const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMembers] });
  // Lavalink must attach its gateway connector before Discord emits clientReady.
  if (process.env.MUSIC_ENGINE === 'lavalink') getMusicService(client, config.audiusApiKey);
  observeDiscordRest(client.rest);
  const handleInteraction = createInteractionHandler(config);

  client.once(Events.ClientReady, (readyClient) => {
    console.info(`Bot conectado como ${readyClient.user.tag}.`);
    logRecord('bot.ready');
  });

  client.on(Events.GuildMemberAdd, onMemberJoined);
  client.on(Events.Error, () => {
    console.error('El cliente de Discord ha informado un error.');
    void logEvent('discord.error', 'El cliente de Discord ha informado un error.');
  });

  client.on(Events.InteractionCreate, (interaction) => {
    traceOperation(() => {
      const start = performance.now();
      const command = interaction.isCommand() ? interaction.commandName : interaction.isModalSubmit() ? 'modal' : 'component';
      const fields = { command, guildId: interaction.guildId };
      logRecord('bot.interaction.start', fields);
      void handleInteraction(interaction)
        .then(() => logRecord('bot.interaction.end', { ...fields, durationMs: Math.round(performance.now() - start), outcome: 'completed' }))
        .catch(() => logRecord('bot.interaction.end', { ...fields, durationMs: Math.round(performance.now() - start), outcome: 'failed' }));
    });
  });
  client.on(Events.ShardDisconnect, () => logRecord('bot.gateway.disconnected'));
  client.on(Events.ShardReconnecting, () => logRecord('bot.gateway.reconnecting'));
  return client;
}
