const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('link')
        .setDescription('Link your Discord account to your chat access code')
        .addStringOption(option => option.setName('code').setDescription('Your 9-character access code').setRequired(true).setMinLength(9).setMaxLength(9)),
    global: true,

    async execute(interaction, client) {
        const code = interaction.options.getString('code').toUpperCase();

        if (!client.app.whitelist.has(code)) {
            return interaction.reply({
                content: `❌ Invalid access code: \`${code}\`\n\nPlease check your code and try again.`,
                ephemeral: true,
            });
        }

        const authUrl = client.app.oauth.generateAuthUrl(code);

        const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setLabel('🔗 Link Discord Account').setURL(authUrl).setStyle(ButtonStyle.Link));

        await interaction.reply({
            content: `# 🔗 Link Your Discord Account\n\n**Access Code:** \`${code}\`\n\nClick the button below to link your Discord account. This will:\n- Update your webhook with your Discord avatar\n- Use your Discord username automatically\n- Allow better tracking and monitoring\n\n*The link expires in 10 minutes.*`,
            components: [row],
            ephemeral: true,
        });
    },
};
