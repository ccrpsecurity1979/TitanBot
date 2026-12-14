import { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } from 'discord.js';
import { logger } from '../../utils/logger.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

const MESSAGE = 'ЛОНФ КРУТОЙ';

export default {
    data: new SlashCommandBuilder()
        .setName('lonf')
        .setDescription('Пишет «ЛОНФ КРУТОЙ» во всех текстовых чатах сервера')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setDMPermission(false),

    async execute(interaction) {
        if (!(await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral }))) return;

        const me = interaction.guild.members.me;
        const channels = interaction.guild.channels.cache.filter(
            c => [ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(c.type)
                && c.permissionsFor(me)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]),
        );

        let ok = 0, fail = 0;
        for (const channel of channels.values()) {
            try {
                await channel.send(MESSAGE);
                ok++;
            } catch (e) {
                fail++;
                logger.warn(`lonf: failed in ${channel.id}: ${e.message}`);
            }
        }
        await InteractionHelper.safeEditReply(interaction, { content: `Отправлено в ${ok} чатов, ошибок: ${fail}.` });
    },
};
