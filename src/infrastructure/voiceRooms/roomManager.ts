import { manageRoom } from '../../application/voiceRooms/manageRoom.js';
import { ChannelType, PermissionFlagsBits as P, type Guild } from 'discord.js';
import { workflowError } from '../../domain/workflow/rules.js';
import { findOwned, TemporaryRoom, loadPolicy } from './repository.js';
import { ownsRoom, type RoomAction, type Privacy } from '../../domain/voiceRooms/ownership.js';
import { rulesOf, roomRules, matches } from './overwrites.js';
import { hasCode } from '../../shared/types/errors.js';

export async function context(guild: Guild, actorId: string) {
  const record = await findOwned(guild.id, actorId);
  if (!record) return null;
  const room = await guild.channels.fetch(record.channelId, { force: true }).catch((e: unknown) => {
    if (hasCode(e, 10003)) return null;
    throw e;
  });
  if (!room || room.type !== ChannelType.GuildVoice || !ownsRoom(record, guild.id, actorId, room.id)) return null;
  const actor = await guild.members.fetch({ user: actorId, force: true });
  if (!room.permissionsFor(actor).has(P.ViewChannel)) throw workflowError(403, 'Ya no puedes ver esta sala.');
  const me = await guild.members.fetchMe({ force: true });
  const permissions = room.permissionsFor(me);
  const policy = await loadPolicy(guild.id);
  const people = room.members.filter(m => !m.user.bot && m.id !== actorId).map(m => ({ id: m.id, name: m.displayName }));
  const mode: Privacy = record.privacy ?? 'open';
  const guests = record.guests ?? [];
  const parent = room.parent;
  const base = parent ? rulesOf(parent) : [];
  const synchronized = !!parent && matches(rulesOf(room), roomRules(base, guild.id, mode, [actorId, me.id, ...guests]));
  const canEdit = permissions.has(P.ManageChannels);
  const canAccess = synchronized && canEdit && permissions.has([P.ManageRoles, P.Connect, P.ViewChannel]);
  const view = { id: room.id, name: room.name, limit: room.userLimit, maximum: policy.limit,
    people, mode, guests, canEdit, canAccess, synchronized, count: room.members.size };
  return { record, room, actor, me, base, view };
}


export async function manage(guild: Guild, actorId: string, input: Record<string, unknown>) {
  const ctx = await context(guild, actorId);
  const failure = await manageRoom(ctx?.view, actorId, input, {
    alreadyOwns: async id => !!await findOwned(guild.id, id),
    present: id => !!ctx?.room.members.has(id),
    apply: command => apply(ctx!, command),
  });
  if (failure) throw workflowError(failure.status, failure.message);
}

async function apply(ctx: NonNullable<Awaited<ReturnType<typeof context>>>, command: RoomAction) {
  const { room, record, me, actor, base } = ctx;
  const guild = room.guild, actorId = actor.id;
  const filter = { _id: record._id, channelId: room.id, guildId: guild.id };
  const reason = 'Magelina · Gestión personal por ' + actorId;
  if (command.action === 'edit') {
    await room.edit({ name: command.name, userLimit: command.limit, reason });
  } else if (command.action === 'transfer') {
    const target = command.memberId;
    await TemporaryRoom.updateOne(filter, { $set: { ownerKey: guild.id + ':' + target } });
  } else {
    if (!room.parent) throw workflowError(403, 'Revisa los permisos de Magelina y la sincronización con la categoría.');
    const guests = command.guests.filter(id => id !== actorId);
    const members = await Promise.all(guests.map(user => guild.members.fetch({ user, force: true })
      .catch(() => { throw workflowError(400, 'No se pudo verificar a un invitado.'); })));
    const category = room.parent;
    if (command.mode !== 'open' && [actor, ...members].some(m => m.user.bot ||
      !category.permissionsFor(m).has([P.ViewChannel, P.Connect])))
      throw workflowError(403, 'Los invitados deben tener acceso a la categoría.');
    const rules = roomRules(base, guild.id, command.mode, [actorId, me.id, ...guests]);
    const previous = rulesOf(room);
    await room.permissionOverwrites.set(rules, reason);
    try {
      await TemporaryRoom.updateOne(filter, { $set: { privacy: command.mode, guests } });
    } catch (e) {
      await room.permissionOverwrites.set(previous, 'Magelina · Restaurar acceso');
      throw e;
    }
  }
}
