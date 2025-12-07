module.exports = app => {
    app.get('/reload-whitelist', (_req, res) => {
        try {
            const count = app.loadWhitelist();
            res.json({ success: true, message: 'Whitelist reloaded', count });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    });
};
