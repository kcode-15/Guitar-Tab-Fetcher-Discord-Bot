import { SlashCommandBuilder, AttachmentBuilder } from "discord.js";
import fetchTabs from "../tabFetcher.js";
import { parseTab } from "../tabParser.js";
import { formatAscii, formatJson, renderPng } from "../tabFormatter.js";

export default {
  data: new SlashCommandBuilder()
    .setName("tab")
    .setDescription("Get a guitar tab from the repository")
    .addStringOption(option =>
      option
        .setName("song")
        .setDescription("Choose a song")
        .setAutocomplete(true)
        .setRequired(true)
    ),

  async autocomplete(interaction) {
    const files = await fetchTabs.listFiles();
    const focused = interaction.options.getFocused();
    const filtered = files.filter(f => f.toLowerCase().includes(focused.toLowerCase()));
    await interaction.respond(filtered.map(f => ({ name: f, value: f })));
  },

  async execute(interaction) {
    await interaction.deferReply();

    const song = interaction.options.getString("song");

    const gp5Buffer = await fetchTabs.download(song);
    const parsed = await parseTab(gp5Buffer);

    const ascii = formatAscii(parsed);
    const json = formatJson(parsed);
    const pngBuffer = await renderPng(ascii, song);

    const txtFile = new AttachmentBuilder(Buffer.from(ascii), { name: `${song}.txt` });
    const jsonFile = new AttachmentBuilder(Buffer.from(JSON.stringify(json, null, 2)), { name: `${song}.json` });
    const pngFile = new AttachmentBuilder(pngBuffer, { name: `${song}.png` });

    await interaction.editReply({
      content: `Here is **${song}** in all formats:`,
      files: [txtFile, jsonFile, pngFile]
    });
  }
};
