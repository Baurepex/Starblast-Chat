module.exports = (socket, io, app) => {
    const CURRENT_VERSION = process.env.CLIENT_VERSION || '2.1.0';
    const verificationAttempts = new Map();
    const MAX_ATTEMPTS = 5;
    const ATTEMPT_WINDOW = 60000;

    socket.on('verifyCode', async data => {
        const { code, username, version, url } = data;
        const client = app.clients.get(socket.id);

        if (!client) return;

        if (client.verified) {
            return;
        }

        if (!code || typeof code !== 'string' || code.length !== 9 || !/^[A-Z0-9]{9}$/i.test(code)) {
            console.log(`⚠️ Invalid code format from ${socket.id}`);
            socket.emit('verifyFailed', { message: 'Invalid code format' });
            return;
        }

        if (!username || typeof username !== 'string' || username.length > 50) {
            console.log(`⚠️ Invalid username from ${socket.id}`);
            socket.emit('verifyFailed', { message: 'Invalid username' });
            return;
        }

        if (!version || version !== CURRENT_VERSION) {
            console.log(`⚠️ Outdated client version from ${username}: ${version || 'none'} (current: ${CURRENT_VERSION})`);
            socket.emit('verifyFailed', {
                message: `Outdated script! Your version: ${version || 'unknown'}, Required: ${CURRENT_VERSION}. Please update!`
            });
            return;
        }

        const now = Date.now();
        const attempts = verificationAttempts.get(socket.id) || { count: 0, resetTime: now + ATTEMPT_WINDOW };

        if (now > attempts.resetTime) {
            attempts.count = 0;
            attempts.resetTime = now + ATTEMPT_WINDOW;
        }

        if (attempts.count >= MAX_ATTEMPTS) {
            console.log(`⚠️ Too many verification attempts from ${socket.id}`);
            socket.emit('verifyFailed', { message: 'Too many attempts. Please wait a minute.' });
            return;
        }

        attempts.count++;
        verificationAttempts.set(socket.id, attempts);

        if (url && typeof url === 'string' && url.length < 2048) {
            try {
                const parsedUrl = new URL(url);
                if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
                    client.url = 'unknown';
                } else {
                    client.url = url;
                }
            } catch (e) {
                client.url = 'unknown';
            }
        } else {
            client.url = 'unknown';
        }

        console.log(`🔐 Verification attempt from ${socket.id} (${username}) [${client.url}]: ${code}`);

        if (app.isValidCode(code)) {
            const upperCode = code.toUpperCase();
            const userData = app.whitelist.get(code);

            if (userData.banned) {
                console.log(`🔨 Banned code attempt from ${username}: ${upperCode}`);
                app.discord.logFailed(username, code);
                socket.emit('verifyFailed', { message: 'This code has been banned' });
                return;
            }

            client.verified = true;
            client.code = upperCode;
            client.username = username;
            client.realUser = userData.name;
            client.isAdmin = userData.admin === true;

            app.trackCodeUsage(code, username);
            console.log(`✅ ${username} successfully verified with code ${upperCode}${client.isAdmin ? ' [ADMIN]' : ''} [${url}]`);
            app.discord.logSuccess(username, upperCode, url);

            if (app.createWebhook) {
                await app.createWebhook(upperCode);
            }

            socket.emit('verifySuccess', {
                message: 'Verification successful! Welcome to the chat.',
                isAdmin: client.isAdmin
            });
            socket.emit('welcome', {
                history: app.messageHistory.get(),
                onlineUsers: Array.from(app.clients.values())
                    .filter(c => c.verified && c.username)
                    .map(c => c.username),
                isAdmin: client.isAdmin
            });

            app.discord.logConnect(username, upperCode, url);
            socket.broadcast.emit('userJoined', {
                username,
                message: `${username} joined the chat`,
                timestamp: new Date().toISOString(),
            });

            const verifiedUsers = Array.from(app.clients.values()).filter(c => c.verified && c.username);

            io.emit('onlineCountUpdate', {
                count: verifiedUsers.length,
                users: verifiedUsers.map(c => c.username),
            });

            console.log(`📊 Broadcasting online count: ${verifiedUsers.length} users`);
        } else {
            console.log(`❌ Invalid code from ${username}: ${code}`);
            app.discord.logFailed(username, code);
            socket.emit('verifyFailed', { message: 'Code invalid, please try again' });
        }
    });
};
