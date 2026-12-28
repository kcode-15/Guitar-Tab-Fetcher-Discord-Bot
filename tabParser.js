import gp from "guitarpro-parser";

export function parseTab(buffer) {
  return gp(buffer);
}
