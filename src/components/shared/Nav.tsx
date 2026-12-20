"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Github,
  Menu,
  Search,
  ShieldCheck,
  Layers3,
  BookOpen,
  Terminal,
  ChartNoAxesCombined,
} from "lucide-react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
export function Logo() {
  return (
    <Link className="logo" href="/">
      <span>
        <Search size={16} color="white" />
      </span>
      CrawlScope
    </Link>
  );
}
const pages = [
  ["Features", "/features", Layers3],
  ["Sample report", "/sample", ChartNoAxesCombined],
  ["Docs", "/docs", BookOpen],
  ["API", "/api-page", Terminal],
  ["Privacy", "/privacy", ShieldCheck],
] as const;
export function Nav() {
  const path = usePathname();
  return (
    <header>
      <nav>
        <Logo />
        <div>
          {pages.map(([name, href]) => (
            <Link
              aria-current={path === href ? "page" : undefined}
              key={href}
              href={href}
            >
              {name}
            </Link>
          ))}
        </div>
        <a
          className="git"
          href="https://github.com/code2ahm/crawlscope"
          target="_blank"
          rel="noreferrer"
        >
          <Github size={17} />
          GitHub
          <ArrowUpRight size={15} />
        </a>
        <Dropdown.Root modal={false}>
          <Dropdown.Trigger className="hamburger" aria-label="Navigation">
            <Menu size={22} />
          </Dropdown.Trigger>
          <Dropdown.Portal>
            <Dropdown.Content className="popup" sideOffset={10} align="end">
              {pages.map(([name, href, Icon]) => (
                <Dropdown.Item key={href} asChild>
                  <Link href={href} data-selected={path === href}>
                    <Icon size={17} />
                    {name}
                  </Link>
                </Dropdown.Item>
              ))}
            </Dropdown.Content>
          </Dropdown.Portal>
        </Dropdown.Root>
      </nav>
    </header>
  );
}
