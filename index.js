const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");
const fs = require("fs");
const guitarpro = require("@evanpurkhiser/guitarpro");
require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Fetch list of tabs from GitHub repo
async function getTabList() {
  const url = "https://api.github.com/repos/kcode-15/GuitarTabs/contents/";
  const res = await axios.get(url);

  return res.data
    .filter(f => f.name.match(/\.(gp3|gp4|gp5|gpx)$/i))
    .map(f => ({
      name: f.name,
      download: f.download_url
    }));
}

// Download a tab file from GitHub
async function downloadTab(url, localPath) {
  const res = await axios.get(url, { responseType: "arraybuffer" });
  fs.writeFileSync(localPath, res.data);
}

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

  const tabs = await getTabList();

  // If no arguments → show full list
  if (!query) {
    return msg.reply(
      "🎸 **Available Tabs:**\n" +
      tabs.map(t => `• ${t.name}`).join("\n") +
      "\n\nUse `!tab <name>` to filter."
    );
  }

  // Filter tabs by user input
  const matches = tabs.filter(t => t.name.toLowerCase().includes(query));

  if (matches.length === 0) {
    return msg.reply("❌ No tabs match that name.");
  }

  if (matches.length > 1) {
    return msg.reply(
      "🎸 **Matching Tabs:**\n" +
      matches.map(t => `• ${t.name}`).join("\n") +
      "\n\nType more letters to narrow it down."
    );
  }

  // Exactly one match → download + parse
  const tab = matches[0];
  const tempPath = "./temp_" + tab.name;

  await downloadTab(tab.download, tempPath);

  const result = parseTab(tempPath);

  fs.unlinkSync(tempPath);

  return msg.reply(result);
});

client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.login(process.env.TOKEN);
