import { Plugin, Category, CATEGORIES } from "./types";
import fs from "fs";
import path from "path";

function loadPlugins(): Plugin[] {
  // 多路径查找：兼容本地开发和 Vercel 部署
  const candidates = [
    path.join(process.cwd(), "data", "plugins.json"),
    path.join(process.cwd(), "..", "data", "plugins.json"),
    path.join(process.cwd(), "data", "plugins.sample.json"),
    path.join(process.cwd(), "..", "data", "plugins.sample.json"),
  ];

  const filePath = candidates.find((p) => fs.existsSync(p));
  if (!filePath) {
    console.warn("No plugins data file found, returning empty array");
    return [];
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as Plugin[];
}

let _cache: Plugin[] | null = null;

function getPlugins(): Plugin[] {
  if (!_cache) {
    _cache = loadPlugins();
  }
  return _cache;
}

export function getAllPlugins(): Plugin[] {
  return getPlugins();
}

export function getPluginBySlug(slug: string): Plugin | undefined {
  return getPlugins().find((p) => p.slug === slug);
}

export function getPluginsByCategory(categorySlug: string): Plugin[] {
  return getPlugins()
    .filter((p) => p.category === categorySlug)
    .sort((a, b) => b.overall_score - a.overall_score);
}

export function getCategories(): Category[] {
  const plugins = getPlugins();
  return Object.entries(CATEGORIES).map(([slug, name]) => ({
    slug,
    name,
    count: plugins.filter((p) => p.category === slug).length,
  }));
}

export function getTopPlugins(limit: number = 10): Plugin[] {
  return getPlugins()
    .sort((a, b) => b.overall_score - a.overall_score)
    .slice(0, limit);
}
