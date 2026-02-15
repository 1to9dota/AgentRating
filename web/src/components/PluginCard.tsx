import Link from "next/link";
import { Star } from "lucide-react";
import { Plugin } from "@/lib/types";
import { ScoreBadge } from "./ScoreBadge";

interface PluginCardProps {
  plugin: Plugin;
  rank?: number;
}

export function PluginCard({ plugin, rank }: PluginCardProps) {
  return (
    <Link href={`/plugin/${plugin.slug}`} className="block">
      <div className="flex items-center gap-4 rounded-lg border p-4 hover:bg-muted/50 transition-colors">
        {rank && (
          <span className="text-2xl font-bold text-muted-foreground w-8 text-center">
            {rank}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">{plugin.name}</div>
          <div className="text-sm text-muted-foreground truncate">
            {plugin.one_liner}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3" />
              {plugin.stars.toLocaleString()}
            </span>
            {plugin.language && <span>{plugin.language}</span>}
          </div>
        </div>
        <ScoreBadge score={plugin.overall_score} />
      </div>
    </Link>
  );
}
