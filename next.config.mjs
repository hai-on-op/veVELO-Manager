/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    // Prevent optional Node/RN-only deps from being bundled in the browser
    config.resolve = config.resolve || {}
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      // MetaMask SDK optional RN storage
      "@react-native-async-storage/async-storage": false,
      // WalletConnect logger pretty printer (CLI-only)
      "pino-pretty": false,
      // Optional ws native addons (browser should not attempt to bundle)
      bufferutil: false,
      "utf-8-validate": false,
      // Occasionally pulled by logging stacks; not needed client-side
      encoding: false,
    }
    return config
  },
}

export default nextConfig
