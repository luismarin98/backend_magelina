import { createWorldAccess } from '../adventure/world.js';
import { globalAdventureRoutes } from '../adventure/global.js';
import { adventureRoutes } from '../adventure/routes.js';
import { teamSpaceRoutes } from '../../application/moderation/team-space.js';
import { musicRoutes } from '../music/routes.js';
import { getMusicService } from '../../application/music/service.js';
import { moderationRoutes } from '../moderation/routes.js';
import { roleRoutes } from '../roles/routes.js';
import { channelRoutes } from '../channels/routes.js';
import { supportRoutes } from '../support/routes.js';
import { routeParam } from '../common/input.js';
import { projectRoutes } from '../projects/routes.js';
import { collaborationRoutes } from '../collaboration/routes.js';
import { automationRoutes } from '../automations/routes.js';
import { auditRoutes } from '../audit/routes.js';
import { operationRoutes } from '../operations/routes.js';
import { commandRoutes } from '../../application/operations/commands.js';
import { effectiveRole } from '../../application/operations/roles.js';
import { getResourceUsage } from '../../infrastructure/operations/resources.js';
import { guildAuthorization } from '../permissions/access.js';
import { permissionRoutes } from '../permissions/routes.js';
import { getSettings } from '../../application/settings/service.js';
import type { ManagementDependencies } from '../http/types.js';
import { Router } from 'express';
import { requireUser } from '../auth/routes.js';
import { isDatabaseReady } from '../../infrastructure/database/connection.js';
import { getDatabaseStorage } from '../../infrastructure/database/storage.js';
import { workflowRoutes } from '../workflow/routes.js';
import { knowledgeRoutes } from '../knowledge/routes.js';
import { personalRooms } from '../voiceRooms/personal.js';
import { roomRoutes } from '../voiceRooms/settings.js';
import { settingsRoutes } from '../settings/routes.js';

import { serializeBot } from '../../infrastructure/discord/images.js';
import { userIdentities } from '../../infrastructure/discord/user-identities.js';
import { commandCatalog } from '../bot/catalog.js';
import { news } from './news.js';
import { listBotGuilds } from '../../infrastructure/discord/bot-guilds.js';
import { adminGuildRoutes } from './admin-guilds.js';

export function managementRoutes({ bot, config }: ManagementDependencies) {
  const router = Router();
  // Public definitions only; all server data and publication actions remain authenticated.
  router.get('/commands/catalog', (_req, res) => res.json(commandCatalog()));
  router.use(requireUser);
  router.get('/news', (_req, res) => res.json({ items: news }));

  const access = guildAuthorization(bot, config);
  router.use('/adventure', globalAdventureRoutes(createWorldAccess(bot, access)));
  router.use('/guilds/:guildId/adventure', adventureRoutes(access));
  const requireGuildManager = access.requireNative;
  const identities = userIdentities(bot);
  router.get('/guilds/:guildId/users', access.requireAny, identities);

  router.use('/guilds/:guildId/work-items', workflowRoutes({ bot, requireCapability: access.requireCapability, dashboardOrigin: config.dashboardOrigin }));
  router.use('/guilds/:guildId/knowledge', knowledgeRoutes({ requireCapability: access.requireCapability }));
  router.use('/guilds/:guildId/my-room', personalRooms(access.requireMember));
  router.use('/guilds/:guildId/voice-rooms', roomRoutes(requireGuildManager));
  router.use('/guilds/:guildId/settings', settingsRoutes({ requireGuildManager }));

  router.use('/guilds/:guildId/projects', projectRoutes(access.requireCapability));
  router.use('/guilds/:guildId/collaboration', collaborationRoutes(access.requireCapability));
  router.use('/guilds/:guildId/automations', automationRoutes(access.requireCapability));
  router.use('/guilds/:guildId/audit-logs', auditRoutes(access.requireCapability));

  router.use('/guilds/:guildId/music', musicRoutes(access.requireCapability, getMusicService(bot, config.audiusApiKey), access.requireMember));
  router.use('/guilds/:guildId/team-space', teamSpaceRoutes(access, config.dashboardOrigin));
  router.use('/guilds/:guildId/moderation', moderationRoutes(access));
  router.use('/guilds/:guildId/permissions', permissionRoutes(requireGuildManager));
  router.get('/guilds/:guildId/access', access.requireMember, async (req, res) => {
    const settings = await getSettings(routeParam(req, 'guildId'));
    res.json({ ...req.guildAccess!, modules: settings.modules, reviewDays: settings.knowledge.reviewDays });
  });
  router.get('/guilds', async (req, res) => {
    res.json({ guilds: await access.listGuilds(req.session.accessToken!, req.session.user!.id) });
  });

  router.use('/guilds/:guildId/roles', roleRoutes(access));
  router.use('/guilds/:guildId/channels', channelRoutes(access));
  router.use('/guilds/:guildId/support', supportRoutes(access));

  router.use('/admin', async (req, res, next) => {
    if (!['owner', 'operator'].includes(await effectiveRole(req.session.user!.id, config))) {
      return res.status(403).json({ error: 'Acceso reservado a la administracion del bot.' });
    }
    next();
  });
  router.use('/admin/guilds', adminGuildRoutes(bot));
  router.use('/admin/operations', operationRoutes(config));
  router.get('/admin/resources', async (_req, res) => {
    res.set('Cache-Control', 'no-store').json(await getResourceUsage());
  });
  router.get('/admin/users', identities);
  router.use('/admin/commands', commandRoutes(config, undefined, bot));
  router.get('/admin/overview', async (_req, res) => {
    const guilds = await listBotGuilds(bot);
    const storage = await getDatabaseStorage();
    res.set('Cache-Control', 'no-store').json({
      bot: { ...serializeBot(bot.user), ready: bot.isReady(), name: bot.user?.username ?? null, uptimeMs: bot.uptime ?? 0 },
      database: { ready: isDatabaseReady(), storage },
      guildCount: guilds.length,
      guilds,
    });
  });
  return router;
}
