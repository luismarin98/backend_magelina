import { PermissionFlagsBits as P, type VoiceChannel, type GuildMember } from 'discord.js';

// Only include existing guests and people in voice channels visible to this owner.
export function suggestions(room: VoiceChannel, actor: GuildMember, guests: string[]) {
  const results = new Map<string, { id: string; name: string; username: string }>();
  const add = (member: GuildMember | undefined | null) => {
    if (!member || member.user.bot || member.id === actor.id || results.has(member.id)) return;
    results.set(member.id, { id: member.id, name: member.displayName, username: member.user.username });
  };
  for (const id of guests) add(room.guild.members.cache.get(id));
  for (const state of room.guild.voiceStates.cache.values()) {
    if (!state.channel?.permissionsFor(actor).has(P.ViewChannel)) continue;
    const member = state.member;
    if (member && room.parent?.permissionsFor(member).has([P.ViewChannel, P.Connect])) add(member);
  }
  return [...results.values()];
}
