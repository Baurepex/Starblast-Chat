require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildWebhooks,
    ],
});

client.commands = new Collection();

module.exports = {
    initialize: (app, io) => {
        client.app = app;
        client.io = io;

        require('./services/webhookManager')(client);
        require('./handlers/loadCommands')(client);
        require('./handlers/loadEvents')(client);

        app.createWebhook = client.webhooks.createWebhook.bind(client.webhooks);
        app.deleteWebhook = client.webhooks.deleteWebhook.bind(client.webhooks);
        app.sendWebhookMessage = client.webhooks.sendMessage.bind(client.webhooks);

        client.login(process.env.DISCORD_BOT_TOKEN);
    },
    client,
};
