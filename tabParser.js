import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const parseGP5 = require("parse-gp5");

export function parseTab(buffer) {
  if (!buffer || buffer.length === 0) {
    throw new Error("No Guitar Pro file data provided");
  }

  try {
    return parseGP5(buffer);
  } catch (error) {
    console.error("Guitar Pro parsing failed:", error);
    throw error;
  }
}
