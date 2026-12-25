import { Router, type RequestHandler } from 'express';
import { serial } from '../../application/voiceRooms/enterLobby.js';
import { context, manage } from '../../infrastructure/voiceRooms/roomManager.js';
import { suggestions } from '../../infrastructure/voiceRooms/suggestions.js';

export function personalRooms(guard: RequestHandler) {
  const router = Router({ mergeParams: true });
  router.use(guard);
  router.get('/', async (req, res) => {
    const ctx = await context(req.managedGuild!, req.session.user!.id);
    res.json({ room: ctx ? { ...ctx.view, suggestions: suggestions(ctx.room, ctx.actor, ctx.view.guests) } : null });
  });
  router.patch('/', async (req, res) => {
    const guild = req.managedGuild!, actorId = req.session.user!.id;
    await serial(guild.id, () => manage(guild, actorId, req.body));
    res.json({ ok: true });
  });
  return router;
}
