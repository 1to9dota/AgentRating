"""管线编排：discover → collect → analyze → score → 输出 JSON"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import sys
from pathlib import Path

from dotenv import load_dotenv

from scripts.discover import discover_plugins, PluginEntry
from scripts.collect import fetch_repo_data, RepoData
from scripts.analyze import analyze_readme, AnalysisResult
from scripts.score import calculate_scores, PluginData

# ---------------------------------------------------------------------------
# 分类映射：awesome-mcp-servers 原始分类 → 我们的 6 个标准 slug
# ---------------------------------------------------------------------------

CATEGORY_SLUGS: dict[str, str] = {
    "development-coding": "Development & Coding",
    "data-database": "Data & Database",
    "web-search": "Web & Search",
    "productivity": "Productivity",
    "ai-llm": "AI & LLM",
    "design-media": "Design & Media",
}

# 关键词 → slug  (关键词全小写，匹配时也先转小写)
CATEGORY_MAP: dict[str, str] = {
    # Development & Coding
    "developer tools": "development-coding",
    "coding": "development-coding",
    "code": "development-coding",
    "development": "development-coding",
    "ide": "development-coding",
    "git": "development-coding",
    "version control": "development-coding",
    "testing": "development-coding",
    "devops": "development-coding",
    "ci/cd": "development-coding",
    "programming": "development-coding",
    "compiler": "development-coding",
    "debugging": "development-coding",
    "sdk": "development-coding",
    # Data & Database
    "database": "data-database",
    "data": "data-database",
    "sql": "data-database",
    "analytics": "data-database",
    "storage": "data-database",
    "file system": "data-database",
    "file management": "data-database",
    "memory": "data-database",
    "knowledge": "data-database",
    "knowledge & memory": "data-database",
    # Web & Search
    "web": "web-search",
    "search": "web-search",
    "browser": "web-search",
    "scraping": "web-search",
    "automation": "web-search",
    "browser automation": "web-search",
    "web search": "web-search",
    # Productivity
    "productivity": "productivity",
    "communication": "productivity",
    "cloud platforms": "productivity",
    "cloud": "productivity",
    "finance": "productivity",
    "travel": "productivity",
    "location": "productivity",
    "note": "productivity",
    "calendar": "productivity",
    "email": "productivity",
    "task": "productivity",
    "project management": "productivity",
    # AI & LLM
    "ai": "ai-llm",
    "llm": "ai-llm",
    "machine learning": "ai-llm",
    "model": "ai-llm",
    "nlp": "ai-llm",
    "language model": "ai-llm",
    "artificial intelligence": "ai-llm",
    # Design & Media
    "design": "design-media",
    "media": "design-media",
    "image": "design-media",
    "art": "design-media",
    "video": "design-media",
    "audio": "design-media",
    "music": "design-media",
    "multimedia": "design-media",
    "graphics": "design-media",
}


def _map_category(raw_category: str) -> str:
    """将 awesome-mcp-servers 的原始分类映射到我们的 6 个标准 slug。

    匹配逻辑：遍历 CATEGORY_MAP 的关键词，看原始分类字符串中是否包含该关键词。
    如果都不匹配，默认归入 'productivity'。
    """
    lower = raw_category.lower()

    # 先尝试精确匹配整个分类名
    if lower in CATEGORY_MAP:
        return CATEGORY_MAP[lower]

    # 再尝试关键词包含匹配
    for keyword, slug in CATEGORY_MAP.items():
        if keyword in lower:
            return slug

    # 默认分类
    return "productivity"


# ---------------------------------------------------------------------------
# 管线核心
# ---------------------------------------------------------------------------

async def run_pipeline(limit: int = 100) -> list[dict]:
    """执行完整数据管线：discover → collect → analyze → score → 组装 JSON"""

    # ---- Step 1: 发现插件 ----
    print(f"[1/5] 发现插件（最多 {limit} 个）...")
    entries = await discover_plugins(limit=limit)
    print(f"      发现 {len(entries)} 个插件")

    # ---- Step 2: 采集 GitHub 数据 ----
    token = os.environ.get("GITHUB_TOKEN", "")
    if not token:
        print("[错误] 未设置 GITHUB_TOKEN，无法采集 GitHub 数据。请在 .env 中设置。")
        sys.exit(1)

    print(f"[2/5] 采集 GitHub 数据...")
    collected: list[tuple[PluginEntry, RepoData]] = []
    for i, entry in enumerate(entries, 1):
        if i % 10 == 0 or i == 1:
            print(f"      采集中 {i}/{len(entries)} — {entry.owner}/{entry.repo}")
        try:
            repo_data = await fetch_repo_data(entry.owner, entry.repo, token=token)
            collected.append((entry, repo_data))
        except Exception as e:
            print(f"      [跳过] {entry.owner}/{entry.repo}: {e}")

    print(f"      成功采集 {len(collected)}/{len(entries)} 个")

    # ---- Step 3: AI 分析 README ----
    has_api_key = bool(os.environ.get("OPENAI_API_KEY", ""))
    if not has_api_key:
        print("[3/5] 未设置 OPENAI_API_KEY，使用默认值代替 AI 分析...")
    else:
        print(f"[3/5] AI 分析 README...")

    analyses: list[AnalysisResult | None] = []

    # 使用信号量控制并发，避免同时发送过多请求
    sem = asyncio.Semaphore(5)

    async def _analyze_one(idx: int, entry: PluginEntry, repo_data: RepoData) -> AnalysisResult:
        if not has_api_key:
            return AnalysisResult(
                doc_score=5.0,
                one_liner=entry.description[:80] if entry.description else "MCP server plugin",
                summary=entry.description or "No description available.",
                category_suggestion="",
                install_guide="",
                usage_guide="",
            )
        async with sem:
            if idx % 10 == 0 or idx == 1:
                print(f"      分析中 {idx}/{len(collected)} — {entry.owner}/{entry.repo}")
            try:
                return await analyze_readme(
                    f"{entry.owner}/{entry.repo}",
                    repo_data.readme_text,
                )
            except Exception as e:
                print(f"      [跳过分析] {entry.owner}/{entry.repo}: {e}")
                return AnalysisResult(
                    doc_score=5.0,
                    one_liner=entry.description[:80] if entry.description else "MCP server plugin",
                    summary=entry.description or "No description available.",
                    category_suggestion="",
                    install_guide="",
                    usage_guide="",
                )

    tasks = [
        _analyze_one(i, entry, repo_data)
        for i, (entry, repo_data) in enumerate(collected, 1)
    ]
    analyses = await asyncio.gather(*tasks)
    analyses = list(analyses)

    ai_success = sum(1 for a in analyses if a.install_guide or a.usage_guide)
    print(f"      分析完成（{ai_success}/{len(analyses)} 个包含使用攻略）")

    # ---- Step 4: 计算评分 ----
    print(f"[4/5] 计算评分...")
    plugin_data_list: list[PluginData] = []
    valid_items: list[tuple[PluginEntry, RepoData, AnalysisResult]] = []

    for (entry, repo_data), analysis in zip(collected, analyses):
        if analysis is None:
            continue
        valid_items.append((entry, repo_data, analysis))
        plugin_data_list.append(PluginData(
            stars=repo_data.stars,
            forks=repo_data.forks,
            last_updated=repo_data.last_updated,
            open_issues=repo_data.open_issues,
            closed_issues=repo_data.closed_issues,
            contributors=repo_data.contributors,
            has_typescript=repo_data.has_typescript,
            has_tests=repo_data.has_tests,
            readme_length=repo_data.readme_length,
            doc_score=analysis.doc_score,
        ))

    scores_list = calculate_scores(plugin_data_list)
    print(f"      {len(scores_list)} 个插件完成评分")

    # ---- Step 5: 组装最终 JSON ----
    print(f"[5/5] 组装输出...")
    results: list[dict] = []

    for (entry, repo_data, analysis), scores in zip(valid_items, scores_list):
        category_slug = _map_category(entry.category)
        category_name = CATEGORY_SLUGS.get(category_slug, "Productivity")

        results.append({
            "slug": entry.slug,
            "name": f"{entry.owner}/{entry.repo}",
            "owner": entry.owner,
            "repo": entry.repo,
            "description": entry.description,
            "github_url": entry.github_url,
            "category": category_slug,
            "category_name": category_name,
            "stars": repo_data.stars,
            "forks": repo_data.forks,
            "language": repo_data.language,
            "last_updated": repo_data.last_updated,
            "contributors": repo_data.contributors,
            "open_issues": repo_data.open_issues,
            "closed_issues": repo_data.closed_issues,
            "has_tests": repo_data.has_tests,
            "has_typescript": repo_data.has_typescript,
            "readme_length": repo_data.readme_length,
            "scores": {
                "popularity": scores.popularity,
                "maintenance": scores.maintenance,
                "community": scores.community,
                "documentation": scores.documentation,
                "code_quality": scores.code_quality,
            },
            "overall_score": scores.overall,
            "ai_summary": analysis.summary,
            "one_liner": analysis.one_liner,
            "install_guide": analysis.install_guide,
            "usage_guide": analysis.usage_guide,
        })

    # 按总分降序排序
    results.sort(key=lambda x: x["overall_score"], reverse=True)

    print(f"      完成！共 {len(results)} 个插件")
    return results


# ---------------------------------------------------------------------------
# CLI 入口
# ---------------------------------------------------------------------------

async def main() -> None:
    """CLI 入口：解析参数并执行管线"""
    parser = argparse.ArgumentParser(description="AgentRating 数据管线")
    parser.add_argument(
        "--limit",
        type=int,
        default=100,
        help="最多处理的插件数量 (默认: 100)",
    )
    parser.add_argument(
        "--output",
        type=str,
        default="data/plugins.json",
        help="输出 JSON 文件路径 (默认: data/plugins.json)",
    )
    args = parser.parse_args()

    # 加载 .env 文件
    load_dotenv()

    # 执行管线
    results = await run_pipeline(limit=args.limit)

    # 确保输出目录存在
    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    # 写入 JSON
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    # 同时写入 web/data/ 目录供前端构建使用
    web_data_path = output_path.parent.parent / "web" / "data" / output_path.name
    web_data_path.parent.mkdir(parents=True, exist_ok=True)
    with open(web_data_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    print(f"\n已写入 {output_path} 和 {web_data_path}（{len(results)} 个插件）")


if __name__ == "__main__":
    asyncio.run(main())
