module.exports = app => {
    app.get('/', (_req, res) => {
        res.json({
            status: 'Server running',
            time: new Date().toISOString(),
            connectedClients: app.clients.size,
            whitelistedCodes: app.whitelist.size,
            trackedCodes: Object.keys(app.codeUsage).length,
            discordWebhooksConfigured: {
                logs: !!process.env.DISCORD_WEBHOOK_LOGS,
                chat: !!process.env.DISCORD_WEBHOOK_CHAT,
            },
        });
    });

    app.get('/version', (_req, res) => {
        res.json({
            version: process.env.CLIENT_VERSION || '2.1.0',
        });
    });
};
