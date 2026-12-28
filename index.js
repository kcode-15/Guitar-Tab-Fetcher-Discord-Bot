const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const parseGuitarPro = require('simple-guitar-tab-parser'); // your parser

// Load token from Railway Shared Variables → Production
const token = process.env.TOKEN;

if (!token) {
    console.error("❌ ERROR: TOKEN missing from environment variables.");
    process.exit(1);
}

// Directory where repo will be cloned
const TABS_DIR = path.join(__dirname, 'guitartabs');

// Clone or update repo
function ensureRepo() {
    if (!fs.existsSync(TABS_DIR)) {
        console.log("📥 Cloning kcode-15/guitartabs...");
        execSync(`git clone https://github.com/kcode-15/guitartabs.git guitartabs`, {
            stdio: 'inherit'
        });
    } else {
        console.log("🔄 Updating existing guitartabs repo...");
        execSync(`git -C guitartabs pull`, { stdio: 'inherit' });
    }
}

// Run clone/update at startup
ensureRepo();

// Create Discord client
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

// Helper: find matching tab files
function findTabs(query) {
    const files = fs.readdirSync(TABS_DIR);
    const lowerQuery = query.toLowerCase();

    return files.filter(file =>
        file.toLowerCase().includes(lowerQuery) &&
        file.endsWith('.gp5')
    );
}

// Main message handler
client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    if (message.content.startsWith('!tab')) {
        const query = message.content.replace('!tab', '').trim();

        if (!query) {
            return message.reply("Please provide a song name, e.g. `!tab enter sandman`");
        }

        const matches = findTabs(query);

        if (matches.length === 0) {
            return message.reply(`No local tabs found for **${query}**.`);
        }

        const filePath = path.join(TABS_DIR, matches[0]);

        try {
            await message.channel.send(`📄 Loading tab: **${matches[0]}**`);

            const buffer = fs.readFileSync(filePath);
            const parsed = parseGuitarPro(buffer);

            let reply = `🎼 **${parsed.title || matches[0]}**\n\n`;

            if (parsed.tracks?.length) {
                reply += `Tracks: ${parsed.tracks.length}\n`;
            }

            reply += `Tempo: ${parsed.tempo || 'Unknown'}\n\n`;
            reply += `First few measures:\n\n`;

            parsed.measures.slice(0, 3).forEach((m, i) => {
                reply += `Measure ${i + 1}:\n${m.notes.join(' ')}\n\n`;
            });

            message.reply(reply);

        } catch (err) {
            console.error(err);
            message.reply("⚠️ Error reading the tab file.");
        }
    }
});

// Login using Railway environment variable
client.login(token);
