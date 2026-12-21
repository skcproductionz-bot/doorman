// electron-builder drops node_modules from extraResources, so copy the standalone server's modules in by hand.
const fs = require("fs"), path = require("path");
exports.default = async function (ctx) {
  const res = ctx.electronPlatformName === "darwin"
    ? path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + ".app", "Contents", "Resources")
    : path.join(ctx.appOutDir, "resources");
  const from = path.join(__dirname, "..", ".next", "standalone", "node_modules");
  const to = path.join(res, "server", "node_modules");
  // electron-builder may already have copied part of this folder. Copying on top of it fails on the Mac build
  // (cp returned EEXIST), so clear it first and copy the whole folder once.
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true, dereference: true });
  console.log("afterPack: copied server node_modules");
};
