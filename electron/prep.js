// After `next build`: copy static assets next to the standalone server so it can run on its own.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const sa = path.join(root, ".next", "standalone");
fs.cpSync(path.join(root, ".next", "static"), path.join(sa, ".next", "static"), { recursive: true });
if (fs.existsSync(path.join(root, "public"))) fs.cpSync(path.join(root, "public"), path.join(sa, "public"), { recursive: true });
console.log("standalone ready");
