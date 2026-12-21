export default {
  output: "standalone",
  experimental: { serverActions: { bodySizeLimit: "500mb" } },
  webpack(config) { config.module.rules.push({ test: /\.html$/, type: "asset/source" }); return config; },
};
