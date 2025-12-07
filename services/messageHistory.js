module.exports = app => {
    const MAX_HISTORY = 50;

    app.messageHistory = {
        messages: [],
        add: message => {
            app.messageHistory.messages.push(message);
            if (app.messageHistory.messages.length > MAX_HISTORY) {
                app.messageHistory.messages.shift();
            }
        },
        get: () => app.messageHistory.messages,
        clear: () => app.messageHistory.messages.length = 0,
    };
};
