require('dotenv').config();
const express = require('express');
const http = require('http');
const https = require('https');
const socketIO = require('socket.io');
const cors = require('cors');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
/*
const server = https.createServer(
    {
        key: fs.readFileSync('server.key'),
        cert: fs.readFileSync('server.cert'),
    },
    app
);*/
const io = socketIO(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
        credentials: true,
    },
});

app.use(cors());
app.use(express.json());

app.whitelist = new Map();
app.codeUsage = {};
app.clients = new Map();

require('./services/discord')(app);
require('./services/whitelist')(app);
require('./services/messageHistory')(app);
require('./services/oauth')(app);
require('./routes')(app);
require('./sockets')(io, app);

app.loadWhitelist();
app.loadRoutes();
io.initializeHandlers();

if (process.env.DISCORD_BOT_TOKEN) {
    const bot = require('./bot');
    bot.initialize(app, io);
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📋 Whitelist: ${app.whitelist.size} codes loaded`);
    console.log(`📊 Code Usage Tracking: Active`);
    console.log(`🔔 Discord Webhooks: ${process.env.DISCORD_WEBHOOK_LOGS ? '✅' : '❌'} Logs | ${process.env.DISCORD_FALLBACK_WEBHOOK_URL ? '✅' : '❌'} Fallback`);
    console.log(`🤖 Discord Bot: ${process.env.DISCORD_BOT_TOKEN ? '✅' : '❌'}`);
});




const {Client} = require('discord.js');




require('./test')(Client);
