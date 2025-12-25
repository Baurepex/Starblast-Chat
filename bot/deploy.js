require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const Gobalcommands = [];
const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
    const command = require(`./commands/${file}`);
    if ('data' in command && 'execute' in command && 'global' in command) {
        Gobalcommands.push(command.data.toJSON());
    } else if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
    }
}

const rest = new REST().setToken(process.env.DISCORD_BOT_TOKEN);

(async () => {
    try {
        console.log(`Started refreshing ${commands.length} application (/) commands and ${Gobalcommands.length} public commands.`);

        const data = await rest.put(Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, process.env.DISCORD_GUILD_ID_PRIV), { body: [...Gobalcommands, ...commands] });

        console.log(`✅ Successfully reloaded ${data.length} application (/) commands.`);
        const data1 = await rest.put(Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, process.env.DISCORD_GUILD_ID_PUB), { body: Gobalcommands });
        console.log(`✅ Successfully reloaded ${data1.length} application (/) commands for public server.`);
    } catch (error) {
        console.error(error);
    }
})();
