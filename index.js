import { Client, GatewayIntentBits, Collection, Events, MessageFlags } from "discord.js";
import fs from "fs";
import "dotenv/config";

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection();

// Load commands
const commandFiles = fs.readdirSync("./commands").filter(file => file.endsWith(".js"));

for (const file of commandFiles) {
  try {
    const module = await import(`./commands/${file}`);
    const command = module.default ?? module;

    if (!command.data?.name || typeof command.execute !== "function") {
      console.warn(`Skipping invalid command: ${file}`);
      continue;
    }

    client.commands.set(command.data.name, command);
    console.log(`Loaded command: ${command.data.name}`);
  } catch (error) {
    console.error(`Failed loading ${file}:`, error);
  }
}

// Handle interactions
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand() && !interaction.isAutocomplete()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  if (interaction.isAutocomplete()) {
    try {
      await command.autocomplete?.(interaction);
    } catch (error) {
      console.error("Autocomplete error:", error);
    }
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error("Command error:", error);

    const message = {
      content: "There was an error executing this command.",
      flags: MessageFlags.Ephemeral
    };

    try {
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(message);
      } else {
        await interaction.reply(message);
      }
    } catch (replyError) {
      console.error("Failed to send error response:", replyError);
    }
  }
});

client.once(Events.ClientReady, () => {
  console.log(`Logged in as ${client.user.tag}`);
});

process.on("unhandledRejection", console.error);
process.on("uncaughtException", console.error);

// Login
if (!process.env.TOKEN) {
  console.error("Missing Discord TOKEN!");
  process.exit(1);
}

client.login(process.env.TOKEN).catch(console.error);
