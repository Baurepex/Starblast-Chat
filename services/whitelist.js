const fs = require('fs');
const path = require('path');

module.exports = app => {
    const WHITELIST_PATH = path.join(__dirname, '..', 'whitelist.json');

    app.loadWhitelist = () => {
        try {
            if (!fs.existsSync(WHITELIST_PATH)) {
                fs.writeFileSync(WHITELIST_PATH, '{\n    "EXAMPLECO": {\n        "name": "Example User",\n        "webhook": null\n    }\n}');
                return 0;
            }

            const list = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));
            app.whitelist.clear();

            for (const [code, details] of Object.entries(list)) {
                if (code.length === 9) app.whitelist.set(code, details);
            }

            console.log(`✅ Whitelist loaded: ${app.whitelist.size} codes`);
            return app.whitelist.size;
        } catch (error) {
            console.error('❌ Error loading whitelist:', error);
            return 0;
        }
    };

    app.isValidCode = code => app.whitelist.has(code.toUpperCase());

    app.trackCodeUsage = (code, username) => {
        const upperCode = code.toUpperCase();
        if (!app.codeUsage[upperCode]) app.codeUsage[upperCode] = [];
        if (!app.codeUsage[upperCode].includes(username)) {
            app.codeUsage[upperCode].push(username);
            console.log(`📊 Code ${upperCode} used by "${username}"`);
        }
    };

    const saveWhitelist = () => {
        try {
            const list = {};
            for (const [code, details] of app.whitelist.entries()) {
                list[code] = details;
            }
            fs.writeFileSync(WHITELIST_PATH, JSON.stringify(list, null, 4), 'utf8');
            return true;
        } catch (error) {
            console.error('❌ Error saving whitelist:', error);
            return false;
        }
    };

    app.whitelist.ban = code => {
        const upperCode = code.toUpperCase();
        if (!app.whitelist.has(upperCode)) return false;

        const userData = app.whitelist.get(upperCode);
        userData.banned = true;
        app.whitelist.set(upperCode, userData);

        saveWhitelist();
        return true;
    };

    app.whitelist.unban = code => {
        const upperCode = code.toUpperCase();
        if (!app.whitelist.has(upperCode)) return false;

        const userData = app.whitelist.get(upperCode);
        userData.banned = false;
        app.whitelist.set(upperCode, userData);

        saveWhitelist();
        return true;
    };
};
