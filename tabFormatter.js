import { createRequire } from "node:module";
import { createCanvas, registerFont } from "canvas";

const require = createRequire(import.meta.url);

// The deployed image has no system fonts, so ship one for the PNG.
registerFont(require.resolve("dejavu-fonts-ttf/ttf/DejaVuSansMono.ttf"), { family: "TabMono" });

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const LINE_WIDTH = 100;
const PNG_MAX_LINES = 300;

// Turns the parsed score into plain data: tracks > bars > beats > notes.
// String 1 is the highest string.
export function formatJson(score) {
  return {
    title: score.title,
    artist: score.artist,
    tempo: score.tempo,
    tracks: score.tracks
      .map(track => ({ track, staff: track.staves[0] }))
      .filter(({ staff }) => !staff.isPercussion && staff.tuning.length > 0)
      .map(({ track, staff }) => ({
        name: track.name,
        tuning: staff.tuning.map(midi => NOTE_NAMES[midi % 12]),
        bars: staff.bars.map(bar =>
          (bar.voices[0]?.beats ?? []).map(beat => ({
            duration: beat.duration,
            notes: beat.notes.map(note => ({
              string: staff.tuning.length - note.string + 1,
              fret: note.isDead ? "x" : note.fret
            }))
          }))
        )
      }))
  };
}

export function formatAscii(tab) {
  const out = [[tab.artist, tab.title].filter(Boolean).join(" - ")];

  for (const track of tab.tracks) {
    out.push("", `=== ${track.name} ===`);

    const labels = track.tuning.map(name => `${name.padEnd(2)}|`);
    let lines = [...labels];

    const flush = () => {
      if (lines[0].length > labels[0].length) out.push("", ...lines);
      lines = [...labels];
    };

    for (const bar of track.bars) {
      const columns = track.tuning.map(() => "-");

      for (const beat of bar) {
        const cells = track.tuning.map((_, i) => {
          const note = beat.notes.find(n => n.string === i + 1);
          return note ? String(note.fret) : "";
        });
        const width = Math.max(1, ...cells.map(c => c.length)) + 1;
        cells.forEach((cell, i) => (columns[i] += cell.padEnd(width, "-")));
      }

      if (lines[0].length + columns[0].length + 1 > LINE_WIDTH) flush();
      columns.forEach((column, i) => (lines[i] += `${column}|`));
    }

    flush();
  }

  return out.join("\n") + "\n";
}

export async function renderPng(ascii, title) {
  let lines = ascii.split("\n");

  // A whole song is too tall for one image; the .txt file has all of it.
  if (lines.length > PNG_MAX_LINES) {
    lines = [...lines.slice(0, PNG_MAX_LINES), "", "... full tab in the .txt file"];
  }

  const lineHeight = 20;
  const padding = 40;
  const font = "16px TabMono";

  const measure = createCanvas(1, 1).getContext("2d");
  measure.font = font;
  const width = Math.ceil(
    Math.max(measure.measureText(title).width, ...lines.map(l => measure.measureText(l).width))
  ) + padding * 2;
  const height = padding * 2 + lines.length * lineHeight;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#000000";
  ctx.font = font;
  ctx.fillText(title, padding, 28);

  lines.forEach((line, i) => ctx.fillText(line, padding, padding + 16 + i * lineHeight));

  return canvas.toBuffer("image/png");
}
