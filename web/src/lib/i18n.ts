export type Locale = "en" | "zh";

export const translations = {
  en: {
    // Header
    "nav.categories": "Categories",
    "nav.about": "About",

    // Homepage
    "home.title": "Find the Best MCP Plugins",
    "home.subtitle":
      "Data-driven ratings for Model Context Protocol servers. Updated weekly.",
    "home.pluginsRated": "plugins rated",
    "home.categories": "categories",
    "home.updatedWeekly": "Updated weekly",
    "home.viewAll": "View all →",

    // Breadcrumb
    "breadcrumb.home": "Home",
    "breadcrumb.categories": "Categories",

    // Category page
    "category.pluginCount": "{count} plugins in this category",
    "category.pluginCountSingular": "{count} plugin in this category",
    "category.emptyTitle": "No plugins in this category yet.",
    "category.emptySubtitle": "Check back soon — we update weekly.",
    "category.back": "← Back to all categories",

    // Plugin detail
    "plugin.scoreBreakdown": "Score Breakdown",
    "plugin.aiReview": "AI Review",
    "plugin.githubStats": "GitHub Stats",
    "plugin.similarIn": "Similar Plugins in {category}",
    "plugin.stars": "Stars",
    "plugin.forks": "Forks",
    "plugin.contributors": "Contributors",
    "plugin.language": "Language",
    "plugin.lastUpdated": "Last Updated",
    "plugin.openIssues": "Open Issues",
    "plugin.quickStart": "Quick Start Guide",
    "plugin.installation": "Installation & Configuration",
    "plugin.usage": "Usage Guide",
    "plugin.noGuide": "No usage guide available yet. Check the GitHub repository for details.",
    "plugin.backToCategory": "← Back to {category}",
    "plugin.backHome": "← Home",

    // Scores
    "score.popularity": "Popularity",
    "score.maintenance": "Maintenance",
    "score.community": "Community",
    "score.documentation": "Documentation",
    "score.codeQuality": "Code Quality",

    // About page
    "about.title": "About AgentRating",
    "about.whatIs": "What is AgentRating?",
    "about.whatIsDesc":
      "AgentRating is a data-driven rating platform for MCP (Model Context Protocol) plugins. We analyze GitHub metrics, community activity, and documentation quality to generate objective scores, helping developers quickly find high-quality tools.",
    "about.methodology": "Rating Methodology",
    "about.methodologyDesc":
      "We evaluate MCP plugins across 5 dimensions, each with a different weight:",
    "about.dim.popularity": "Popularity",
    "about.dim.popularityPct": "20%",
    "about.dim.popularityDesc":
      "Based on GitHub stars and forks. Reflects community recognition and adoption breadth.",
    "about.dim.maintenance": "Maintenance",
    "about.dim.maintenancePct": "25%",
    "about.dim.maintenanceDesc":
      "Frequency and recency of project updates. Actively maintained projects are more reliable and can quickly fix issues.",
    "about.dim.community": "Community",
    "about.dim.communityPct": "20%",
    "about.dim.communityDesc":
      "Issue response speed and contributor diversity. An active community means better support and continuous improvement.",
    "about.dim.documentation": "Documentation",
    "about.dim.documentationPct": "20%",
    "about.dim.documentationDesc":
      "README completeness, code examples, and clarity of installation instructions. Good docs dramatically lower the barrier to entry.",
    "about.dim.codeQuality": "Code Quality",
    "about.dim.codeQualityPct": "15%",
    "about.dim.codeQualityDesc":
      "TypeScript adoption, test coverage, and dependency management. High-quality code is more stable and easier to maintain.",
    "about.howScores": "How Scores Work",
    "about.howScoresDesc":
      "The overall score is a weighted average of the 5 dimensions above, ranging from 0 to 10. We use color coding for quick quality identification:",
    "about.scoreExcellent": "8.0–10.0 — Excellent, trustworthy",
    "about.scoreGood": "6.0–7.9 — Good, worth considering",
    "about.scoreCaution": "0.0–5.9 — Use with caution, may have issues",
    "about.dataSources": "Data Sources",
    "about.dataSourcesDesc": "Our ratings are based on the following data sources:",
    "about.ds.github":
      "GitHub API — stars, forks, commits, issues, contributors and other quantitative metrics",
    "about.ds.ai":
      "Claude AI — AI analysis of README quality, example completeness, and installation clarity",
    "about.ds.code":
      "Repository analysis — TypeScript adoption, test files, dependency management",
    "about.dataNote": "Data is updated weekly to keep ratings current.",
    "about.openSource": "Open Source",
    "about.openSourceDesc":
      "AgentRating itself is open source. We believe transparent scoring algorithms build more trust.",
    "about.viewGithub": "View GitHub Repository",
    "about.contribute":
      "Issues and PRs are welcome to help us improve the rating algorithm and user experience.",

    // Footer
    "footer.text": "Data updated weekly. Powered by GitHub data + Claude AI.",
    "footer.github": "GitHub",
  },
  zh: {
    // Header
    "nav.categories": "分类",
    "nav.about": "关于",

    // Homepage
    "home.title": "发现最好的 MCP 插件",
    "home.subtitle": "数据驱动的 MCP 插件评级平台，每周更新。",
    "home.pluginsRated": "个插件已评测",
    "home.categories": "个分类",
    "home.updatedWeekly": "每周更新",
    "home.viewAll": "查看全部 →",

    // Breadcrumb
    "breadcrumb.home": "首页",
    "breadcrumb.categories": "分类",

    // Category page
    "category.pluginCount": "该分类共 {count} 个插件",
    "category.pluginCountSingular": "该分类共 {count} 个插件",
    "category.emptyTitle": "该分类暂无插件。",
    "category.emptySubtitle": "我们每周更新，请稍后再来。",
    "category.back": "← 返回所有分类",

    // Plugin detail
    "plugin.scoreBreakdown": "评分详情",
    "plugin.aiReview": "AI 评测",
    "plugin.githubStats": "GitHub 数据",
    "plugin.similarIn": "{category} 的相似插件",
    "plugin.stars": "星标",
    "plugin.forks": "Fork",
    "plugin.contributors": "贡献者",
    "plugin.language": "语言",
    "plugin.lastUpdated": "最近更新",
    "plugin.openIssues": "未关闭 Issue",
    "plugin.quickStart": "快速上手",
    "plugin.installation": "安装与配置",
    "plugin.usage": "使用方法",
    "plugin.noGuide": "暂无使用攻略，请查看 GitHub 仓库获取详情。",
    "plugin.backToCategory": "← 返回 {category}",
    "plugin.backHome": "← 首页",

    // Scores
    "score.popularity": "人气",
    "score.maintenance": "维护活跃度",
    "score.community": "社区健康度",
    "score.documentation": "文档质量",
    "score.codeQuality": "代码质量",

    // About page
    "about.title": "关于 AgentRating",
    "about.whatIs": "什么是 AgentRating？",
    "about.whatIsDesc":
      "AgentRating 是一个数据驱动的 MCP 插件评级平台。我们通过分析 GitHub 指标、社区活跃度、文档质量等多个维度，为每个 MCP 插件生成客观的综合评分，帮助开发者快速找到高质量的工具。",
    "about.methodology": "评分方法",
    "about.methodologyDesc":
      "我们从 5 个维度评估 MCP 插件，每个维度有不同的权重：",
    "about.dim.popularity": "流行度 (Popularity)",
    "about.dim.popularityPct": "20%",
    "about.dim.popularityDesc":
      "基于 GitHub stars 和 forks 数量。反映社区对项目的认可度和使用广度。",
    "about.dim.maintenance": "维护性 (Maintenance)",
    "about.dim.maintenancePct": "25%",
    "about.dim.maintenanceDesc":
      "项目更新的频率和时效性。活跃维护的项目更可靠，能及时修复问题和适配新特性。",
    "about.dim.community": "社区活跃度 (Community)",
    "about.dim.communityPct": "20%",
    "about.dim.communityDesc":
      "Issue 响应速度和贡献者多样性。活跃的社区意味着更好的支持和持续改进。",
    "about.dim.documentation": "文档质量 (Documentation)",
    "about.dim.documentationPct": "20%",
    "about.dim.documentationDesc":
      "README 完整度、示例代码、安装说明的清晰程度。好文档能大幅降低上手门槛。",
    "about.dim.codeQuality": "代码质量 (Code Quality)",
    "about.dim.codeQualityPct": "15%",
    "about.dim.codeQualityDesc":
      "TypeScript 使用率、测试覆盖率、依赖管理规范。高质量代码更稳定、更易维护。",
    "about.howScores": "评分机制",
    "about.howScoresDesc":
      "综合评分是上述 5 个维度的加权平均值，范围为 0-10 分。我们使用颜色编码快速识别质量：",
    "about.scoreExcellent": "8.0–10.0 — 优秀，值得信赖",
    "about.scoreGood": "6.0–7.9 — 良好，可以考虑",
    "about.scoreCaution": "0.0–5.9 — 需谨慎，可能存在问题",
    "about.dataSources": "数据来源",
    "about.dataSourcesDesc": "我们的评分基于以下数据源：",
    "about.ds.github":
      "GitHub API — 获取 stars、forks、commits、issues、contributors 等量化指标",
    "about.ds.ai":
      "Claude AI — 使用 AI 分析 README 文档质量、示例完整度、安装说明清晰度",
    "about.ds.code":
      "代码仓库分析 — 检测 TypeScript 使用率、测试文件、依赖管理配置",
    "about.dataNote": "数据每周更新一次，确保评分反映项目的最新状态。",
    "about.openSource": "开源项目",
    "about.openSourceDesc":
      "AgentRating 本身也是开源的。我们相信透明的评分算法能建立更多信任。",
    "about.viewGithub": "查看 GitHub 仓库",
    "about.contribute":
      "欢迎提交 Issue 和 PR，帮助我们改进评分算法和用户体验。",

    // Footer
    "footer.text": "数据每周更新。基于 GitHub 数据 + Claude AI 分析。",
    "footer.github": "GitHub",
  },
} as const;

export type TranslationKey = keyof (typeof translations)["en"];

export function t(
  locale: Locale,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  let text: string =
    translations[locale][key] || translations.en[key] || key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}

/** 分类名的中文映射 */
export const CATEGORIES_ZH: Record<string, string> = {
  "development-coding": "开发工具",
  "data-database": "数据与数据库",
  "web-search": "网络与搜索",
  productivity: "效率工具",
  "ai-llm": "AI 与大模型",
  "design-media": "设计与媒体",
};
