import { PermissionFlagsBits as P, type GuildMember, type VoiceChannel } from 'discord.js';

export function obstacle(channel: VoiceChannel, me: GuildMember) {
  if (!channel.parent || !channel.permissionsLocked) return 'Usa una categoría con permisos sincronizados.';
  const permissions = channel.permissionsFor(me);
  if (!permissions.has([P.ViewChannel, P.Connect, P.MoveMembers, P.ManageChannels]))
    return 'Magelina necesita Ver canal, Conectar, Mover miembros y Gestionar canales.';
  return null;
}
