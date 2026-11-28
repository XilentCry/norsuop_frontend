import { type ReactNode } from "react";

interface AuthMessageLayoutProps {
  icon: ReactNode;
  eyebrow: string;
  title: string;
  description: ReactNode;
  children?: ReactNode;
}

export function AuthMessageLayout({
  icon,
  eyebrow,
  title,
  description,
  children,
}: AuthMessageLayoutProps) {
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
          {icon}
        </div>
        <p className="mt-8 font-mono text-sm font-bold tracking-[0.25em] text-sky-300">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-blue-100">{description}</p>
        {children && <div className="mt-8 flex justify-center">{children}</div>}
      </section>
    </main>
  );
}
