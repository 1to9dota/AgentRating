import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t py-8">
      <div className="container mx-auto flex flex-col items-center gap-2 px-4 text-sm text-muted-foreground">
        <p>Data updated weekly. Powered by GitHub data + Claude AI.</p>
        <Link
          href="#"
          className="hover:text-foreground transition-colors"
        >
          GitHub
        </Link>
      </div>
    </footer>
  );
}
