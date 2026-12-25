export type Privacy = 'open' | 'locked' | 'private';
export type RoomAction =
  | { action: 'edit'; name: string; limit: number }
  | { action: 'transfer'; memberId: string }
  | { action: 'access'; mode: Privacy; guests: string[] };

const snowflake = (v: unknown): v is string => typeof v === 'string' && /^\d{17,20}$/.test(v);

export function parseAction(value: unknown, maximum: number): RoomAction | null {
  if (!value || typeof value !== 'object') return null;
  const { action, name, limit, memberId, mode, guests } = value as Record<string, unknown>;
  if (action === 'edit' && typeof name === 'string' && name.trim() && name.length <= 80 &&
    !/[\x00-\x1f\x7f]/.test(name) && typeof limit === 'number' && Number.isInteger(limit) && limit >= 1 && limit <= maximum)
    return { action, name: name.trim(), limit };
  if (action === 'transfer' && snowflake(memberId)) return { action, memberId };
  if (action === 'access' && (mode === 'open' || mode === 'locked' || mode === 'private') &&
    Array.isArray(guests) && guests.length <= 10 && guests.every(snowflake))
    return { action, mode, guests: mode === 'open' ? [] : [...new Set(guests)] };
  return null;
}

export function ownsRoom(record: { _id: string; ownerKey?: string | null; guildId: string; channelId: string },
  guildId: string, actorId: string, channelId: string) {
  return record.guildId === guildId && record.channelId === channelId &&
    (record.ownerKey ?? record._id) === guildId + ':' + actorId;
}

export function canTransfer(mode: Privacy, target: string, actor: string, humans: string[], alreadyOwns: boolean) {
  return mode === 'open' && target !== actor && humans.includes(target) && !alreadyOwns;
}
