import { ChannelType, PermissionFlagsBits as P, type GuildMember } from 'discord.js';
import { assertAvailable } from '../../application/operations/service.js';
import { logRecord } from '../observability/logging.js';
import { welcomeMember } from '../../application/welcome/welcomeMember.js';
import { loadWelcome, claimArrival } from './repository.js';

export async function onMemberJoined(member: GuildMember) {
  const { guild, user } = member;
  const guildId = guild.id;
  let stage = 'load';
  try {
    const result = await welcomeMember({
      userId: user.id, username: user.username, organization: guild.name,
      memberCount: guild.memberCount, bot: user.bot, joinedAt: member.joinedTimestamp ?? 0,
    }, {
      load: () => loadWelcome(guildId),
      claim: async () => {
        stage = 'availability';
        await assertAvailable(guildId);
        stage = 'claim';
        return claimArrival([guildId, user.id, member.joinedTimestamp].join(':'));
      },
      publish: async (id, content) => {
        stage = 'channel';
        const channel = await guild.channels.fetch(id);
        if (!channel || (channel.type !== ChannelType.GuildText && channel.type !== ChannelType.GuildAnnouncement)
          || channel.guildId !== guildId) throw new Error();
        stage = 'permissions';
        const me = await guild.members.fetchMe();
        if (!channel.permissionsFor(me)?.has([P.ViewChannel, P.SendMessages])) throw new Error();
        stage = 'send';
        await channel.send({ content, allowedMentions: { parse: [], users: [user.id] } });
      },
    });
    if (result === 'sent') logRecord('welcome.sent', { guildId, outcome: 'completed' });
  } catch {
    logRecord('welcome.failed', { guildId, outcome: 'failed', reason: stage });
  }
}
