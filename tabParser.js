import { parse } from "guitarpro-parser";

export default async function parseTab(buffer) {
  return parse(buffer);
}
