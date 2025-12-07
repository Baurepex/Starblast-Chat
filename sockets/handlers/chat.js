const LZString = require('lz-string');

module.exports = (socket, io, app) => {
    const rateLimits = new Map();
    const MESSAGE_RATE_LIMIT = 10;
    const RATE_LIMIT_WINDOW = 10000;
    const MAX_MESSAGE_LENGTH = 5000;

    socket.on('chatMessage', data => {
        const client = app.clients.get(socket.id);

        if (!client || !client.verified || !client.username) {
            socket.emit('verifyRequired', { message: 'You must be verified to send messages' });
            return;
        }

        if (client.banned) {
            socket.emit('banned', { message: 'Your account is banned' });
            return;
        }

        const now = Date.now();
        const userRateLimit = rateLimits.get(socket.id) || { count: 0, resetTime: now + RATE_LIMIT_WINDOW };

        if (now > userRateLimit.resetTime) {
            userRateLimit.count = 0;
            userRateLimit.resetTime = now + RATE_LIMIT_WINDOW;
        }

        if (userRateLimit.count >= MESSAGE_RATE_LIMIT) {
            console.log(`⚠️ Rate limit exceeded for ${client.username}`);
            return;
        }

        userRateLimit.count++;
        rateLimits.set(socket.id, userRateLimit);

        if (!data || !data.message || typeof data.message !== 'string') {
            return;
        }

        if (!data.username || data.username !== client.username) {
            console.log(`⚠️ Username mismatch from ${socket.id}`);
            return;
        }

        if (typeof data.hue !== 'undefined' && (typeof data.hue !== 'number' || data.hue < 0 || data.hue > 360)) {
            data.hue = null;
        }

        if (data.nameColor && !/^#[0-9A-Fa-f]{6}$/.test(data.nameColor)) {
            data.nameColor = '#ffffff';
        }

        const decompressed = LZString.decompressFromUTF16(data.message);

        if (!decompressed || decompressed.length > MAX_MESSAGE_LENGTH) {
            console.log(`⚠️ Invalid or oversized message from ${client.username}`);
            return;
        }

        const message = {
            id: Date.now() + Math.random(),
            username: client.username,
            realUser: client.realUser,
            hue: data.hue,
            message: data.message,
            nameColor: data.nameColor || '#ffffff',
            timestamp: new Date().toISOString(),
            type: 'user',
        };

        app.messageHistory.add(message);
        io.emit('newMessage', message);

        console.log(`💬 ${message.username}: ${decompressed.substring(0, 100)}${decompressed.length > 100 ? '...' : ''}`);

        if (app.relayToDiscord) {
            app.relayToDiscord(client.code, decompressed, client.username, client.realUser);
        }
    });
};
