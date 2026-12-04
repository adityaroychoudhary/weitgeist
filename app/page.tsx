import Link from "next/link";
import { FontToggle } from "@/components/FontToggle";
import { InputButtonGroup } from "@/components/Searchbar";

export default function Home() {
  return (
    <div className="home-shell">
      <header className="site-header">
        <Link href="/" className="brand-lockup" aria-label="Weitgeist home">
          <span className="brand-name">Weitgeist</span>
        </Link>
        <FontToggle />
      </header>

      <main className="home-main">
        <div className="home-content">
          <h1>A focused encyclopedia.</h1>
          <InputButtonGroup />
          <p className="search-hint" aria-label="Keyboard shortcuts">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> navigate
            </span>
            <span>
              <kbd>Enter</kbd> open
            </span>
            <span>
              <kbd>⌘</kbd> / <kbd>Ctrl</kbd> + <kbd>K</kbd> focus search
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}
