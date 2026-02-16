import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Star,
  GitFork,
  Users,
  Code2,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  getAllPlugins,
  getPluginBySlug,
  getPluginsByCategory,
} from "@/lib/data";
import { CATEGORIES, PluginScores } from "@/lib/types";
import { ScoreBadge } from "@/components/ScoreBadge";
import { RadarChart } from "@/components/RadarChart";
import { PluginCard } from "@/components/PluginCard";
import { MarkdownContent } from "@/components/MarkdownContent";
import { T } from "@/components/T";
import { CategoryName } from "@/components/CategoryName";

// --- 辅助函数 ---

/** 将日期字符串转换为相对时间（如 "3 days ago"） */
function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffYear > 0) return `${diffYear} ${diffYear === 1 ? "year" : "years"} ago`;
  if (diffMonth > 0) return `${diffMonth} ${diffMonth === 1 ? "month" : "months"} ago`;
  if (diffWeek > 0) return `${diffWeek} ${diffWeek === 1 ? "week" : "weeks"} ago`;
  if (diffDay > 0) return `${diffDay} ${diffDay === 1 ? "day" : "days"} ago`;
  if (diffHour > 0) return `${diffHour} ${diffHour === 1 ? "hour" : "hours"} ago`;
  if (diffMin > 0) return `${diffMin} ${diffMin === 1 ? "minute" : "minutes"} ago`;
  return "just now";
}

// --- 分数条组件（label 支持 ReactNode 以兼容 T 组件） ---

const DIMENSION_KEYS: (keyof PluginScores)[] = [
  "popularity",
  "maintenance",
  "community",
  "documentation",
  "code_quality",
];

const DIMENSION_TRANSLATION_KEYS = {
  popularity: "score.popularity",
  maintenance: "score.maintenance",
  community: "score.community",
  documentation: "score.documentation",
  code_quality: "score.codeQuality",
} as const;

const DIMENSION_COLORS: Record<keyof PluginScores, string> = {
  popularity: "bg-blue-500",
  maintenance: "bg-green-500",
  community: "bg-purple-500",
  documentation: "bg-amber-500",
  code_quality: "bg-rose-500",
};

function ScoreBar({
  label,
  value,
  color,
}: {
  label: React.ReactNode;
  value: number;
  color: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">{value.toFixed(1)}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all`}
          style={{ width: `${(value / 10) * 100}%` }}
        />
      </div>
    </div>
  );
}

// --- SSG ---

export async function generateStaticParams() {
  return getAllPlugins().map((p) => ({ slug: p.slug }));
}

// --- Metadata ---

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const plugin = getPluginBySlug(slug);
  if (!plugin) return { title: "Plugin Not Found" };

  return {
    title: `${plugin.name} — MCP Plugin Rating`,
    description: plugin.one_liner,
  };
}

// --- GitHub Stats 网格项（label 支持 ReactNode） ---

function StatItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: React.ReactNode;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-4">
      <span className="text-muted-foreground">{icon}</span>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-semibold text-sm">{value}</div>
      </div>
    </div>
  );
}

// --- 页面组件 ---

