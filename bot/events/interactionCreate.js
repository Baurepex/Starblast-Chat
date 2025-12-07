module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction, client);
            } catch (error) {
                console.error(`Error executing ${interaction.commandName}:`, error);
                const reply = { content: 'There was an error executing this command!', ephemeral: true };

                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp(reply);
                } else {
                    await interaction.reply(reply);
                }
            }
        } else if (interaction.isButton()) {
            if (interaction.customId === 'refresh_monitor') {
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

                await interaction.update({ content });
            } else if (interaction.customId === 'close_monitor') {
                await interaction.update({ content: '✅ Monitor closed.', components: [] });
            }
        }
    },
};
