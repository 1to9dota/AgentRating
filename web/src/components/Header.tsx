import Link from "next/link";
import { LanguageToggle } from "./LanguageToggle";
import { T } from "./T";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          AgentRating
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link
            href="/category/development-coding"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <T k="nav.categories" />
          </Link>
          <Link
            href="/about"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <T k="nav.about" />
          </Link>
          <LanguageToggle />
        </nav>
      </div>
    </header>
  );
}
