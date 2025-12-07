module.exports = (socket, io, app) => {
    socket.on('disconnect', async () => {
        const client = app.clients.get(socket.id);

        if (client && client.verified && client.username) {
            console.log(`🔌 Client disconnected: ${client.username} (Code: ${client.code})`);
            app.discord.logDisconnect(client.username, client.code);

            if (app.deleteWebhook) {
                await app.deleteWebhook(client.code);
            }

            socket.broadcast.emit('userLeft', {
                username: client.username,
                message: `${client.username} left the chat`,
                timestamp: new Date().toISOString(),
            });

            app.clients.delete(socket.id);
            const verifiedUsers = Array.from(app.clients.values()).filter(c => c.verified && c.username);

            io.emit('onlineCountUpdate', {
                count: verifiedUsers.length,
                users: verifiedUsers.map(c => c.username),
            });

            console.log(`📊 Broadcasting online count: ${verifiedUsers.length} users`);
        } else {
            console.log(`🔌 Unverified client disconnected: ${socket.id}`);
            app.clients.delete(socket.id);
        }
    });
};
