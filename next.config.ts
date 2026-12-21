import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Só aceita imagens do servidor de arquivos usado pelo cardápio.
    remotePatterns: [{ protocol: "https", hostname: "u9a6wmr3as.ufs.sh" }],
  },
};

export default nextConfig;
