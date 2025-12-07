module.exports = app => {
    app.get('/auth/discord/callback', async (req, res) => {
        const { code, state } = req.query;

        if (!code || !state) {
            return res.status(400).send('Missing code or state parameter');
        }

        const result = await app.oauth.exchangeCode(code, state);

        if (!result) {
            return res.status(400).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Authentication Failed</title>
                    <style>
                        body { font-family: Arial, sans-serif; background: #23272a; color: #fff; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
                        .container { text-align: center; max-width: 500px; }
                        h1 { color: #ed4245; }
                        p { color: #b9bbbe; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h1>❌ Authentication Failed</h1>
                        <p>Invalid or expired authentication link.</p>
                        <p>Please request a new link from the Discord bot.</p>
                    </div>
                </body>
                </html>
            `);
        }

        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Authentication Successful</title>
                <style>
                    body { font-family: Arial, sans-serif; background: #23272a; color: #fff; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
                    .container { text-align: center; max-width: 500px; }
                    h1 { color: #3ba55d; }
                    .code { background: #2c2f33; padding: 10px 20px; border-radius: 5px; font-family: monospace; font-size: 18px; margin: 20px 0; }
                    .info { background: #2c2f33; padding: 15px; border-radius: 5px; margin: 20px 0; text-align: left; }
                    .info p { margin: 5px 0; color: #b9bbbe; }
                    .info strong { color: #fff; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>✅ Successfully Linked!</h1>
                    <p>Your Discord account has been linked to access code:</p>
                    <div class="code">${result.code}</div>
                    <div class="info">
                        <p><strong>Discord User:</strong> ${result.userData.username}</p>
                        <p><strong>User ID:</strong> ${result.userData.id}</p>
                    </div>
                    <p>Your webhook will now use your Discord avatar and username!</p>
                    <p style="color: #72767d; font-size: 14px;">You can close this window.</p>
                </div>
            </body>
            </html>
        `);

        console.log(`✅ Successfully linked ${result.userData.username} to code ${result.code}`);
    });
};
