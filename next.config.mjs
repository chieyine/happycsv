/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    config.experiments = {
      ...(config.experiments || {}),
      asyncWebAssembly: true,
    };
    config.output.environment = {
      ...(config.output.environment || {}),
      asyncFunction: true,
    };
    return config;
  },
};

export default nextConfig;
