import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight,
  ClipboardList,
  Code,
  Database,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  LayoutDashboard,
  LogIn,
  Mail,
  MapPin,
  Send,
  UserRoundCog,
} from "lucide-react";
import { DeveloperCard, developers } from "@/components/ui/developer-card";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "./auth/queries";

type ProcessType = "payment" | "assessment";

const processes = {
  assessment: {
    label: "Assessment",
    description: "From submitting your details to receiving your student assessment in four clear steps.",
    steps: [
      ["Request an assessment", "Complete and submit the public student assessment form.", Send],
      ["The system fetches your records", "Your available student account records are gathered for review.", Database],
      ["Staff review your request", "The Accounting Office verifies your details and prepares the assessment.", UserRoundCog],
      ["Receive your assessment", "Receive your prepared student account assessment by email.", FileCheck2],
    ],
  },
  payment: {
    label: "Order of Payment",
    description: "From online submission to a completed Order of Payment in three clear steps.",
    steps: [
      ["Request a payment", "Complete and submit the public Order of Payment form.", Send],
      ["Staff process your request", "The Accounting Office reviews and prepares your request.", UserRoundCog],
      ["Receive your Order of Payment", "Get the completed document when it is ready.", FileCheck2],
    ],
  },
} as const;

function dashboardPath(role?: string) {
  if (role === "admin") return "/admin";
  if (role === "cashier") return "/cashier/requests";
  if (role === "staff") return "/staff/requests";
  return "/";
}

