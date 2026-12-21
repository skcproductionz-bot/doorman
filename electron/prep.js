// After `next build`: copy static assets next to the standalone server so it can run on its own.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const sa = path.join(root, ".next", "standalone");
// Clear any copy left by an earlier build first, because copying on top of existing files can fail.
const copy = (from, to) => { fs.rmSync(to, { recursive: true, force: true }); fs.cpSync(from, to, { recursive: true }); };
copy(path.join(root, ".next", "static"), path.join(sa, ".next", "static"));
if (fs.existsSync(path.join(root, "public"))) copy(path.join(root, "public"), path.join(sa, "public"));
console.log("standalone ready");
