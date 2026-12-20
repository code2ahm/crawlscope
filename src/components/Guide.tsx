"use client";
import { useState, useEffect, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUp,
  Copy,
  Check,
  BookOpen,
  Terminal,
  ShieldCheck,
  ChevronRight,
  Link2,
} from "lucide-react";
export function Guide({
  kind,
  title,
  intro,
  sections,
}: {
  kind: "Documentation" | "Developer reference" | "Privacy";
  title: string;
  intro: string;
  sections: [string, string, ReactNode][];
}) {
  const [active, set] = useState(sections[0][0]);
  useEffect(() => {
    function update() {
      const hits = sections.filter(
        ([id]) =>
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) < 160,
      );
      set(
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 5
          ? sections[sections.length - 1][0]
          : hits.at(-1)?.[0] || sections[0][0],
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [sections]);
  const Icon =
    kind === "Privacy"
      ? ShieldCheck
      : kind === "Documentation"
        ? BookOpen
        : Terminal;
  return (
    <main id="top" className="guide">
      <div className="guideHero">
        <div>
          <small>
            <Icon size={16} />
            {kind}
          </small>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
      </div>
      <div className="guideBody">
        <div className="toc">
          <b>On this page</b>
          {sections.map(([id, label], i) => (
            <a
              key={id}
              aria-current={active === id ? "location" : undefined}
              href={"#" + id}
            >
              <span>0{i + 1}</span>
              {label}
            </a>
          ))}
          <div>
            <a href="/sample">
              Explore a report
              <ChevronRight size={15} />
            </a>
            <a href="/">
              Start an audit
              <ArrowRight size={15} />
            </a>
          </div>
        </div>
        <div>
          {sections.map(([id, label, content], i) => (
            <section id={id} key={id}>
              <h2>
                <span>0{i + 1}</span>
                <a href={"#" + id}>
                  {label} <Link2 size={17} />
                </a>
              </h2>
              {content}
            </section>
          ))}
          <a className="back" href="#top">
            <ArrowUp size={15} />
            Back to top
          </a>
        </div>
      </div>
    </main>
  );
}
export function Snippet({
  name,
  children,
}: {
  name: string;
  children: string;
}) {
  const [label, set] = useState("Copy");
  return (
    <div className="snippet">
      <div>
        {name}
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(children);
              set("Copied");
            } catch {
              set("Select text below");
            }
            setTimeout(() => set("Copy"), 2000);
          }}
        >
          {label === "Copied" ? <Check size={14} /> : <Copy size={14} />}
          {label}
        </button>
      </div>
      <pre>{children}</pre>
    </div>
  );
}
