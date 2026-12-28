const { Client, GatewayIntentBits } = require('discord.js');
const axios = require('axios');

// Load Discord token from Railway Shared Variables → Production
const token = process.env.TOKEN;

if (!token) {
    console.error("❌ ERROR: TOKEN is missing from environment variables.");
    process.exit(1);
}

// Create Discord client with required intents
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Log when bot is online
client.once('ready', () => {
    console.log(`🎸 Bot online as ${client.user.tag}`);
});

// Main message handler
client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    // Command format: !tab <song name>
    if (message.content.startsWith('!tab')) {
        const query = message.content.replace('!tab', '').trim();

        if (!query) {
            return message.reply("Please provide a song name, e.g. `!tab enter sandman`");
        }

        try {
            await message.channel.send(`🔍 Searching tabs for **${query}**...`);

            // Example API call (replace with your actual tab API)
            const response = await axios.get(
                `https://api.ultimate-guitar.com/search?query=${encodeURIComponent(query)}`
            );

            const results = response.data.results || [];

            if (results.length === 0) {
                return message.reply(`No tabs found for **${query}**.`);
            }

            // Build a clean response list
            let reply = `🎼 **Tabs found for ${query}:**\n\n`;

            results.slice(0, 5).forEach((tab, index) => {
                reply += `${index + 1}. **${tab.title}** — ${tab.type}\n${tab.url}\n\n`;
            });

            message.reply(reply);

        } catch (err) {
            console.error(err);
            message.reply("⚠️ Something went wrong while searching for tabs.");
        }
    }
});

// Login using Railway environment variable
client.login(token);
