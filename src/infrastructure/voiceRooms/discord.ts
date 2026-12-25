import { ChannelType, Events, PermissionFlagsBits as P, type Client, type Guild, type VoiceState } from 'discord.js';
import { logRecord } from '../observability/logging.js';
import { hasCode } from '../../shared/types/errors.js';
import { assertAvailable } from '../../application/operations/service.js';
import { obstacle } from './permissions.js';
import { findOwned, TemporaryRoom, loadPolicy } from './repository.js';
import { cleanupDecision } from '../../domain/voiceRooms/policy.js';
import { enterLobby, serial } from '../../application/voiceRooms/enterLobby.js';


const occupied = (guild: Guild, id: string) => guild.voiceStates.cache.some(state => state.channelId === id);
const failure = (guildId: string, action: string) => logRecord('voice.rooms.failed', { guildId, action, outcome: 'failed' });

async function resolveChannel(guild: Guild, id: string) {
  try { return await guild.channels.fetch(id, { force: true }); }
  catch (error) { if (hasCode(error, 10003)) return null; throw error; }
}

async function join(state: VoiceState, lobbyId: string) {
  const guild = state.guild;
  const key = guild.id + ':' + state.id;
  const policy = await loadPolicy(guild.id);
  if (!policy.enabled || policy.lobbyId !== lobbyId) return;
  await assertAvailable(guild.id);
  const member = state.member ?? await guild.members.fetch(state.id);
  const lobby = guild.channels.cache.get(lobbyId);
  if (member.user.bot || lobby?.type !== ChannelType.GuildVoice || !lobby.parentId) return;
  const parent = lobby.parentId;
  const me = await guild.members.fetchMe();
  if (obstacle(lobby, me)) return failure(guild.id, 'permissions');
  await enterLobby(policy, lobbyId, {
    stillInLobby: () => member.voice.channelId === lobbyId,
    existing: async () => {
      const record = await findOwned(guild.id, state.id);
      if (!record) return null;
      const room = await resolveChannel(guild, record.channelId);
      if (room) return room.id;
      await TemporaryRoom.deleteOne({ _id: record._id, channelId: record.channelId });
      return null;
    },
    create: async limit => {
      const room = await guild.channels.create({
        type: ChannelType.GuildVoice, parent, userLimit: limit,
        name: 'Sala de ' + member.displayName.slice(0, 80), reason: 'Magelina · Sala temporal',
      });
      try { await TemporaryRoom.create({ _id: room.id, ownerKey: key, guildId: guild.id, channelId: room.id }); }
      catch (error) {
        if (!occupied(guild, room.id) && !await TemporaryRoom.exists({ channelId: room.id }))
          await room.delete('No se pudo registrar la sala temporal');
        throw error;
      }
      return room.id;
    },
    move: async id => {
      const room = guild.channels.cache.get(id);
      if (room?.type !== ChannelType.GuildVoice || room.parentId !== parent || room.full ||
        !room.permissionsFor(member).has([P.ViewChannel, P.Connect]) ||
        !room.permissionsFor(me).has([P.MoveMembers, P.Connect])) return;
      if (member.voice.channelId === lobbyId) await member.voice.setChannel(room, 'Magelina · Entrada a sala temporal');
    },
  });
}

async function inspect(guild: Guild, key: string) {
  const record = await TemporaryRoom.findById(key).lean();
  if (!record || !guild.available) return;
  const id = record.channelId;
  const filter = { _id: key, channelId: id };
  const decision = cleanupDecision(occupied(guild, id), record.emptySince ?? null, Date.now());
  if (decision === 'keep') return;
  if (decision !== 'delete') {
    await TemporaryRoom.updateOne(filter, { $set: { emptySince: decision === 'start' ? Date.now() : null } });
    return;
  }
  await assertAvailable(guild.id);
  const channel = await resolveChannel(guild, id);
  if (channel) {
    if (channel.guildId !== guild.id || channel.type !== ChannelType.GuildVoice ||
        !guild.available || !guild.client.isReady() || occupied(guild, id)) return;
    await channel.delete('Magelina · Sala temporal vacía');
  }
  await TemporaryRoom.deleteOne(filter);
}

export function startRooms(client: Client) {
  let stopped = false;
  const running = new Set<Promise<void>>();
  function track(task: Promise<void>) {
    running.add(task);
    void task.finally(() => running.delete(task));
  }
  const listener = (before: VoiceState, after: VoiceState) => {
    const id = after.channelId;
    if (!id || before.channelId === id || stopped) return;
    const guildId = after.guild.id;
    track((async () => {
      await TemporaryRoom.updateOne({ channelId: id, emptySince: { $ne: null } }, { $set: { emptySince: null } });
      if (!after.member?.user.bot) await serial(guildId, () => join(after, id));
    })().catch(() => failure(guildId, 'entry')));
  };
  client.on(Events.VoiceStateUpdate, listener);
  let scanning = false;
  async function sweep() {
    if (scanning || stopped || !client.isReady()) return;
    scanning = true;
    try {
      for await (const record of TemporaryRoom.find().lean().cursor()) {
        if (stopped) break;
        const guild = client.guilds.cache.get(record.guildId);
        if (guild?.available) await serial(guild.id, () => inspect(guild, record._id))
          .catch(() => failure(guild.id, 'cleanup'));
      }
    } catch { logRecord('voice.rooms.scan', { outcome: 'failed' }); }
    finally { scanning = false; }
  }
  const timer = setInterval(() => track(sweep()), 15_000);
  timer.unref();
  return async () => {
    stopped = true;
    client.off(Events.VoiceStateUpdate, listener);
    clearInterval(timer);
    await Promise.all(running);
  };
}