export function WelcomePage() {
  const [selectedProcess, setSelectedProcess] = useState<ProcessType>("assessment");
  const [showTeam, setShowTeam] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const userQuery = useCurrentUser();
  const user = userQuery.data?.data;
  const process = processes[selectedProcess];
  return (
    <div className="min-h-screen bg-[#061b36] text-white selection:bg-sky-300 selection:text-[#061b36]">
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-lg bg-white px-4 py-2 font-semibold text-[#064b9b] shadow-xl transition-transform focus:translate-y-0 focus:outline-none"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-40 border-b border-white/20 bg-[#064b9b]/75 shadow-[0_12px_35px_-22px_rgba(0,20,50,0.85)] backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex max-w-360 items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3 rounded-lg">
            <img
              src="/norsu.png"
              alt="NORSU"
              className="h-10 w-16 shrink-0 object-contain"
            />
            <span className="min-w-0">
              <span className="block text-sm font-medium sm:text-base">
                Negros Oriental State University
              </span>
              <span className="block text-xs text-blue-200">
                Order of Payment System
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-blue-100 md:flex">
            <a href="#hero" className="hover:text-white">
              About
            </a>
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#contact" className="hover:text-white">
              Contact
            </a>
          </nav>
          {user ? (
            <Link
              to={dashboardPath(user.role)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/20"
            >
              <LayoutDashboard className="size-4 text-white" />
              Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/20"
            >
              <LogIn className="size-4 text-white" />
              Sign in
            </Link>
          )}
        </div>
      </header>

      <div className="relative isolate overflow-hidden lg:min-h-162.5">
        <img
          src="/images/norsu-campus.jpg.webp"
          alt=""
          className="absolute inset-0 -z-30 size-full scaleX(-1) object-cover object-center"
        />
        <div className="absolute inset-0 -z-20 bg-[linear-gradient(110deg,rgba(4,24,50,0.98)_5%,rgba(5,57,117,0.88)_55%,rgba(1,32,72,0.74)_100%)]" />
        <div className="absolute -top-40 right-[8%] -z-10 size-136 rounded-full bg-sky-300/20 blur-[110px]" />
        <main id="main-content">
          <section
            id="hero"
            className="mx-auto grid max-w-360 scroll-mt-20 items-center gap-12 px-5 py-16 sm:px-8 lg:min-h-162.5 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.78fr)] lg:px-8 lg:py-20"
          >
            <div className="max-w-2xl">
              <h1 className="max-w-[16ch] text-4xl leading-[1.05] font-bold tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                Request your Order of Payment online
              </h1>
              <p className="mt-6 max-w-[62ch] text-lg leading-8 text-blue-100 sm:text-xl">
                Submit an Order of Payment or request a student assessment
                online—no office visit needed to get started.
              </p>
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-2xl">
              <div className="border-b border-white/15 px-6 py-5 sm:px-8">
                <h2 className="text-xl font-semibold sm:text-2xl">
                  Start a public request
                </h2>
              </div>
              <Link
                to="/assessmentform"
                className="group flex items-start gap-4 border-b border-white/15 px-6 py-7 hover:bg-white/10 sm:px-8"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-sky-200/25 bg-sky-300/15 text-sky-200">
                  <ClipboardList className="size-6 text-sky-200" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xl font-semibold">
                    Request an Assessment
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-blue-200">
                    Ask the Accounting Office to prepare a student account
                    assessment.
                  </span>
                </span>
                <ArrowUpRight className="size-5 text-sky-300" />
              </Link>
              <Link
                to="/opform"
                className="group flex items-start gap-4 px-6 py-7 hover:bg-white/10 sm:px-8"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-sky-200/25 bg-sky-300/15 text-sky-200">
                  <FileText className="size-6 text-sky-200" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xl font-semibold">
                    Request an Order of Payment
                  </span>
                  <span className="mt-2 block text-sm leading-6 text-blue-200">
                    For university fees, services, and other approved
                    transactions.
                  </span>
                </span>
                <ArrowUpRight className="size-5 text-sky-300" />
              </Link>
            </div>
          </section>
        </main>
      </div>

      <section
        id="features"
        className="scroll-mt-20 bg-white py-20 text-[#10233f] lg:py-24"
      >
        <div className="mx-auto max-w-360 px-5 sm:px-8">
          <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
            How your request moves
          </h2>
          <p className="mt-5 max-w-4xl leading-8 text-slate-600">
            {process.description}
          </p>
          <div className="mt-8 grid max-w-md grid-cols-2 rounded-xl border border-[#b9d3ef] bg-[#eef5ff] p-1.5">
            {(Object.keys(processes) as ProcessType[]).map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={selectedProcess === type}
                onClick={() => setSelectedProcess(type)}
                className={`min-h-11 rounded-lg px-3 py-2 text-sm font-semibold ${selectedProcess === type ? "bg-[#064b9b] text-white" : "text-[#294765] hover:bg-white"}`}
              >
                {processes[type].label}
              </button>
            ))}
          </div>
          <ol
            className={`relative mt-12 grid gap-8 before:absolute before:top-8 before:bottom-8 before:left-8 before:w-px before:bg-[#9fc4ee] lg:grid-cols-${selectedProcess === "assessment" ? "4" : "3"} lg:before:top-8 lg:before:right-8 lg:before:bottom-auto lg:before:left-8 lg:before:h-px lg:before:w-auto`}
          >
            {process.steps.map(([title, description, Icon], index) => (
              <li
                key={title}
                className="relative grid grid-cols-[4rem_1fr] gap-5 lg:grid-cols-1"
              >
                <span className="relative z-10 flex size-16 items-center justify-center rounded-full border border-[#9fc4ee] bg-white text-[#064b9b] shadow-lg">
                  <Icon className="size-7 text-[#064b9b]!" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0d51b5]">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-base leading-7 text-slate-600">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="contact"
        className="scroll-mt-20 bg-[#064b9b] py-20 text-white"
      >
        <div className="mx-auto grid max-w-360 gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1fr] lg:items-center lg:gap-20">
          <div className="divide-y divide-white/20 border-y border-white/20">
            <div className="flex items-start gap-4 py-7">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-[#064b9b]">
                <MapPin className="size-6 text-[#064b9b]!" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">Accounting Office</h3>
                <p className="mt-2 leading-7 text-blue-100">
                  Negros Oriental State University
                  <br />
                  Main Campus
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 py-7">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-[#064b9b]">
                <Mail className="size-6 text-[#064b9b]!" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">Email</h3>
                <a
                  href="mailto:accounting.norsu@norsu.edu.ph"
                  className="mt-2 inline-block text-blue-100 underline"
                >
                  accounting.norsu@norsu.edu.ph
                </a>
              </div>
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold sm:text-5xl">
              Need help with your request?
            </h2>
            <p className="mt-6 max-w-[62ch] text-lg leading-8 text-blue-100">
              Visit the Accounting Office for assistance with an existing
              request. Keep your reference number ready so staff can locate it
              quickly.
            </p>
          </div>
        </div>
      </section>

      {/* Replace the entire "Meet the Developers" <section> in WelcomePage with this. */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-white to-[#EEF5FF] pt-16 pb-12 text-[#102B50]">
        {/* ───────── Programmer x NORSU background (decorative only) ───────── */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
          {/* 1. Campus building, fading out toward the left */}
          <img
            src="/images/norsu-campus.jpg.webp"
            alt=""
            className="absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-30 lg:w-3/5"
            style={{
              WebkitMaskImage: "linear-gradient(to left, black 10%, transparent 90%)",
              maskImage: "linear-gradient(to left, black 10%, transparent 90%)",
            }}
          />

          {/* 2. Blueprint dot grid, fading out at the edges */}
          <div
            className="absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage: "radial-gradient(#0755A4 1px, transparent 1px)",
              backgroundSize: "24px 24px",
              WebkitMaskImage:
                "radial-gradient(ellipse at center, black 30%, transparent 85%)",
              maskImage:
                "radial-gradient(ellipse at center, black 30%, transparent 85%)",
            }}
          />

          {/* 3. Soft blue glows */}
          <div className="absolute -top-40 -left-10 size-96 rounded-full bg-[#0755A4]/20 blur-[100px]" />
          <div className="absolute -right-10 -bottom-40 size-96 rounded-full bg-[#0755A4]/15 blur-[100px]" />

          {/* 4. Faint code snippets from the real stack */}
          <pre className="absolute right-10 bottom-14 hidden font-mono text-sm leading-6 text-[#0755A4]/25 xl:block">
            {`const [showTeam, setShowTeam] =
  useState(false);`}
          </pre>
        </div>

        <div className="relative mx-auto max-w-360 px-5 sm:px-8">
          <div className="text-center">
            <div className="mb-5 flex items-center justify-center gap-4">
              <div className="h-px w-36 bg-[#0755A4]/70" />
              <Code className="size-6 text-[#0755A4]" />
              <div className="h-px w-36 bg-[#0755A4]/70" />
            </div>
            <h2 className="text-4xl font-extrabold tracking-tight text-[#102B50] sm:text-5xl">
              Meet the <span className="text-[#0755A4]">Developers</span>
            </h2>
            <p className="mt-3 text-lg text-[#3F5370] sm:text-xl">
              The people behind the development of the NORSU Order of Payment System.
            </p>
          </div>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              aria-expanded={showTeam}
              aria-controls="developers-panel"
              onClick={() => setShowTeam((open) => !open)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0755A4] px-5 py-2.5 font-semibold text-white shadow-md transition-all duration-300 hover:bg-[#064b9b] hover:shadow-lg"
            >
              {showTeam ? (
                <>
                  <EyeOff className="size-5" />
                  Hide Developers
                </>
              ) : (
                <>
                  <Eye className="size-5" />
                  Show Developers
                </>
              )}
            </button>
          </div>

          <div
            id="developers-panel"
            aria-hidden={!showTeam}
            className={cn(
              "grid transition-[grid-template-rows,visibility] duration-500 ease-in-out motion-reduce:transition-none",
              showTeam ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
            )}
          >
            <div className="-mx-4 min-h-0 overflow-hidden px-4">
              <div className="grid grid-cols-1 gap-6 pt-8 pb-10 sm:grid-cols-2 xl:grid-cols-4">
                {developers.map((dev, i) => (
                  <div
                    key={dev.name}
                    className={cn(
                      "transition-all duration-500 ease-out motion-reduce:transition-none",
                      showTeam
                        ? "translate-y-0 opacity-100"
                        : "translate-y-6 opacity-0"
                    )}
                    style={{ transitionDelay: showTeam ? `${250 + i * 90}ms` : "0ms" }}
                  >
                    <DeveloperCard {...dev} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#061b36] px-5 py-9 text-sm text-blue-200 sm:px-8">
        <div className="mx-auto flex max-w-360 flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <img
              src="/norsu.png"
              alt="Negros Oriental State University"
              className="h-14 w-20 object-contain"
            />
            <p className="font-semibold text-white">
              <span className="block">Our Pride</span>
              <span className="block">Our Hope</span>
              <span className="block">Our Future</span>
            </p>
          </div>
          <div className="space-y-2 sm:text-right">
            <p>Negros Oriental State University · Accounting Office</p>
            <p>Main Campus</p>
            <Link
              to="/privacy-policy"
              className="inline-block rounded-md text-blue-100 underline underline-offset-4 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

