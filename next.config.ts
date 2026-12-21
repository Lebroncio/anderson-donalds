import type { NextConfig } from "next";

// Cabeçalhos de segurança enviados em todas as páginas.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" }, // impede o site de ser embutido (clickjacking)
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false, // não anuncia que o servidor é Next.js
  // O Prisma (engine "client") carrega um arquivo .wasm em tempo de execução;
  // sem isto a Vercel não o empacota junto com as funções do servidor.
  outputFileTracingIncludes: {
    "/**/*": ["./node_modules/.prisma/client/**/*"],
  },
  images: {
    // Só aceita imagens do servidor de arquivos usado pelo cardápio.
    remotePatterns: [{ protocol: "https", hostname: "u9a6wmr3as.ufs.sh" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
