// electron-builder drops node_modules from extraResources, so copy the standalone server's modules in by hand.
const fs = require("fs"), path = require("path");
exports.default = async function (ctx) {
  const res = ctx.electronPlatformName === "darwin"
    ? path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + ".app", "Contents", "Resources")
    : path.join(ctx.appOutDir, "resources");
  const from = path.join(__dirname, "..", ".next", "standalone", "node_modules");
  fs.cpSync(from, path.join(res, "server", "node_modules"), { recursive: true });
  console.log("afterPack: copied server node_modules");
};
