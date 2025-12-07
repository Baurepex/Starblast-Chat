module.exports = app => {
    app.get('/admin/code-usage', (_req, res) => {
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            codeUsage: app.codeUsage,
            totalCodes: Object.keys(app.codeUsage).length,
            totalUsers: Object.values(app.codeUsage).flat().length,
        });
    });
};
