import * as alphaTab from "@coderline/alphatab";

export function parseTab(buffer) {
  if (!buffer || buffer.length === 0) {
    throw new Error("No Guitar Pro file data provided");
  }

  return alphaTab.importer.ScoreLoader.loadScoreFromBytes(new Uint8Array(buffer));
}
