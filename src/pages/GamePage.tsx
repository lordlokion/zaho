import { Suspense } from "react";
import { useParams } from "react-router-dom";
import { GameShell } from "@/components/GameShell";
import { Spinner } from "@/components/ui";
import { gameComponents, getGame } from "@/data/games";
import { NotFound } from "@/pages/NotFound";

export function GamePage() {
  const { slug = "" } = useParams();
  const game = getGame(slug);
  const Component = gameComponents[slug];

  if (!game || !Component) return <NotFound />;

  return (
    <GameShell game={game}>
      <Suspense
        fallback={
          <div className="flex min-h-[280px] items-center justify-center gap-3 rounded-3xl border border-white/12 bg-white/[0.04]">
            <Spinner accent={game.accent} />
            <span className="text-[12px] uppercase tracking-[0.2em] text-cream/55">loading app</span>
          </div>
        }
      >
        <Component />
      </Suspense>
    </GameShell>
  );
}
