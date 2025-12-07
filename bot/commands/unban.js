const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Unban a verification code')
        .addStringOption(option =>
            option
                .setName('code')
                .setDescription('The verification code to unban')
                .setRequired(true)
                .setMinLength(9)
                .setMaxLength(9)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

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

        if (!userData.banned) {
            return interaction.reply({
                content: `⚠️ Code \`${code}\` is not banned.`,
                ephemeral: true,
            });
        }

        app.whitelist.unban(code);

        await interaction.reply({
            content: `✅ Successfully unbanned code \`${code}\` (${userData.name})`,
        });

        console.log(`🔓 Code ${code} unbanned by ${interaction.user.tag}`);
    },
};
