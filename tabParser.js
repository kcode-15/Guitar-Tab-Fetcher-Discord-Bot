import { parseGuitarPro } from "guitarpro-parser";

export function parseTab(buffer) {
  if (!buffer) {
    throw new Error("No Guitar Pro file data provided");
  }

  try {
    return parseGuitarPro(buffer);
  } catch (error) {
    console.error("Failed to parse Guitar Pro file:", error);
    throw error;
  }
}
