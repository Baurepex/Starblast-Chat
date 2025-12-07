const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');
const path = require('path');

const WHITELIST_PATH = path.join(__dirname, '..', '..', 'whitelist.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('adduser')
        .setDescription('Add a new user to the whitelist')
        .addUserOption(option => option.setName('user').setDescription('The user for this code').setRequired(true))
        .addStringOption(option => option.setName('code').setDescription('9-character access code').setRequired(true).setMinLength(9).setMaxLength(9))
        .addStringOption(option => option.setName('name').setDescription('User display name').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    global: true,

    async execute(interaction, client) {
        const code = interaction.options.getString('code').toUpperCase();
        const name = interaction.options.getString('name');
        const user = interaction.options.getUser('user');

        const whitelist = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));

        if (whitelist[code]) {
            return interaction.reply({
                content: `❌ Code \`${code}\` already exists in the whitelist!`,
                ephemeral: true,
            });
        }

        whitelist[code] = {
            name,
            webhook: null,
            discordId: user.id,
            discordUsername: user.username,
            avatar: user.displayAvatarURL({ extension: 'png', forceStatic: true, size: 256 }),
        };

        fs.writeFileSync(WHITELIST_PATH, JSON.stringify(whitelist, null, 4));

        client.app.loadWhitelist();

        await interaction.reply({
            content: `✅ Successfully added user **${name}** with code \`${code}\`\nWebhook created and ready to use!`,
            ephemeral: true,
        });

        console.log(`✅ Added new user via Discord: ${name} (${code})`);
    },
};
