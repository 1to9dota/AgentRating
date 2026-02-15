import { cn } from "@/lib/utils";

interface ScoreBadgeProps {
  score: number;
  size?: "sm" | "lg";
}

export function ScoreBadge({ score, size = "sm" }: ScoreBadgeProps) {
  const color =
    score >= 8
      ? "bg-green-100 text-green-800 border-green-200"
      : score >= 6
        ? "bg-yellow-100 text-yellow-800 border-yellow-200"
        : "bg-red-100 text-red-800 border-red-200";

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-lg border font-bold",
        color,
        size === "lg" ? "text-3xl px-4 py-2" : "text-sm px-2 py-0.5"
      )}
    >
      {score.toFixed(1)}
    </span>
  );
}
