import { Client, GatewayIntentBits, Collection } from "discord.js";
import fs from "fs";
import "dotenv/config";

// Create client
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// Load commands into client.commands
client.commands = new Collection();

const commandFiles = fs.readdirSync("./commands").filter(file => file.endsWith(".js"));

for (const file of commandFiles) {
  const command = await import(`./commands/${file}`);
  client.commands.set(command.data.name, command);
}

// Interaction handler
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error("Command execution error:", error);

    // Prevent double replies
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({
        content: "There was an error executing this command.",
        ephemeral: true
      });
    } else {
      await interaction.reply({
        content: "There was an error executing this command.",
        ephemeral: true
      });
    }
  }
});

// Log when ready
client.once("ready", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// Global error handlers (keeps Railway from reboot-looping)
process.on("unhandledRejection", err => {
  console.error("Unhandled promise rejection:", err);
});

process.on("uncaughtException", err => {
  console.error("Uncaught exception:", err);
});

// Login
client.login(process.env.TOKEN);
