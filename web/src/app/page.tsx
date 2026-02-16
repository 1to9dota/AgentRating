import Link from "next/link";
import { getAllPlugins, getCategories, getPluginsByCategory } from "@/lib/data";
import { PluginCard } from "@/components/PluginCard";
import { T } from "@/components/T";
import { CategoryName } from "@/components/CategoryName";

export default function Home() {
  const plugins = getAllPlugins();
  const categories = getCategories().filter((c) => c.count > 0);

  return (
    <div>
      {/* Hero 区域 */}
      <section className="py-20 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            <T k="home.title" />
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            <T k="home.subtitle" />
          </p>
        </div>
      </section>

      {/* 统计栏 */}
      <section className="border-y bg-muted/30 py-4">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">
            {plugins.length}
          </span>{" "}
          <T k="home.pluginsRated" />{" "}
          <span className="mx-2" aria-hidden="true">
            &middot;
          </span>{" "}
          <span className="font-semibold text-foreground">
            {categories.length}
          </span>{" "}
          <T k="home.categories" />{" "}
          <span className="mx-2" aria-hidden="true">
            &middot;
          </span>{" "}
          <T k="home.updatedWeekly" />
        </div>
      </section>

      {/* 分类预览 */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="space-y-16">
            {categories.map((category) => {
              const categoryPlugins = getPluginsByCategory(category.slug).slice(
                0,
                3
              );

              return (
                <div key={category.slug}>
                  <div className="flex items-center justify-between mb-6">
                    <Link
                      href={`/category/${category.slug}`}
                      className="text-2xl font-bold hover:underline"
                    >
                      <CategoryName slug={category.slug} fallback={category.name} />
                    </Link>
                    <Link
                      href={`/category/${category.slug}`}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <T k="home.viewAll" />
                    </Link>
                  </div>
                  <div className="space-y-3">
                    {categoryPlugins.map((plugin, index) => (
                      <PluginCard
                        key={plugin.slug}
                        plugin={plugin}
                        rank={index + 1}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
