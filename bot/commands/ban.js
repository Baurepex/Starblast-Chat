const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { execSync } = require('child_process');
const path = require('path');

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
                execSync(`git commit -m "Ban user ${userData.name} (${code}) via Discord"`, gitConfig);

                // Push with authenticated URL
                const remoteUrl = `https://${process.env.GITHUB_TOKEN}@github.com/Baurepex/Starblast-Chat.git`;
                execSync(`git push ${remoteUrl} HEAD:${branchName}`, gitConfig);

                gitSuccess = true;
                console.log(`✅ Pushed whitelist update to GitHub for ban of ${userData.name} (${code})`);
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
        const baseMessage = `✅ Successfully banned code \`${code}\` (${userData.name})${connectedClient ? '\n👢 User was connected and has been kicked.' : ''}`;
        const gitMessage = gitSuccess ? '\n✅ Whitelist pushed to GitHub - service will auto-deploy soon!' : '\n⚠️ Whitelist updated locally, but GitHub push failed. Check logs.';

        await interaction.reply({
            content: baseMessage + (process.env.GITHUB_TOKEN ? gitMessage : ''),
            ephemeral: true,
        });

        console.log(`🔨 Code ${code} banned by ${interaction.user.tag}`);
    },
};
