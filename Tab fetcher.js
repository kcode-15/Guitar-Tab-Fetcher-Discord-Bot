import fetch from "node-fetch";

const RAW_BASE = "https://raw.githubusercontent.com/kcode-15/guitartabs/main/";

export default {
  async listFiles() {
    const apiUrl = "https://api.github.com/repos/kcode-15/guitartabs/contents/";
    const res = await fetch(apiUrl);
    const data = await res.json();
    return data.filter(f => f.name.endsWith(".gp5")).map(f => f.name);
  },

  async download(filename) {
    const url = RAW_BASE + filename;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to download GP5 file");
    return Buffer.from(await res.arrayBuffer());
  }
};
