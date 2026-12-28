const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const guitarpro = require("guitarpro");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.on("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (msg) => {
  // Only respond to commands
  if (!msg.content.startsWith("!tab")) return;

  // Must include an attachment
  if (msg.attachments.size === 0) {
    return msg.reply("Please upload a Guitar Pro file (.gp3, .gp4, .gp5, .gpx) with the command.");
  }

  const file = msg.attachments.first();
  const fileUrl = file.url;
  const fileName = file.name;

  // Validate file extension
  if (!fileName.match(/\.(gp3|gp4|gp5|gpx)$/i)) {
    return msg.reply("That file is not a supported Guitar Pro format.");
  }

  try {
    // Download the file
    const filePath = path.join(__dirname, "temp_" + fileName);
    const response = await axios.get(fileUrl, { responseType: "arraybuffer" });
    fs.writeFileSync(filePath, response.data);

    // Parse the Guitar Pro file
    const buffer = fs.readFileSync(filePath);
    const song = guitarpro.parse(buffer);

    // Build response
    let reply = `🎸 **Parsed Guitar Pro File**\n`;
    reply += `**Title:** ${song.title || "Unknown"}\n`;
    reply += `**Artist:** ${song.artist || "Unknown"}\n`;
    reply += `**Tracks:** ${song.tracks.length}\n\n`;

    song.tracks.forEach((track, i) => {
      reply += `**Track ${i + 1}:** ${track.name}\n`;
    });

    // Send result
    await msg.reply(reply);

    // Clean up temp file
    fs.unlinkSync(filePath);

  } catch (err) {
    console.error(err);
    msg.reply("❌ Failed to parse the Guitar Pro file.");
  }
});

client.login(process.env.TOKEN);
