import { Logo } from "./Nav";
export function Footer() {
  return (
    <footer>
      <Logo />
      <a href="/features">Features</a>
      <a href="/docs">Docs</a>
      <a href="/api-page">API</a>
      <a href="/privacy">Privacy</a>
    </footer>
  );
}
