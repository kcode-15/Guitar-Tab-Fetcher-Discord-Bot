const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("fs");
const axios = require("axios");
const guitarpro = require("guitarpro");
require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Parse Guitar Pro file
function parseTab(filePath) {
  const buffer = fs.readFileSync(filePath);
  const song = guitarpro.parse(buffer);

  let out = `🎸 **Guitar Pro File Parsed**\n`;
  out += `**Title:** ${song.title || "Unknown"}\n`;
  out += `**Artist:** ${song.artist || "Unknown"}\n`;
  out += `**Tracks:** ${song.tracks.length}\n\n`;

  song.tracks.forEach((track, i) => {
    out += `**Track ${i + 1}:** ${track.name}\n`;
  });

  return out;
}

client.on("messageCreate", async (msg) => {
  if (!msg.content.startsWith("!tab")) return;

  const args = msg.content.split(" ").slice(1);
  const query = args.join(" ").toLowerCase();

  // Scan ROOT directory for tab files
  const allTabs = fs.readdirSync("./").filter(f =>
    f.match(/\.(gp3|gp4|gp5|gpx)$/i)
  );

  // If user uploads a file → parse it
  if (msg.attachments.size > 0) {
    const file = msg.attachments.first();
    const fileName = file.name;

    if (!fileName.match(/\.(gp3|gp4|gp5|gpx)$/i)) {
      return msg.reply("❌ Unsupported file type.");
    }

    const tempPath = "./temp_" + fileName;

    try {
      const response = await axios.get(file.url, { responseType: "arraybuffer" });
      fs.writeFileSync(tempPath, response.data);

      const result = parseTab(tempPath);

      fs.unlinkSync(tempPath);

      return msg.reply(result);
    } catch (err) {
      console.error(err);
      return msg.reply("❌ Failed to parse the Guitar Pro file.");
    }
  }

  // If no arguments → show full list
  if (!query) {
    if (allTabs.length === 0) {
      return msg.reply("📭 No tabs found in the root directory.");
    }

    return msg.reply(
      "🎸 **Available Tabs:**\n" +
      allTabs.map(t => `• ${t}`).join("\n") +
      "\n\nUse `!tab <name>` to filter."
    );
  }

  // Filter tabs by user input
  const matches = allTabs.filter(t => t.toLowerCase().includes(query));

  if (matches.length === 0) {
    return msg.reply("❌ No tabs match that name.");
  }

  if (matches.length > 1) {
    return msg.reply(
      "🎸 **Matching Tabs:**\n" +
      matches.map(t => `• ${t}`).join("\n") +
      "\n\nType more letters to narrow it down."
    );
  }

  // Exactly one match → parse it
  const filePath = "./" + matches[0];
  const result = parseTab(filePath);
  return msg.reply(result);
});

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.login(process.env.TOKEN);