export default async function PluginDetailPage({ params }: Props) {
  const { slug } = await params;
  const plugin = getPluginBySlug(slug);

  if (!plugin) {
    notFound();
  }

  // 同分类的其他插件（排除自身），取前 3
  const similarPlugins = getPluginsByCategory(plugin.category)
    .filter((p) => p.slug !== plugin.slug)
    .slice(0, 3);

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      {/* 面包屑导航 */}
      <nav className="mb-8 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          <T k="breadcrumb.home" />
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <Link
          href={`/category/${plugin.category}`}
          className="hover:text-foreground transition-colors"
        >
          <CategoryName slug={plugin.category} />
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-foreground">{plugin.name}</span>
      </nav>

      {/* ========== 1. Header ========== */}
      <section className="mb-12">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {plugin.name}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              {plugin.one_liner}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {/* 分类标签 */}
              <Link
                href={`/category/${plugin.category}`}
                className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium hover:bg-muted transition-colors"
              >
                <CategoryName slug={plugin.category} />
              </Link>
              {/* GitHub 链接 */}
              <a
                href={plugin.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Code2 className="h-4 w-4" />
                {plugin.owner}/{plugin.repo}
              </a>
            </div>
          </div>
          {/* 总分 */}
          <div className="shrink-0">
            <ScoreBadge score={plugin.overall_score} size="lg" />
          </div>
        </div>
      </section>

      {/* ========== 2. Scores: 雷达图 + 分数条 ========== */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold mb-6">
          <T k="plugin.scoreBreakdown" />
        </h2>
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
          {/* 雷达图 */}
          <div className="shrink-0">
            <RadarChart scores={plugin.scores} />
          </div>
          {/* 各维度分数条 */}
          <div className="flex-1 w-full space-y-4">
            {DIMENSION_KEYS.map((key) => (
              <ScoreBar
                key={key}
                label={<T k={DIMENSION_TRANSLATION_KEYS[key]} />}
                value={plugin.scores[key]}
                color={DIMENSION_COLORS[key]}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ========== 3. AI Review ========== */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold mb-4">
          <T k="plugin.aiReview" />
        </h2>
        <div className="rounded-lg border bg-muted/30 p-6">
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {plugin.ai_summary}
          </p>
        </div>
      </section>

      {/* ========== 4. Quick Start Guide ========== */}
      {(plugin.install_guide || plugin.usage_guide) ? (
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">
            <T k="plugin.quickStart" />
          </h2>
          <div className="rounded-lg border bg-muted/30 p-6 space-y-6">
            {plugin.install_guide && (
              <div>
                <h3 className="text-sm font-semibold mb-3 text-foreground">
                  <T k="plugin.installation" />
                </h3>
                <MarkdownContent content={plugin.install_guide} />
              </div>
            )}
            {plugin.usage_guide && (
              <div>
                <h3 className="text-sm font-semibold mb-3 text-foreground">
                  <T k="plugin.usage" />
                </h3>
                <MarkdownContent content={plugin.usage_guide} />
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">
            <T k="plugin.quickStart" />
          </h2>
          <div className="rounded-lg border bg-muted/30 p-6">
            <p className="text-sm text-muted-foreground">
              <T k="plugin.noGuide" />
            </p>
          </div>
        </section>
      )}

      {/* ========== 5. GitHub Stats ========== */}
      <section className="mb-12">
        <h2 className="text-xl font-semibold mb-4">
          <T k="plugin.githubStats" />
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <StatItem icon={<Star className="h-4 w-4" />} label={<T k="plugin.stars" />} value={plugin.stars.toLocaleString()} />
          <StatItem icon={<GitFork className="h-4 w-4" />} label={<T k="plugin.forks" />} value={plugin.forks.toLocaleString()} />
          <StatItem icon={<Users className="h-4 w-4" />} label={<T k="plugin.contributors" />} value={plugin.contributors.toLocaleString()} />
          <StatItem icon={<Code2 className="h-4 w-4" />} label={<T k="plugin.language" />} value={plugin.language || "N/A"} />
          <StatItem icon={<Clock className="h-4 w-4" />} label={<T k="plugin.lastUpdated" />} value={timeAgo(plugin.last_updated)} />
          <StatItem icon={<AlertCircle className="h-4 w-4" />} label={<T k="plugin.openIssues" />} value={plugin.open_issues.toLocaleString()} />
        </div>
      </section>

      {/* ========== 6. Similar Plugins ========== */}
      {similarPlugins.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-4">
            <T k="plugin.similarIn" params={{ category: CATEGORIES[plugin.category] || plugin.category_name }} />
          </h2>
          <div className="space-y-3">
            {similarPlugins.map((p) => (
              <PluginCard key={p.slug} plugin={p} />
            ))}
          </div>
        </section>
      )}

      {/* 返回链接 */}
      <div className="mt-12 flex gap-4">
        <Link
          href={`/category/${plugin.category}`}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <T k="plugin.backToCategory" params={{ category: CATEGORIES[plugin.category] || plugin.category_name }} />
        </Link>
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <T k="plugin.backHome" />
        </Link>
      </div>
    </div>
  );
}
