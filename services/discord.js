module.exports = app => {
    const WEBHOOK_LOGS = process.env.DISCORD_WEBHOOK_LOGS;
    const WEBHOOK_CHAT = process.env.DISCORD_WEBHOOK_CHAT;

    const sendWebhook = async (webhookUrl, payload) => {
        if (!webhookUrl) return;

        // Add ?with_components=true when sending V2 components
        let urlToUse = webhookUrl;
        if (payload.components && !urlToUse.includes('with_components')) {
            urlToUse = urlToUse.includes('?') ? `${urlToUse}&with_components=true` : `${urlToUse}?with_components=true`;
        }

        try {
            const response = await fetch(urlToUse, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (!response.ok) console.error('Discord Webhook Error:', response.status);
        } catch (error) {
            console.error('Discord Webhook Error:', error.message);
        }
    };

    const createLogComponent = (emoji, title, description, color, code, url) => {
        const username = (description.match(/\*\*(.+?)\*\*/) || [])[1] || 'Unknown';
        const sanitizedUsername = username.replace(/[`*_~|]/g, '');
        const timestamp = new Date().toLocaleString('en-US', {
            timeZone: 'UTC',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });

        const components = [
            { type: 10, content: `### ${emoji} ${title}` },
            { type: 10, content: description },
            { type: 10, content: `👤 **Username**: \`${sanitizedUsername.substring(0, 50)}\`` },
            { type: 10, content: `🔑 **Code**: \`${code.substring(0, 9)}\`` },
        ];

        if (url) {
            try {
                const parsedUrl = new URL(url);
                const domain = parsedUrl.hostname;
                components.push({ type: 10, content: `🌐 **Location**: \`${domain}\`` });
                components.push({ type: 10, content: url });
            } catch {
                components.push({ type: 10, content: '🌐 **Location**: `invalid`' });
            }
        } else {
            components.push({ type: 10, content: '🌐 **Location**: `unknown`' });
        }

        components.push({ type: 10, content: `🕒 **Time**: \`${timestamp} UTC\`` });
        components.push({ type: 10, content: '*Starblast Chat System*' });

        return {
            flags: 32768, // IS_COMPONENTS_V2
            components: [
                {
                    type: 17, // Container component
                    accent_color: color,
                    components,
                },
            ],
        };
    };

    app.discord = {
        logSuccess: (username, code, url) => {
            sendWebhook(WEBHOOK_LOGS, createLogComponent('✅', 'Successful Verification', `**${username}** has verified`, 0x00ff88, code, url));
        },
        logFailed: (username, code) => {
            sendWebhook(WEBHOOK_LOGS, createLogComponent('❌', 'Failed Verification', `**${username}** tried invalid code`, 0xff0000, code, null));
        },
        logConnect: (username, code, url) => {
            sendWebhook(WEBHOOK_LOGS, createLogComponent('🔌', 'User Connected', `**${username}** joined the chat`, 0x0099ff, code, url));
        },
        logDisconnect: (username, code) => {
            sendWebhook(WEBHOOK_LOGS, createLogComponent('🔌', 'User Disconnected', `**${username}** left the chat`, 0x808080, code, null));
        },
        logChatMessage: (username, message) => {
            // Chat messages can remain plain content
            sendWebhook(WEBHOOK_CHAT, { content: `**${username}:** ${message}` });
        },
    };
};
