export interface PluginScores {
  popularity: number;
  maintenance: number;
  community: number;
  documentation: number;
  code_quality: number;
}

export interface Plugin {
  slug: string;
  name: string;
  owner: string;
  repo: string;
  description: string;
  github_url: string;
  category: string;
  category_name: string;
  stars: number;
  forks: number;
  language: string | null;
  last_updated: string;
  contributors: number;
  open_issues: number;
  closed_issues: number;
  has_tests: boolean;
  has_typescript: boolean;
  readme_length: number;
  scores: PluginScores;
  overall_score: number;
  ai_summary: string;
  one_liner: string;
  install_guide: string;
  usage_guide: string;
}

export interface Category {
  slug: string;
  name: string;
  count: number;
}

export const CATEGORIES: Record<string, string> = {
  "development-coding": "Development & Coding",
  "data-database": "Data & Database",
  "web-search": "Web & Search",
  "productivity": "Productivity",
  "ai-llm": "AI & LLM",
  "design-media": "Design & Media",
};
