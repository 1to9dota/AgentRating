import { Metadata } from "next";
import Link from "next/link";
import { getPluginsByCategory } from "@/lib/data";
import { CATEGORIES } from "@/lib/types";
import { PluginCard } from "@/components/PluginCard";

interface Props {
  params: Promise<{ slug: string }>;
}

// SSG: 为所有 6 个分类生成静态页面
export async function generateStaticParams() {
  return Object.keys(CATEGORIES).map((slug) => ({ slug }));
}

// 动态生成每个分类页的 metadata
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const name = CATEGORIES[slug] || slug;
  return {
    title: `Best MCP Plugins for ${name}`,
    description: `Top rated MCP plugins for ${name}. Data-driven ratings updated weekly.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const categoryName = CATEGORIES[slug] || slug;
  const plugins = getPluginsByCategory(slug);

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      {/* 面包屑导航 */}
      <nav className="mb-8 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span>Categories</span>
        <span className="mx-2" aria-hidden="true">
          /
        </span>
        <span className="text-foreground">{categoryName}</span>
      </nav>

      {/* 页面标题 */}
      <h1 className="text-3xl font-bold tracking-tight">{categoryName}</h1>
      <p className="mt-2 text-muted-foreground">
        {plugins.length} {plugins.length === 1 ? "plugin" : "plugins"} in this
        category
      </p>

      {/* 插件排名列表 */}
      {plugins.length > 0 ? (
        <div className="mt-8 space-y-3">
          {plugins.map((plugin, index) => (
            <PluginCard key={plugin.slug} plugin={plugin} rank={index + 1} />
          ))}
        </div>
      ) : (
        <div className="mt-12 text-center text-muted-foreground">
          <p>No plugins in this category yet.</p>
          <p className="mt-1 text-sm">Check back soon — we update weekly.</p>
        </div>
      )}

      {/* 返回首页链接 */}
      <div className="mt-12">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          &larr; Back to all categories
        </Link>
      </div>
    </div>
  );
}
