import { useRef, useState } from "react";
import { ArrowUpRight, Mail, Phone, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

function GithubIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.243c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

type SocialLink = { label: string; url: string };

interface DeveloperCardProps {
  name: string;
  role: string;
  image: string;
  bio: string;
  techStack?: string[];
  social?: SocialLink[];
  email?: string;
  phone?: string;
  qrImage?: string;
}

// Both faces share ONE grid cell, so the card is as tall as its tallest face
// and grows automatically if a name or role wraps on a narrower screen.
const face =
  "overflow-hidden rounded-3xl [grid-area:1/1] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

export function DeveloperCard({
  name,
  role,
  image,
  bio,
  techStack,
  social,
  email,
  phone,
  qrImage,
}: DeveloperCardProps) {
  const [flipped, setFlipped] = useState(false);
  const pointer = useRef("mouse");
  const github = social?.[0];

  return (
    <div
      className="relative h-full w-full [perspective:1200px]"
      // mouse: flips on hover. touch/pen: flips on tap.
      onPointerDown={(e) => {
        pointer.current = e.pointerType;
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setFlipped(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setFlipped(false);
      }}
      onClick={() => {
        if (pointer.current !== "mouse") setFlipped((f) => !f);
      }}
    >
      <div
        className={cn(
          "grid h-full min-h-[470px] transition-transform duration-700 ease-[cubic-bezier(0.4,0.2,0.2,1)]",
          "[transform-style:preserve-3d] motion-reduce:transition-none",
          flipped && "[transform:rotateY(180deg)]"
        )}
      >
        {/* ───────── FRONT: NORSU developer ID ───────── */}
        <div
          aria-hidden={flipped}
          className={cn(
            face,
            "flex flex-col border border-[#0755A4]/15 bg-white",
            "shadow-[0_10px_30px_-12px_rgba(7,85,164,0.35)]"
          )}
        >
          {/* Navy header: dot grid, gold edge, lanyard slot */}
          <div className="relative h-[150px] shrink-0 border-b-4 border-[#E8B63A] bg-[#0B2E5C] [background-image:radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:14px_14px]">
            <span
              aria-hidden="true"
              className="absolute top-2 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-white/25"
            />
            <div className="flex items-center justify-between px-4 pt-5">
              <div className="flex items-center gap-2">
                <img
                  src="/norsu.png"
                  alt=""
                  className="h-8 w-8 object-contain"
                />
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-white">NORSU</p>
                  <p className="font-mono text-[11px] text-[#E8B63A]">
                    dev_team
                  </p>
                </div>
              </div>

              <button
                type="button"
                tabIndex={flipped ? -1 : 0}
                aria-label={`Show details for ${name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped((f) => !f);
                }}
                className="grid size-9 place-items-center rounded-full text-[#DCEBFB] transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#E8B63A] focus-visible:outline-none"
              >
                <RotateCw className="size-4" />
              </button>
            </div>
          </div>

          {/* Portrait overlaps the header edge (pulled up with a negative margin) */}
          <div className="relative z-10 -mt-[66px] flex shrink-0 justify-center">
            <img
              src={image}
              alt={name}
              className="size-[132px] rounded-full border-4 border-white object-cover object-top shadow-[0_8px_24px_rgba(6,37,77,0.25)] ring-4 ring-[#E8B63A]"
            />
          </div>

          {/* Name + role: in normal flow, so they can wrap without overlapping anything */}
          <div className="mt-4 shrink-0 px-5 text-center">
            <h3 className="text-xl font-bold tracking-tight text-[#0B2E5C]">
              {name}
            </h3>
            <p className="mt-1.5 font-mono text-[13px] text-[#1675CE]">
              {"// "}
              {role}
            </p>
          </div>

          {/* Contact: always sits BELOW the text; mt-auto pushes it to the bottom when there's spare room */}
          {(email || phone || qrImage) && (
            <div className="mt-auto flex flex-col items-center gap-2 px-5 pt-5">
              {qrImage && (
                <img
                  src={qrImage}
                  alt={`QR code for ${name}`}
                  className="size-[104px] rounded-lg border border-[#D6E4F5] bg-white object-contain p-1.5"
                />
              )}
              {email && (
                <p className="flex max-w-full items-center gap-1.5 text-xs text-[#0B2E5C]">
                  <Mail className="size-3.5 shrink-0 text-[#1675CE]" />
                  <span className="truncate" title={email}>
                    {email}
                  </span>
                </p>
              )}
              {phone && (
                <p className="flex max-w-full items-center gap-1.5 text-xs text-[#0B2E5C]">
                  <Phone className="size-3.5 shrink-0 text-[#1675CE]" />
                  <span className="truncate">{phone}</span>
                </p>
              )}
            </div>
          )}
          <p className="shrink-0 pt-2 pb-3 text-center text-[11px] text-[#6B7F99]">
            Hover or tap to flip
          </p>
        </div>

        {/* ───────── BACK ───────── */}
        <div
          aria-hidden={!flipped}
          className={cn(
            face,
            "flex flex-col bg-[#0B2E5C] p-6 text-white [transform:rotateY(180deg)]",
            "shadow-[0_10px_30px_-12px_rgba(7,85,164,0.5)]"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[#E8B63A]">{"// about"}</span>
            <button
              type="button"
              tabIndex={flipped ? 0 : -1}
              aria-label="Flip back"
              onClick={(e) => {
                e.stopPropagation();
                setFlipped((f) => !f);
              }}
              className="-mt-2 -mr-2 grid size-9 place-items-center rounded-full text-[#DCEBFB] transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#E8B63A] focus-visible:outline-none"
            >
              <RotateCw className="size-4" />
            </button>
          </div>

          <h3 className="text-lg font-bold">{name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#DCEBFB]">{bio}</p>

          {techStack && techStack.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-[#1E4E8C] px-2.5 py-1 font-mono text-xs text-white"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {github && (
            <a
              href={github.url}
              {...(github.url !== "#" && {
                target: "_blank",
                rel: "noopener noreferrer",
              })}
              tabIndex={flipped ? 0 : -1}
              onClick={(e) => e.stopPropagation()}
              className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg border border-[#E8B63A]/60 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#E8B63A] focus-visible:outline-none"
            >
              <GithubIcon />
              GitHub
              <ArrowUpRight className="size-4 text-[#E8B63A]" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// ===== DATA: keep your own copy of everything below (with your real GitHub URLs) =====

// TODO: replace "#" with each developer's real GitHub URL
const socialLinks = (github = "#"): SocialLink[] => [
  { label: "GitHub", url: github },
];

export const developers = [
  {
    name: "Joone Kurt Panday",
    role: "Full Stack Developer",
    image: "/images/developers/Joone_Kurt_Panday.jpg",
    bio: "Architected the staff requests interface, filter system, and table components.",
    techStack: ["React", "Laravel", "PHP", "Tailwind CSS", "MySQL"],
    social: socialLinks(),
    email: "pandaykurt427@gmail.com",
    qrImage: "/images/qr/joonegit.svg",
  },
  {
    name: "Rohan Christopher Calape",
    role: "Full Stack Developer",
    image: "/images/developers/Rohan_Christopher_Calape.jpg",
    bio: "Connected the Order of Payment API and managed data synchronization.",
    techStack: ["React", "Laravel", "PHP", "Tailwind CSS", "MySQL"],
    social: socialLinks(),
    email: "rohancalape@gmail.com",
    qrImage: "/images/qr/rohangit.svg",
  },
  {
    name: "Troy Grefalde",
    role: "Backend Developer",
    image: "/images/developers/Grefalde_Troy.png",
    bio: "Full stack developer focused on backend services.",
    techStack: ["React", "Laravel", "PHP", "Tailwind CSS", "MySQL"],
    social: socialLinks(),
    email: "grefaldetroyg@example.com",
    qrImage: "/images/qr/grefaldegit.svg",
  },
  {
    name: "Philip Anthony Bendulo",
    role: "UI/UX & Backend Developer",
    image: "/images/developers/Philip_Anthony_Bendulo.jpg",
    bio: "Led testing, edge-case handling, and quality assurance.",
    techStack: ["React", "Laravel", "PHP", "Tailwind CSS", "MySQL"],
    social: socialLinks(),
    email: "philanth2019@gmail.com",
    qrImage: "/images/qr/philipgit.svg",
  },
];