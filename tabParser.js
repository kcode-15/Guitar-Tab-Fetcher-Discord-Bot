const gp = require("guitarpro-parser");

function parseTab(buffer) {
  // Try the common export shapes
  if (typeof gp === "function") {
    return gp(buffer);
  }
  if (typeof gp.parseGuitarPro === "function") {
    return gp.parseGuitarPro(buffer);
  }
  if (typeof gp.parse === "function") {
    return gp.parse(buffer);
  }

  throw new Error("guitarpro-parser: no usable parse function found");
}

module.exports = { parseTab };
