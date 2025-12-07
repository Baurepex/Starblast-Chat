require('dotenv').config();
const fs = require('fs');
const path = require('path');

const WHITELIST_PATH = path.join(__dirname, '..', '..', 'whitelist.json');

module.exports = client => {
    client.webhooks = {
        async cleanupOfflineWebhooks() {
            try {
                const channel = await client.channels.fetch(process.env.DISCORD_CHAT_CHANNEL_ID);
                const webhooks = await channel.fetchWebhooks();
                const whitelist = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));

                let cleaned = 0;

                for (const webhook of webhooks.values()) {
                    const hasWebhookUrl = Object.values(whitelist).some(
                        user => user.webhook === webhook.url || user.webhookId === webhook.id
                    );

                    if (hasWebhookUrl) {
                        await webhook.delete('Cleanup: User offline');
                        cleaned++;
                    }
                }

                for (const userData of Object.values(whitelist)) {
                    if (userData.webhook || userData.webhookId) {
                        userData.webhook = null;
                        userData.webhookId = null;
                    }
                }

                fs.writeFileSync(WHITELIST_PATH, JSON.stringify(whitelist, null, 4));

                if (cleaned > 0) {
                    console.log(`🗑️  Cleaned up ${cleaned} offline webhooks`);
                }
            } catch (error) {
                console.error('❌ Failed to cleanup webhooks:', error);
            }
        },

        async createWebhook(code, username, realUser) {
            const whitelist = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));
            const userData = whitelist[code];

            if (!userData) return null;

            try {
                const channel = await client.channels.fetch(process.env.DISCORD_CHAT_CHANNEL_ID);
                const webhooks = await channel.fetchWebhooks();

                const dynamicWebhooks = webhooks.filter(wh => wh.name !== 'Chat Fallback');

                let webhook;
                let usingFallback = false;

                if (dynamicWebhooks.size < 14) {
                    webhook = await channel.createWebhook({
                        name: userData.name,
                        avatar: userData.avatar || null,
                        reason: `Active user: ${code}`,
                    });
                    console.log(`✅ Created webhook for ${code}: ${userData.name}`);
                } else {
                    const fallbackUrl = process.env.DISCORD_FALLBACK_WEBHOOK_URL;
                    const fallbackData = await fetch(fallbackUrl).then(res => res.json());
                    webhook = { url: fallbackUrl, id: fallbackData.id };
                    usingFallback = true;
                    console.log(`⚠️  Using fallback webhook for ${code} (limit reached)`);
                }

                userData.webhook = webhook.url;
                userData.webhookId = webhook.id;
                userData.usingFallback = usingFallback;
                whitelist[code] = userData;

                fs.writeFileSync(WHITELIST_PATH, JSON.stringify(whitelist, null, 4));

                return webhook.url;
            } catch (error) {
                console.error(`❌ Failed to create webhook for ${code}:`, error);
                return null;
            }
        },

        async deleteWebhook(code) {
            const whitelist = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));
            const userData = whitelist[code];

            if (!userData || !userData.webhookId) return;

            try {
                if (!userData.usingFallback) {
                    const channel = await client.channels.fetch(process.env.DISCORD_CHAT_CHANNEL_ID);
                    const webhooks = await channel.fetchWebhooks();
                    const webhook = webhooks.get(userData.webhookId);

                    if (webhook) {
                        await webhook.delete(`User disconnected: ${code}`);
                        console.log(`🗑️  Deleted webhook for ${code}`);
                    }
                }

                userData.webhook = null;
                userData.webhookId = null;
                userData.usingFallback = false;
                whitelist[code] = userData;

                fs.writeFileSync(WHITELIST_PATH, JSON.stringify(whitelist, null, 4));
            } catch (error) {
                console.error(`❌ Failed to delete webhook for ${code}:`, error);
            }
        },

        async sendMessage(code, content, username, realUser) {
            const whitelist = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));
            const userData = whitelist[code];

            if (!userData || !userData.webhook) return false;

            try {
                const sanitizedContent = content.substring(0, 2000);
                const sanitizedUsername = username.substring(0, 80);
                const sanitizedRealUser = realUser.substring(0, 80);

                let messageContent;
                let displayUsername;

                if (userData.usingFallback) {
                    messageContent = `**${sanitizedUsername}** (${sanitizedRealUser})\n${sanitizedContent}\n-# Code: \`${code}\``;
                    displayUsername = 'Chat Fallback';
                } else {
                    messageContent = `(${sanitizedUsername})\n${sanitizedContent}\n-# Code: \`${code}\``;
                    displayUsername = userData.name.substring(0, 80);
                }

                await fetch(userData.webhook, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        content: messageContent,
                        username: displayUsername,
                        avatar_url: userData.avatar || null,
                    }),
                });

                return true;
            } catch (error) {
                console.error(`❌ Failed to send webhook message for ${code}:`, error);
                return false;
            }
        },
    };
};
