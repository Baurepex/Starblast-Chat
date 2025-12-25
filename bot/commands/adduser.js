const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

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

        // Git push logic
        let gitSuccess = false;
        if (process.env.GITHUB_TOKEN) {
            try {
                const repoPath = path.join(__dirname, '..', '..');
                const gitConfig = {
                    cwd: repoPath,
                    stdio: 'pipe',
                    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
                };

                const branchName = process.env.GITHUB_BRANCH || 'troller';

                // Ensure we're on the correct branch
                try {
                    const currentBranch = execSync('git rev-parse --abbrev-ref HEAD', gitConfig).toString().trim();
                    if (currentBranch !== branchName) {
                        execSync(`git checkout ${branchName}`, gitConfig);
                    }
                } catch (e) {
                    console.warn(`⚠️ Could not verify/checkout branch: ${e.message}`);
                }

                // Configure git
                execSync('git config user.email "bot@sbchat.local"', gitConfig);
                execSync('git config user.name "SBChat Bot"', gitConfig);

                // Stage and commit
                execSync('git add whitelist.json', gitConfig);
                execSync(`git commit -m "Add user ${name} (${code}) via Discord"`, gitConfig);

                // Push with authenticated URL
                const remoteUrl = `https://${process.env.GITHUB_TOKEN}@github.com/Baurepex/Starblast-Chat.git`;
                execSync(`git push ${remoteUrl} HEAD:${branchName}`, gitConfig);

                gitSuccess = true;
                console.log(`✅ Pushed whitelist update to GitHub for ${name} (${code})`);
            } catch (gitError) {
                console.error(`⚠️ Failed to push to GitHub:`, gitError.message);
                if (gitError.stderr) {
                    console.error('Git error details:', gitError.stderr.toString());
                }
            }
        } else {
            console.warn('⚠️ GITHUB_TOKEN not set, skipping Git push');
        }

        // Response to user
        const baseMessage = `✅ Successfully added user **${name}** with code \`${code}\``;
        const gitMessage = gitSuccess ? '\n✅ Whitelist pushed to GitHub - service will auto-deploy soon!' : '\n⚠️ Whitelist updated locally, but GitHub push failed. Check logs.';

        await interaction.reply({
            content: baseMessage + (process.env.GITHUB_TOKEN ? gitMessage : ''),
            ephemeral: true,
        });

        console.log(`✅ Added new user via Discord: ${name} (${code})`);
    },
};
