import { ChannelType, PermissionFlagsBits as P } from 'discord.js';
import { obstacle } from '../../infrastructure/voiceRooms/permissions.js';
import { Router, type RequestHandler } from 'express';
import { workflowError } from '../../domain/workflow/rules.js';
import { parsePolicy } from '../../domain/voiceRooms/policy.js';
import { TemporaryRoom, loadPolicy, savePolicy } from '../../infrastructure/voiceRooms/repository.js';

export function roomRoutes(guard: RequestHandler) {
  const router = Router({ mergeParams: true });
  router.use(guard);
  router.get('/', async (req, res) => {
    const guild = req.managedGuild!;
    const [policy, channels, me, rooms, actor] = await Promise.all([
      loadPolicy(guild.id), guild.channels.fetch(), guild.members.fetchMe({ force: true }),
      TemporaryRoom.find({ guildId: guild.id }).lean(),
      req.guildAccess?.source === 'bot-owner' ? null : guild.members.fetch({ user: req.session.user!.id, force: true }),
    ]);
    const ids = new Set(rooms.map(r => r.channelId));
    const options = [...channels.values()].flatMap(c =>
      c?.type === ChannelType.GuildVoice && !ids.has(c.id) && (!actor || c.permissionsFor(actor).has(P.ViewChannel))
        ? [{ id: c.id, name: c.name, category: c.parent?.name, reason: obstacle(c, me) }] : []);
    res.json({ policy, options, active: rooms.length });
  });
  router.patch('/', async (req, res) => {
    const guild = req.managedGuild!, actorId = req.session.user!.id;
    const policy = parsePolicy(req.body);
    if (!policy) throw workflowError(400, 'Revisa el canal de entrada y el límite de participantes.');
    if (policy.enabled && policy.lobbyId) {
      const channel = (await guild.channels.fetch()).get(policy.lobbyId);
      if (channel?.type !== ChannelType.GuildVoice || await TemporaryRoom.exists({ channelId: channel.id }))
        throw workflowError(400, 'Elige un canal de voz permanente del servidor.');
      if (req.guildAccess?.source !== 'bot-owner' && !channel.permissionsFor(await guild.members.fetch({ user: actorId, force: true })).has(P.ViewChannel))
        throw workflowError(403, 'No tienes acceso a este canal.');
      const reason = obstacle(channel, await guild.members.fetchMe({ force: true }));
      if (reason) throw workflowError(400, reason);
    }
    const saved = await savePolicy(guild.id, actorId, policy);
    if (!saved) throw workflowError(409, 'La configuración cambió. Recarga antes de guardar.');
    res.json(saved);
  });
  return router;
}
