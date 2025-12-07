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

        client.login(process.env.DISCORD_BOT_TOKEN);
    },
    client,
};
