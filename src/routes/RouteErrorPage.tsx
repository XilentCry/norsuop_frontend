import { AlertTriangle } from "lucide-react";
import { Link, useRouteError } from "react-router";
import { AuthMessageLayout } from "../components/auth-message-layout";

export function RouteErrorPage() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : "Unexpected application error.";

  if (import.meta.env.DEV) console.error("Route rendering error", error);

  return (
    <AuthMessageLayout
      icon={<AlertTriangle className="size-8" aria-hidden="true" />}
      eyebrow="Application error"
      title="We couldn’t display this page"
      description="Please try again. If the problem continues, contact support."
    >
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#064b9b] shadow-lg transition-colors hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#061b36]"
        >
          Try again
        </button>
        <Link
          to="/"
          className="rounded-lg border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#061b36]"
        >
          Return home
        </Link>
      </div>
      {import.meta.env.DEV && (
        <pre className="mt-5 max-w-full overflow-auto rounded bg-black/20 p-3 text-left text-xs text-blue-100">
          {message}
        </pre>
      )}
    </AuthMessageLayout>
  );
}
