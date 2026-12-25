export interface RoomPolicy {
  enabled: boolean;
  lobbyId: string | null;
  limit: number;
  version: number;
}

export const defaults: RoomPolicy = { enabled: false, lobbyId: null, limit: 8, version: 0 };

export function parsePolicy(value: unknown): RoomPolicy | null {
  if (!value || typeof value !== 'object') return null;
  const { enabled, lobbyId, limit, version } = value as Partial<RoomPolicy>;
  if (typeof enabled !== 'boolean' || typeof version !== 'number' || !Number.isSafeInteger(version) || version < 0) return null;
  if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1 || limit > 99) return null;
  if (lobbyId !== null && (typeof lobbyId !== 'string' || !/^\d{17,20}$/.test(lobbyId))) return null;
  if (enabled && !lobbyId) return null;
  return { enabled, lobbyId, limit, version };
}

export function cleanupDecision(occupied: boolean, emptySince: number | null, now: number) {
  if (occupied) return emptySince === null ? 'keep' : 'reset';
  if (emptySince === null) return 'start';
  return now - emptySince >= 60_000 ? 'delete' : 'keep';
}
