import { OverwriteType, PermissionFlagsBits as P, type GuildChannel } from 'discord.js';
import type { Privacy } from '../../domain/voiceRooms/ownership.js';

interface Rule { id: string; type: OverwriteType; allow: bigint; deny: bigint }

export function rulesOf(channel: GuildChannel): Rule[] {
  return channel.permissionOverwrites.cache.map(o => ({ id: o.id, type: o.type, allow: o.allow.bitfield, deny: o.deny.bitfield }));
}

export function roomRules(base: Rule[], everyone: string, mode: Privacy, exceptions: string[]) {
  const rules = new Map(base.map(o => [o.id, { ...o }]));
  if (mode === 'open') return [...rules.values()];
  const mask = mode === 'private' ? P.Connect | P.ViewChannel : P.Connect;
  if (!rules.has(everyone)) rules.set(everyone, { id: everyone, type: OverwriteType.Role, allow: 0n, deny: 0n });
  for (const rule of rules.values()) {
    rule.allow &= ~mask;
    if (rule.id === everyone) rule.deny |= mask;
  }
  for (const id of exceptions) {
    const rule = rules.get(id) ?? { id, type: OverwriteType.Member, allow: 0n, deny: 0n };
    rule.allow |= mask;
    rule.deny &= ~mask;
    rules.set(id, rule);
  }
  return [...rules.values()].filter(o => o.allow || o.deny);
}

export function matches(actual: Rule[], expected: Rule[]) {
  const signature = (rules: Rule[]) => rules.filter(o => o.allow || o.deny)
    .map(o => [o.id, o.type, o.allow, o.deny].join(':')).sort().join(',');
  return signature(actual) === signature(expected);
}
