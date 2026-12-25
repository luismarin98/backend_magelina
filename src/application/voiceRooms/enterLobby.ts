import type { RoomPolicy } from '../../domain/voiceRooms/policy.js';

interface RoomPorts {
  existing(): Promise<string | null>;
  create(limit: number): Promise<string>;
  stillInLobby(): boolean;
  move(channelId: string): Promise<void>;
}

export async function enterLobby(policy: RoomPolicy, destination: string, ports: RoomPorts) {
  if (!policy.enabled || policy.lobbyId !== destination || !ports.stillInLobby()) return;
  const room = await ports.existing() ?? await ports.create(policy.limit);
  if (ports.stillInLobby()) await ports.move(room);
}

// Serialize provisioning and cleanup for the same guild in this bot process.
export function roomQueue() {
  const pending = new Map<string, Promise<void>>();
  return async (key: string, task: () => Promise<void>) => {
    const next = (pending.get(key) ?? Promise.resolve()).catch(() => {}).then(task);
    pending.set(key, next);
    try { await next; } finally { if (pending.get(key) === next) pending.delete(key); }
  };
}

export const serial = roomQueue();
