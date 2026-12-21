import type { MetadataRoute } from "next";

// Permite "Instalar app" / "Adicionar à tela inicial" no celular,
// com nome, ícone e cores da marca.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Anderson Donalds",
    short_name: "A. Donalds",
    description: "Peça seu lanche pelo celular: comer aqui ou para levar.",
    start_url: "/anderson-donalds",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#F26B1D",
    lang: "pt-BR",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
