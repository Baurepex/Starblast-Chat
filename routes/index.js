const mainRoutes = require('./main');
const adminRoutes = require('./admin');
const whitelistRoutes = require('./whitelist');
const oauthRoutes = require('./oauth');

module.exports = app => {
    app.loadRoutes = () => {
        mainRoutes(app);
        adminRoutes(app);
        whitelistRoutes(app);
        oauthRoutes(app);
        console.log('✅ Routes loaded');
    };
};
