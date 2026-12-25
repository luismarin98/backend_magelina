export interface Welcome {
  enabled: boolean;
  channelId: string | null;
  message: string;
  version: number;
}

export const initialWelcome: Welcome = {
  enabled: false, channelId: null, version: 0,
  message: '¡Bienvenido, {user}! Ya somos {memberCount} en {organization}.',
};

export class InvalidWelcome extends Error {}

export function welcomeFrom(value: unknown): Welcome {
  if (!value || typeof value !== 'object') throw new InvalidWelcome('Configuración inválida.');
  const { enabled, channelId, message, version } = value as Partial<Welcome>;
  if (typeof enabled !== 'boolean' || typeof version !== 'number' || !Number.isSafeInteger(version) || version < 0)
    throw new InvalidWelcome('Configuración inválida.');
  if (channelId !== null && (typeof channelId !== 'string' || !/^\d{17,20}$/.test(channelId)))
    throw new InvalidWelcome('Canal inválido.');
  if (enabled && !channelId) throw new InvalidWelcome('Selecciona un canal para activar la bienvenida.');
  if (typeof message !== 'string' || !message.trim() || message.length > 1000)
    throw new InvalidWelcome('Escribe un mensaje de hasta 1000 caracteres.');
  if (/[{}]/.test(message.replace(/\{(user|username|organization|memberCount)\}/g, '')))
    throw new InvalidWelcome('Revisa las variables del mensaje.');
  return { enabled, channelId, message: message.trim(), version };
}

export interface Arrival {
  userId: string;
  username: string;
  organization: string;
  memberCount: number;
  bot: boolean;
  joinedAt: number;
}

export function greeting(template: string, arrival: Arrival) {
  const vars: Record<string, string> = {
    user: '<@' + arrival.userId + '>', username: arrival.username,
    organization: arrival.organization, memberCount: String(arrival.memberCount),
  };
  const text = template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key]);
  return text.length <= 2000 ? text : text.slice(0, 1999).replace(/[\uD800-\uDBFF]$/, '') + '…';
}
