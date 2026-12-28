import { createCanvas } from "canvas";

export function formatAscii(parsed) {
  let out = "";

  parsed.tracks.forEach(track => {
    out += `\n=== ${track.name} ===\n`;

    track.measures.forEach(measure => {
      measure.voices.forEach(voice => {
        voice.beats.forEach(beat => {
          beat.strings.forEach(string => {
            out += `${string.string}|${string.fret}-`;
          });
          out += "\n";
        });
      });
    });
  });

  return out;
}

export function formatJson(parsed) {
  return parsed;
}

export async function renderPng(ascii, title) {
  const lines = ascii.split("\n");
  const width = 1200;
  const lineHeight = 22;
  const padding = 40;
  const height = padding * 2 + lines.length * lineHeight;

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.font = "20px Courier New";
  ctx.fillStyle = "#000000";
  ctx.fillText(title, width / 2 - ctx.measureText(title).width / 2, 30);

  ctx.font = "16px Courier New";

  let y = padding;

  lines.forEach(line => {
    if (line.includes("|")) {
      ctx.strokeStyle = "#cccccc";
      ctx.beginPath();
      ctx.moveTo(20, y + 8);
      ctx.lineTo(width - 20, y + 8);
      ctx.stroke();
    }

    ctx.fillStyle = "#000000";
    ctx.fillText(line, 20, y);
    y += lineHeight;
  });

  return canvas.toBuffer("image/png");
}
