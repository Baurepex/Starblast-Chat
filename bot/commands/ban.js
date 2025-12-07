const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a verification code from accessing the chat')
        .addStringOption(option => option.setName('code').setDescription('The verification code to ban').setRequired(true).setMinLength(9).setMaxLength(9))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    global: true,

    async execute(interaction) {
        const code = interaction.options.getString('code').toUpperCase();
        const app = interaction.client.app;

        if (!app.whitelist.has(code)) {
            return interaction.reply({
                content: `❌ Code \`${code}\` does not exist in the whitelist.`,
                ephemeral: true,
            });
        }

        const userData = app.whitelist.get(code);

        if (userData.banned) {
            return interaction.reply({
                content: `⚠️ Code \`${code}\` is already banned.`,
                ephemeral: true,
            });
        }

        app.whitelist.ban(code);

        const connectedClient = Array.from(app.clients.entries()).find(([_, client]) => client.code === code && client.verified);

        if (connectedClient) {
            const [socketId, client] = connectedClient;
            const socket = app.io.sockets.sockets.get(socketId);

            if (socket) {
                socket.emit('banned', {
                    message: 'Your verification code has been banned.',
                });
                socket.disconnect(true);

                console.log(`🔨 Disconnected ${client.username} (${code}) - Code banned`);

                app.io.emit('userLeft', {
                    username: client.username,
                    message: `${client.username} was banned`,
                    timestamp: new Date().toISOString(),
                });

                app.clients.delete(socketId);
            }
        }

        await interaction.reply({
            content: `✅ Successfully banned code \`${code}\` (${userData.name})${connectedClient ? '\n👢 User was connected and has been kicked.' : ''}`,
        });

        console.log(`🔨 Code ${code} banned by ${interaction.user.tag}`);
    },
};
