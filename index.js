const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");
const gp = require("guitar-pro-parser");

// Discord client setup
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Build raw GitHub URL for the GP5 file
function buildTabUrl(tabName) {
    return `https://raw.githubusercontent.com/${process.env.GITHUB_USER}/${process.env.GITHUB_REPO}/${process.env.GITHUB_BRANCH}/${tabName}.gp5`;
}

// Convert parsed Guitar Pro file → ASCII tab (riff.quest style)
function convertToAscii(parsed) {
    const strings = ["E", "A", "D", "G", "B", "e"];
    let lines = {
        E: "E|",
        A: "A|",
        D: "D|",
        G: "G|",
        B: "B|",
        e: "e|"
    };

    // Use first track, first voice
    parsed.tracks[0].measures.forEach(measure => {
        measure.voices[0].beats.forEach(beat => {
            strings.forEach(s => {
                const stringData = beat.strings.find(
                    str => str.stringNumber === strings.indexOf(s) + 1
                );
                const fret = stringData?.fret ?? "-";
                lines[s] += fret.toString().padEnd(3, "-");
            });
        });
    });

    return (
        lines.e + "|\n" +
        lines.B + "|\n" +
        lines.G + "|\n" +
        lines.D + "|\n" +
        lines.A + "|\n" +
        lines.E + "|\n"
    );
}

// Bot ready
client.once("ready", () => {
    console.log(`Logged in as ${client.user.tag}`);
});

// Command handler
client.on("messageCreate", async (msg) => {
    if (!msg.content.startsWith("!tab")) return;

    const args = msg.content.split(" ");
    const tabName = args[1];

    if (!tabName) {
        msg.reply("Please specify a tab name, e.g. `!tab smoke_on_the_water`");
        return;
    }

    const url = buildTabUrl(tabName);

    try {
        const response = await axios.get(url, { responseType: "arraybuffer" });

        const parsed = gp.parse(response.data);
        const ascii = convertToAscii(parsed);

        msg.reply(`Here’s the tab for **${tabName}**:\n\`\`\`${ascii}\`\`\``);

    } catch (err) {
        msg.reply("I couldn't parse that tab. Make sure the file exists and is a valid .gp5.");
    }
});

// Login
client.login(process.env.TOKEN);
