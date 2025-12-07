const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder().setName('monitor').setDescription('Monitor currently online users'),

    async execute(interaction, client) {
        const verifiedUsers = Array.from(client.app.clients.values()).filter(c => c.verified && c.username);

        let content = '# 📊 Online Users Monitor\n\n';

        if (verifiedUsers.length === 0) {
            content += '> **No users currently online**\n';
            content += '*Waiting for users to connect...*';
        } else {
            content += `### ${verifiedUsers.length} user${verifiedUsers.length === 1 ? '' : 's'} online\n\n`;

            verifiedUsers.forEach((user, index) => {
                const connectedTime = Math.floor((Date.now() - user.connectedAt.getTime()) / 1000 / 60);
                const timeStr = connectedTime < 1 ? 'just now' : `${connectedTime}m ago`;

                content += `**${index + 1}.** \`${user.username}\` — *${user.realUser}*\n`;
                content += `┗ 🔑 Code: \`${user.code}\` | ⏱️ Connected: ${timeStr}\n\n`;
            });
        }

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('refresh_monitor').setLabel('🔄 Refresh').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('close_monitor').setLabel('✖️ Close').setStyle(ButtonStyle.Secondary)
        );

        await interaction.reply({
            content,
            components: [row],
        });
    },
};
