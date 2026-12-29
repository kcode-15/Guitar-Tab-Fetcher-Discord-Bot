import { REST, Routes } from "discord.js";
import fs from "fs";
import "dotenv/config";

const commands = [];
const files = fs.readdirSync("./commands").filter(f => f.endsWith(".js"));

for (const file of files) {
  const module = await import(`./commands/${file}`);
  const command = module.default ?? module;

  if (command.data?.toJSON) {
    commands.push(command.data.toJSON());
    console.log(`Found command: ${command.data.name}`);
  }
}

if (!process.env.TOKEN || !process.env.CLIENT_ID) {
  throw new Error("Missing TOKEN or CLIENT_ID!");
}

if (commands.length === 0) {
  throw new Error("No commands found!");
}

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

try {
  console.log("Registering slash commands...");

  await rest.put(
    Routes.applicationCommands(process.env.CLIENT_ID),
    { body: commands }
  );

  console.log(`Successfully registered ${commands.length} commands!`);
} catch (error) {
  console.error("Registration failed:", error);
  process.exitCode = 1;
}
