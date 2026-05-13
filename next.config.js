/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',       // generates the static `out/` folder Electron serves
  trailingSlash: true,    // out/analyzer/index.html instead of out/analyzer.html
  images: { unoptimized: true }, // required for static export
};

module.exports = nextConfig;
