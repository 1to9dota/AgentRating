import Link from "next/link";
import { T } from "./T";

export function Footer() {
  return (
    <footer className="border-t py-8">
      <div className="container mx-auto flex flex-col items-center gap-2 px-4 text-sm text-muted-foreground">
        <p>
          <T k="footer.text" />
        </p>
        <Link
          href="#"
          className="hover:text-foreground transition-colors"
        >
          <T k="footer.github" />
        </Link>
      </div>
    </footer>
  );
}
