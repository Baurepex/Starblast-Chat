module.exports = (socket, app) => {
    socket.on('setUsername', username => {
        const client = app.clients.get(socket.id);
        if (client && client.verified) {
            client.username = username;
            console.log(`👤 Username updated for ${socket.id}: ${username}`);
        }
    });

    socket.on('requestUserList', () => {
        const client = app.clients.get(socket.id);
        if (client && client.verified) {
            socket.emit('userList', {
                users: Array.from(app.clients.values())
                    .filter(c => c.verified && c.username)
                    .map(c => ({ username: c.username, connectedAt: c.connectedAt })),
            });
        }
    });
};
