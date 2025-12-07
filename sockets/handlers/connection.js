module.exports = (socket, app) => {
    console.log('🔌 New client connected:', socket.id);

    app.clients.set(socket.id, {
        id: socket.id,
        username: null,
        verified: false,
        code: null,
        connectedAt: new Date(),
    });

    socket.emit('verifyRequired', { message: 'Please verify with /verify CODE' });
    socket.on('ping', () => socket.emit('pong', { timestamp: Date.now() }));
};
