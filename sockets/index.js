const handleConnection = require('./handlers/connection');
const handleVerification = require('./handlers/verification');
const handleChatMessage = require('./handlers/chat');
const handleUserEvents = require('./handlers/user');
const handleDisconnect = require('./handlers/disconnect');

module.exports = (io, app) => {
    io.initializeHandlers = () => {
        io.on('connection', socket => {
            handleConnection(socket, app);
            handleVerification(socket, io, app);
            handleChatMessage(socket, io, app);
            handleUserEvents(socket, app);
            handleDisconnect(socket, io, app);
        });

        console.log('✅ Socket.io handlers initialized');
    };
};
