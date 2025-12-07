module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`🤖 Discord bot logged in as ${client.user.tag}`);
        client.user.setActivity('Chat Server', { type: 3 });

        await client.webhooks.cleanupOfflineWebhooks();

        client.app.createWebhook = async code => {
            await client.webhooks.createWebhook(code);
        };

        client.app.deleteWebhook = async code => {
            await client.webhooks.deleteWebhook(code);
        };

        client.app.relayToDiscord = async (code, message, username, realUser) => {
            await client.webhooks.sendMessage(code, message, username, realUser);
        };

        console.log('✅ Discord chat relay initialized');
    },
};
