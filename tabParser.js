import { parseGuitarPro } from "guitarpro-parser";

export function parseTab(buffer) {
  return parseGuitarPro(buffer);
}
