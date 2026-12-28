const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("fs");
const guitarpro = require("guitarpro");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

client.on("messageCreate", async (msg) => {
  if (!msg.content.startsWith("!tab")) return;

  const args = msg.content.split(" ");
  const filePath = args[1];

  if (!filePath) {
    return msg.reply("Please provide a GP file path, e.g. `!tab song.gp5`");
  }

  try {
    const buffer = fs.readFileSync(filePath);
    const song = guitarpro.parse(buffer);

    let reply = `**Title:** ${song.title}\n`;
    reply += `**Artist:** ${song.artist}\n`;
    reply += `**Tracks:** ${song.tracks.length}\n\n`;

    song.tracks.forEach((track, i) => {
      reply += `Track ${i + 1}: ${track.name}\n`;
    });

    msg.reply(reply);
  } catch (err) {
    console.error(err);
    msg.reply("Failed to parse the Guitar Pro file.");
  }
});

client.login(process.env.TOKEN);
