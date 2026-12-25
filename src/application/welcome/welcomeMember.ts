import { greeting, type Arrival, type Welcome } from '../../domain/welcome/greeting.js';

interface WelcomePorts {
  load(): Promise<Welcome>;
  claim(): Promise<boolean>;
  publish(channelId: string, content: string): Promise<void>;
}

export async function welcomeMember(arrival: Arrival, ports: WelcomePorts, now = Date.now()) {
  // The gateway can announce an existing member on synchronization.
  if (arrival.bot || !arrival.joinedAt || now - arrival.joinedAt > 600_000) return 'ignored';
  const config = await ports.load();
  if (!config.enabled || !config.channelId) return 'disabled';
  if (!await ports.claim()) return 'duplicate';
  await ports.publish(config.channelId, greeting(config.message, arrival));
  return 'sent';
}
