import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import BloxStore from "@/components/BloxStore";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BloxStore — Robux, VP, Diamantes e Gemas com 40% OFF" },
      {
        name: "description",
        content:
          "Compre Robux, Valorant VP, Diamantes de Free Fire, RP e Gemas com até 40% de desconto e entrega rápida via Pix.",
      },
      { property: "og:title", content: "BloxStore — Recargas gamer com 40% OFF" },
      {
        property: "og:description",
        content:
          "Recargas de Roblox, Valorant, Free Fire, LoL, Wild Rift, Stumble Guys e Brawl Stars com pagamento via Pix.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="min-h-screen bg-background" />;
  return <BloxStore />;
}
