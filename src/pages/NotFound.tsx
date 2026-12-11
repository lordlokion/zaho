import { Link } from "react-router-dom";
import { Btn, Chip } from "@/components/ui";

export function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <Chip className="mb-6">404 · wrong app, right vibe</Chip>
      <h1 className="display max-w-lg text-4xl sm:text-5xl">This one doesn't exist. Yet.</h1>
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/50">
        You found a link to nowhere. That's either a bug or a sign. Either way, there are 20 better apps waiting.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Btn variant="primary" size="lg" arrow>
            See all apps
          </Btn>
        </Link>
        <Link to="/g/love">
          <Btn variant="soft" size="lg">
            Calculate love instead
          </Btn>
        </Link>
      </div>
    </div>
  );
}
