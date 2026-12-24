import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Agenda Inteligente",
    short_name: "Agenda",
    description:
      "Conversa pessoal para consultar Disponibilidade no Calendário do Dono.",
    start_url: "/conversa",
    scope: "/",
    display: "standalone",
    background_color: "#F5F7F5",
    theme_color: "#13261D",
    lang: "pt-BR",
    id: "/",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-192-maskable.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
