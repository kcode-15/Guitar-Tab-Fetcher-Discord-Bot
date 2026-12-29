import fetch from "node-fetch";

const RAW_BASE = "https://raw.githubusercontent.com/kcode-15/guitartabs/main/";
const API_URL = "https://api.github.com/repos/kcode-15/guitartabs/contents/";

// GitHub allows 60 anonymous API requests an hour, and autocomplete asks on every keystroke.
const CACHE_MS = 5 * 60 * 1000;
let cache = { files: null, at: 0 };

const normalize = text => text.toLowerCase().replace(/\.gp5$/, "").replace(/[^a-z0-9]+/g, " ").trim();

export default {
  async listFiles() {
    if (cache.files && Date.now() - cache.at < CACHE_MS) return cache.files;

    const res = await fetch(API_URL);
    if (!res.ok) {
      if (cache.files) return cache.files;
      throw new Error(`Failed to list GP5 files (${res.status})`);
    }

    const data = await res.json();
    cache = { files: data.map(f => f.name).filter(name => name.endsWith(".gp5")), at: Date.now() };
    return cache.files;
  },

  async search(query) {
    const words = normalize(query).split(" ");
    const files = await this.listFiles();
    return files.filter(name => words.every(word => normalize(name).includes(word)));
  },

  // Accepts an exact filename or anything that matches one, such as "hells bells".
  async find(query) {
    const matches = await this.search(query);
    return matches.find(name => normalize(name) === normalize(query)) ?? matches[0];
  },

  async download(filename) {
    const res = await fetch(RAW_BASE + encodeURIComponent(filename));
    if (!res.ok) throw new Error(`Failed to download ${filename} (${res.status})`);
    return Buffer.from(await res.arrayBuffer());
  }
};
