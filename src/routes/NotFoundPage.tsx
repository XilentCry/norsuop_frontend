import { Home, SearchX } from "lucide-react";
import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#061b36] px-5 py-12 text-white sm:px-8">
      <div
        aria-hidden="true"
        className="absolute -top-40 -right-32 size-96 rounded-full bg-sky-300/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-48 -left-40 size-112 rounded-full bg-blue-600/20 blur-3xl"
      />

      <section className="relative w-full max-w-lg rounded-[1.75rem] border border-white/15 bg-white/10 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-12">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-sky-200/25 bg-sky-300/15 text-sky-200">
          <SearchX className="size-8" aria-hidden="true" />
        </div>
        <p className="mt-8 font-mono text-sm font-bold tracking-[0.35em] text-sky-300">
          ERROR 404
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Page not found
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-blue-100">
          The page you requested does not exist or may have been moved. Check
          the address or return to the NORSU Order of Payment homepage.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#064b9b] shadow-lg transition-colors hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#061b36]"
        >
          <Home className="size-4" aria-hidden="true" />
          Return home
        </Link>
      </section>
    </main>
  );
}
