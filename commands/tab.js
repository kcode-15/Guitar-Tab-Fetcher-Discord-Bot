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
    const matches = await fetchTabs.search(interaction.options.getFocused());
    // Discord rejects more than 25 choices.
    await interaction.respond(matches.slice(0, 25).map(f => ({ name: f, value: f })));
  },

  async execute(interaction) {
    await interaction.deferReply();

    const query = interaction.options.getString("song");
    const song = await fetchTabs.find(query);

    if (!song) {
      await interaction.editReply(`No tab matches **${query}**. Pick a song from the suggestions.`);
      return;
    }

    const gp5Buffer = await fetchTabs.download(song);
    const parsed = await parseTab(gp5Buffer);

    const json = formatJson(parsed);
    const ascii = formatAscii(json);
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
