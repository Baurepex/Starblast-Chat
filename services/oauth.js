const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const WHITELIST_PATH = path.join(__dirname, '..', 'whitelist.json');

module.exports = app => {
    const pendingAuth = new Map();

    app.oauth = {
        generateAuthUrl(code) {
            const state = crypto.randomBytes(16).toString('hex');
            pendingAuth.set(state, { code, expires: Date.now() + 600000 });

            setTimeout(() => pendingAuth.delete(state), 600000);

            const params = new URLSearchParams({
                client_id: process.env.DISCORD_OAUTH_CLIENT_ID,
                redirect_uri: process.env.DISCORD_OAUTH_REDIRECT_URI,
                response_type: 'code',
                scope: 'identify',
                state,
            });
            console.log(params.toString());
            return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
        },

        async exchangeCode(authCode, state) {
            const pending = pendingAuth.get(state);
            if (!pending) return null;

            try {
                const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams({
                        client_id: process.env.DISCORD_OAUTH_CLIENT_ID,
                        client_secret: process.env.DISCORD_OAUTH_CLIENT_SECRET,
                        grant_type: 'authorization_code',
                        code: authCode,
                        redirect_uri: process.env.DISCORD_OAUTH_REDIRECT_URI,
                    }),
                });

                if (!tokenResponse.ok) return null;

                const tokenData = await tokenResponse.json();

                const userResponse = await fetch('https://discord.com/api/users/@me', {
                    headers: { Authorization: `Bearer ${tokenData.access_token}` },
                });

                if (!userResponse.ok) return null;

                const userData = await userResponse.json();

                const whitelist = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));
                const userCode = pending.code;

                if (!whitelist[userCode]) {
                    pendingAuth.delete(state);
                    return null;
                }

                const avatarUrl = userData.avatar ? `https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.${userData.avatar.startsWith('a_') ? 'gif' : 'png'}?size=256` : null;

                whitelist[userCode] = {
                    ...whitelist[userCode],
                    discordId: userData.id,
                    discordUsername: userData.username,
                    avatar: avatarUrl,
                };

                fs.writeFileSync(WHITELIST_PATH, JSON.stringify(whitelist, null, 4));
                app.loadWhitelist();

                pendingAuth.delete(state);

                console.log(`✅ Linked Discord account ${userData.username} to code ${userCode}`);

                return { userData, code: userCode };
            } catch (error) {
                console.error('OAuth2 error:', error);
                return null;
            }
        },
    };
};
