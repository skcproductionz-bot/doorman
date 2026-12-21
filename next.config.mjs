import path from "node:path";
import { fileURLToPath } from "node:url";

export default {
  output: "standalone",
  // Pin the project root. Without this, a package-lock.json in a parent folder (for example the home folder)
  // makes Next.js nest the standalone server one level down, and the desktop build can't find it.
  outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)),
  experimental: { serverActions: { bodySizeLimit: "500mb" } },
  webpack(config) { config.module.rules.push({ test: /\.html$/, type: "asset/source" }); return config; },
};
