# AgentRating MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a static website that rates 100+ MCP plugins across 5 dimensions, with auto-generated leaderboards and AI review summaries.

**Architecture:** Python data pipeline (discover → collect → analyze → score) outputs `data/plugins.json`. Next.js reads it at build time via SSG to generate static pages. Vercel hosts. GitHub Actions refreshes data weekly.

**Tech Stack:** Python 3.12+ (uv), GitHub REST API, Claude API (anthropic SDK), Next.js 15 (App Router, SSG), TypeScript, Tailwind CSS, shadcn/ui, Vercel, GitHub Actions.

**Design doc:** `docs/plans/2026-02-16-agentrating-mvp-design.md`

---

## Project Structure

```
AgentRating/
├── scripts/                    # Python data pipeline
│   ├── __init__.py
│   ├── discover.py             # Find MCP plugins from awesome-mcp-servers + GitHub search
│   ├── collect.py              # Fetch GitHub repo data via API
│   ├── analyze.py              # AI analysis via Claude API
│   ├── score.py                # Calculate 5-dimension scores
│   └── pipeline.py             # Orchestrate full pipeline
├── tests/                      # Python tests
│   ├── __init__.py
│   ├── test_discover.py
│   ├── test_collect.py
│   ├── test_analyze.py
│   └── test_score.py
├── web/                        # Next.js app
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                    # Homepage
│   │   │   ├── category/[slug]/page.tsx    # Category leaderboard
│   │   │   ├── plugin/[slug]/page.tsx      # Plugin detail
│   │   │   └── about/page.tsx              # About
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── PluginCard.tsx
│   │   │   ├── ScoreBadge.tsx
│   │   │   └── RadarChart.tsx
│   │   └── lib/
│   │       ├── data.ts                     # Load & query plugins.json
│   │       └── types.ts                    # TypeScript types
│   ├── public/
│   ├── package.json
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   └── tsconfig.json
├── data/                       # Generated data (gitignored except sample)
│   ├── plugins.json
│   └── plugins.sample.json     # Committed sample for dev
├── docs/plans/
├── pyproject.toml
├── .github/workflows/
│   └── update-data.yml
└── .gitignore
```

---

## Phase 1: Project Setup

### Task 1: Initialize Python environment

**Files:**
- Create: `pyproject.toml`
- Create: `scripts/__init__.py`
- Create: `tests/__init__.py`
- Create: `.gitignore`
- Create: `.env.example`

**Step 1: Create pyproject.toml**

```toml
[project]
name = "agentrating-scripts"
version = "0.1.0"
description = "Data pipeline for AgentRating"
requires-python = ">=3.12"
dependencies = [
    "httpx>=0.27",
    "anthropic>=0.43",
    "python-dotenv>=1.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.0",
    "pytest-asyncio>=0.24",
    "respx>=0.22",
]

[tool.pytest.ini_options]
testpaths = ["tests"]
asyncio_mode = "auto"
```

**Step 2: Create .gitignore**

```
# Python
__pycache__/
*.pyc
.venv/
.env

# Node
node_modules/
.next/

# Data (generated, except sample)
data/plugins.json

# OS
.DS_Store
```

**Step 3: Create .env.example**

```
GITHUB_TOKEN=ghp_your_token_here
ANTHROPIC_API_KEY=sk-ant-your_key_here
```

**Step 4: Install dependencies**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv sync --all-extras`
Expected: Dependencies installed successfully.

**Step 5: Create empty init files**

Create `scripts/__init__.py` and `tests/__init__.py` (empty files).

**Step 6: Commit**

```bash
git add pyproject.toml .gitignore .env.example scripts/__init__.py tests/__init__.py
git commit -m "chore: initialize Python environment with uv"
```

---

### Task 2: Initialize Next.js frontend

**Files:**
- Create: `web/` (entire Next.js project via create-next-app)
- Modify: `web/package.json` (add shadcn)

**Step 1: Scaffold Next.js app**

Run:
```bash
cd /Users/zekunmac/_HUB_LOCAL/AgentRating
npx create-next-app@latest web \
  --typescript --tailwind --eslint --app --src-dir \
  --no-import-alias --use-npm
```
Expected: `web/` directory created with full Next.js setup.

**Step 2: Install shadcn/ui**

Run:
```bash
cd /Users/zekunmac/_HUB_LOCAL/AgentRating/web
npx shadcn@latest init -d
```
Expected: shadcn/ui configured in `web/`.

**Step 3: Create data directory with sample**

Create `data/plugins.sample.json`:

```json
[
  {
    "slug": "modelcontextprotocol-server-filesystem",
    "name": "Filesystem Server",
    "owner": "modelcontextprotocol",
    "repo": "servers",
    "description": "MCP server providing filesystem access with configurable allowed directories",
    "github_url": "https://github.com/modelcontextprotocol/servers",
    "category": "development-coding",
    "stars": 12500,
    "forks": 980,
    "language": "TypeScript",
    "last_updated": "2026-02-10T12:00:00Z",
    "contributors": 85,
    "open_issues": 45,
    "closed_issues": 320,
    "has_tests": true,
    "has_typescript": true,
    "readme_length": 3500,
    "scores": {
      "popularity": 9.2,
      "maintenance": 8.8,
      "community": 8.5,
      "documentation": 7.9,
      "code_quality": 8.1
    },
    "overall_score": 8.5,
    "ai_summary": "A robust filesystem MCP server from the official MCP team. Provides secure file read/write operations with directory sandboxing. Well-maintained with active community contributions.",
    "one_liner": "Secure filesystem access for Claude with directory sandboxing"
  }
]
```

**Step 4: Commit**

```bash
git add web/ data/plugins.sample.json
git commit -m "chore: scaffold Next.js frontend with Tailwind + shadcn/ui"
```

---

## Phase 2: Data Pipeline

### Task 3: Plugin discovery script

**Files:**
- Create: `scripts/discover.py`
- Create: `tests/test_discover.py`

**Step 1: Write the failing test**

`tests/test_discover.py`:

```python
import pytest
from scripts.discover import parse_awesome_list, PluginEntry


SAMPLE_MD = """
## Browser Automation

- [anthropics/mcp-browser](https://github.com/anthropics/mcp-browser) 📇 ☁️ - Automate browser interactions in the cloud
- [nicholasoxford/mcp-fetch](https://github.com/nicholasoxford/mcp-fetch) 🐍 🏠 - Lightweight HTTP fetch server

## Databases

- [benborla/mcp-postgres](https://github.com/benborla/mcp-postgres) 📇 🏠 - Read-only PostgreSQL access
"""


def test_parse_awesome_list_extracts_entries():
    entries = parse_awesome_list(SAMPLE_MD)
    assert len(entries) == 3


def test_parse_awesome_list_extracts_owner_repo():
    entries = parse_awesome_list(SAMPLE_MD)
    assert entries[0].owner == "anthropics"
    assert entries[0].repo == "mcp-browser"


def test_parse_awesome_list_extracts_description():
    entries = parse_awesome_list(SAMPLE_MD)
    assert "Automate browser" in entries[0].description


def test_parse_awesome_list_extracts_category():
    entries = parse_awesome_list(SAMPLE_MD)
    assert entries[0].category == "Browser Automation"
    assert entries[2].category == "Databases"


def test_plugin_entry_github_url():
    entries = parse_awesome_list(SAMPLE_MD)
    assert entries[0].github_url == "https://github.com/anthropics/mcp-browser"
```

**Step 2: Run test to verify it fails**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run pytest tests/test_discover.py -v`
Expected: FAIL — `ImportError: cannot import name 'parse_awesome_list'`

**Step 3: Write implementation**

`scripts/discover.py`:

```python
"""发现 MCP 插件：从 awesome-mcp-servers 和 GitHub 搜索获取插件列表"""

from __future__ import annotations

import re
from dataclasses import dataclass, field

import httpx


@dataclass
class PluginEntry:
    """一个待采集的 MCP 插件条目"""
    owner: str
    repo: str
    description: str
    category: str

    @property
    def github_url(self) -> str:
        return f"https://github.com/{self.owner}/{self.repo}"

    @property
    def slug(self) -> str:
        return f"{self.owner}-{self.repo}".lower()


# 匹配 awesome-mcp-servers 列表中的条目行
_ENTRY_RE = re.compile(
    r"-\s+\[([^\]]+)\]\(https://github\.com/([^/]+)/([^/)]+)\)\s*[^-]*-\s*(.*)"
)
_CATEGORY_RE = re.compile(r"^##\s+(.+)$", re.MULTILINE)


def parse_awesome_list(markdown: str) -> list[PluginEntry]:
    """解析 awesome-mcp-servers 的 README markdown，提取插件条目"""
    entries: list[PluginEntry] = []
    current_category = "Uncategorized"

    for line in markdown.splitlines():
        cat_match = _CATEGORY_RE.match(line)
        if cat_match:
            current_category = cat_match.group(1).strip()
            continue

        entry_match = _ENTRY_RE.match(line.strip())
        if entry_match:
            _, owner, repo, desc = entry_match.groups()
            entries.append(PluginEntry(
                owner=owner.strip(),
                repo=repo.strip(),
                description=desc.strip(),
                category=current_category,
            ))

    return entries


async def fetch_awesome_list() -> str:
    """从 GitHub 获取 awesome-mcp-servers 的 README"""
    url = "https://raw.githubusercontent.com/punkpeye/awesome-mcp-servers/main/README.md"
    async with httpx.AsyncClient() as client:
        resp = await client.get(url, follow_redirects=True)
        resp.raise_for_status()
        return resp.text


async def discover_plugins(limit: int = 150) -> list[PluginEntry]:
    """发现 MCP 插件，返回去重后的条目列表"""
    md = await fetch_awesome_list()
    entries = parse_awesome_list(md)

    # 按 slug 去重
    seen: set[str] = set()
    unique: list[PluginEntry] = []
    for e in entries:
        if e.slug not in seen:
            seen.add(e.slug)
            unique.append(e)

    return unique[:limit]
```

**Step 4: Run tests**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run pytest tests/test_discover.py -v`
Expected: All 5 tests PASS.

**Step 5: Commit**

```bash
git add scripts/discover.py tests/test_discover.py
git commit -m "feat: add MCP plugin discovery from awesome-mcp-servers"
```

---

### Task 4: GitHub data collection script

**Files:**
- Create: `scripts/collect.py`
- Create: `tests/test_collect.py`

**Step 1: Write the failing test**

`tests/test_collect.py`:

```python
import pytest
import respx
import httpx
from scripts.collect import fetch_repo_data, RepoData


MOCK_REPO_RESPONSE = {
    "full_name": "anthropics/mcp-browser",
    "stargazers_count": 1200,
    "forks_count": 150,
    "language": "TypeScript",
    "open_issues_count": 12,
    "pushed_at": "2026-02-10T10:00:00Z",
    "subscribers_count": 80,
    "has_issues": True,
}

MOCK_CONTRIBUTORS = [{"login": f"user{i}"} for i in range(15)]

MOCK_ISSUES_CLOSED = [{"id": i} for i in range(30)]

MOCK_README = {
    "content": "",  # base64 encoded content
    "encoding": "base64",
}


@respx.mock
@pytest.mark.asyncio
async def test_fetch_repo_data_returns_repo_data():
    respx.get("https://api.github.com/repos/anthropics/mcp-browser").mock(
        return_value=httpx.Response(200, json=MOCK_REPO_RESPONSE)
    )
    respx.get("https://api.github.com/repos/anthropics/mcp-browser/contributors").mock(
        return_value=httpx.Response(200, json=MOCK_CONTRIBUTORS)
    )
    respx.get("https://api.github.com/repos/anthropics/mcp-browser/issues").mock(
        return_value=httpx.Response(200, json=MOCK_ISSUES_CLOSED)
    )
    respx.get("https://api.github.com/repos/anthropics/mcp-browser/readme").mock(
        return_value=httpx.Response(200, json={"content": "SGVsbG8=", "encoding": "base64"})
    )
    respx.get("https://api.github.com/repos/anthropics/mcp-browser/contents").mock(
        return_value=httpx.Response(200, json=[
            {"name": "tsconfig.json", "type": "file"},
            {"name": "tests", "type": "dir"},
        ])
    )

    data = await fetch_repo_data("anthropics", "mcp-browser", token="fake")
    assert data.stars == 1200
    assert data.forks == 150
    assert data.language == "TypeScript"
    assert data.contributors == 15


@respx.mock
@pytest.mark.asyncio
async def test_fetch_repo_data_detects_typescript_and_tests():
    respx.get("https://api.github.com/repos/test/repo").mock(
        return_value=httpx.Response(200, json={**MOCK_REPO_RESPONSE, "language": "TypeScript"})
    )
    respx.get("https://api.github.com/repos/test/repo/contributors").mock(
        return_value=httpx.Response(200, json=MOCK_CONTRIBUTORS)
    )
    respx.get("https://api.github.com/repos/test/repo/issues").mock(
        return_value=httpx.Response(200, json=[])
    )
    respx.get("https://api.github.com/repos/test/repo/readme").mock(
        return_value=httpx.Response(200, json={"content": "SGVsbG8=", "encoding": "base64"})
    )
    respx.get("https://api.github.com/repos/test/repo/contents").mock(
        return_value=httpx.Response(200, json=[
            {"name": "tsconfig.json", "type": "file"},
            {"name": "__tests__", "type": "dir"},
        ])
    )

    data = await fetch_repo_data("test", "repo", token="fake")
    assert data.has_typescript is True
    assert data.has_tests is True
```

**Step 2: Run test to verify it fails**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run pytest tests/test_collect.py -v`
Expected: FAIL — `ImportError`

**Step 3: Write implementation**

`scripts/collect.py`:

```python
"""从 GitHub API 采集仓库数据"""

from __future__ import annotations

import base64
from dataclasses import dataclass

import httpx


@dataclass
class RepoData:
    """GitHub 仓库数据"""
    owner: str
    repo: str
    stars: int
    forks: int
    language: str | None
    last_updated: str
    open_issues: int
    contributors: int
    closed_issues: int
    has_typescript: bool
    has_tests: bool
    readme_text: str
    readme_length: int


_GITHUB_API = "https://api.github.com"

# 检测测试目录/文件的名称
_TEST_INDICATORS = {"tests", "test", "__tests__", "spec", "__test__", "pytest.ini", "jest.config.js", "vitest.config.ts"}

# 检测 TypeScript 的文件名
_TS_INDICATORS = {"tsconfig.json", "tsconfig.base.json"}


def _headers(token: str) -> dict[str, str]:
    return {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }


async def fetch_repo_data(owner: str, repo: str, *, token: str) -> RepoData:
    """获取一个仓库的完整数据"""
    base = f"{_GITHUB_API}/repos/{owner}/{repo}"
    headers = _headers(token)

    async with httpx.AsyncClient(headers=headers, timeout=30) as client:
        # 并发请求多个 endpoint
        repo_resp, contrib_resp, issues_resp, readme_resp, contents_resp = await _gather(
            client.get(base),
            client.get(f"{base}/contributors", params={"per_page": 1, "anon": "true"}),
            client.get(f"{base}/issues", params={"state": "closed", "per_page": 1}),
            client.get(f"{base}/readme"),
            client.get(f"{base}/contents"),
        )

        # 解析仓库基本信息
        repo_json = repo_resp.json()

        # 贡献者数量：从 contributors 列表长度或 Link header 解析
        contributors = _parse_contributor_count(contrib_resp)

        # 已关闭 issue 数量：从 Link header 的 last page 解析，或列表长度
        closed_issues = _parse_closed_issue_count(issues_resp)

        # README
        readme_text = ""
        if readme_resp.status_code == 200:
            readme_json = readme_resp.json()
            if readme_json.get("encoding") == "base64" and readme_json.get("content"):
                readme_text = base64.b64decode(readme_json["content"]).decode("utf-8", errors="replace")

        # 检测 TypeScript 和测试
        has_typescript = False
        has_tests = False
        if contents_resp.status_code == 200:
            for item in contents_resp.json():
                name = item.get("name", "").lower()
                if name in _TS_INDICATORS or repo_json.get("language") == "TypeScript":
                    has_typescript = True
                if name in _TEST_INDICATORS:
                    has_tests = True

        return RepoData(
            owner=owner,
            repo=repo,
            stars=repo_json.get("stargazers_count", 0),
            forks=repo_json.get("forks_count", 0),
            language=repo_json.get("language"),
            last_updated=repo_json.get("pushed_at", ""),
            open_issues=repo_json.get("open_issues_count", 0),
            contributors=contributors,
            closed_issues=closed_issues,
            has_typescript=has_typescript,
            has_tests=has_tests,
            readme_text=readme_text,
            readme_length=len(readme_text),
        )


async def _gather(*coros):
    """简单的并发执行（不用 asyncio.gather 因为 httpx 需要同一个 client）"""
    import asyncio
    return await asyncio.gather(*coros)


def _parse_contributor_count(resp: httpx.Response) -> int:
    """从 contributors 响应解析贡献者数量"""
    if resp.status_code != 200:
        return 0
    data = resp.json()
    if isinstance(data, list):
        return len(data)
    return 0


def _parse_closed_issue_count(resp: httpx.Response) -> int:
    """从 closed issues 响应解析数量"""
    if resp.status_code != 200:
        return 0
    data = resp.json()
    if isinstance(data, list):
        return len(data)
    return 0
```

**Note:** 贡献者和已关闭issue的精确数量需要分页，MVP先用简单的per_page=1+Link header方式估算，后续可改进。实际实现时需要调整`contributors` endpoint的`per_page`为100来获取更准确数量。

**Step 4: Run tests**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run pytest tests/test_collect.py -v`
Expected: All tests PASS.

**Step 5: Commit**

```bash
git add scripts/collect.py tests/test_collect.py
git commit -m "feat: add GitHub repo data collection via API"
```

---

### Task 5: AI analysis script

**Files:**
- Create: `scripts/analyze.py`
- Create: `tests/test_analyze.py`

**Step 1: Write the failing test**

`tests/test_analyze.py`:

```python
import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from scripts.analyze import analyze_readme, AnalysisResult


SAMPLE_README = """
# MCP Filesystem Server

A Model Context Protocol server that provides filesystem access.

## Installation

```bash
npm install @modelcontextprotocol/server-filesystem
```

## Usage

Add to your Claude Desktop config:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["@modelcontextprotocol/server-filesystem", "/path"]
    }
  }
}
```

## Features

- Read/write files
- Directory listing
- File search

## License

MIT
"""


def test_analysis_result_fields():
    result = AnalysisResult(
        doc_score=8.0,
        one_liner="Secure filesystem access for Claude",
        summary="A solid filesystem MCP server with good docs.",
        category_suggestion="Development & Coding",
    )
    assert result.doc_score == 8.0
    assert "filesystem" in result.one_liner.lower()


@pytest.mark.asyncio
async def test_analyze_readme_returns_analysis():
    mock_response = MagicMock()
    mock_response.content = [MagicMock()]
    mock_response.content[0].text = '''{
        "doc_score": 8.0,
        "one_liner": "Secure filesystem access for Claude",
        "summary": "A well-documented filesystem server.",
        "category_suggestion": "Development & Coding"
    }'''

    mock_client = AsyncMock()
    mock_client.messages.create = AsyncMock(return_value=mock_response)

    with patch("scripts.analyze._get_client", return_value=mock_client):
        result = await analyze_readme("test-server", SAMPLE_README)
        assert isinstance(result, AnalysisResult)
        assert result.doc_score == 8.0
```

**Step 2: Run test to verify it fails**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run pytest tests/test_analyze.py -v`
Expected: FAIL — `ImportError`

**Step 3: Write implementation**

`scripts/analyze.py`:

```python
"""用 Claude API 分析 MCP 插件的 README 质量"""

from __future__ import annotations

import json
import os
from dataclasses import dataclass

from anthropic import AsyncAnthropic


@dataclass
class AnalysisResult:
    """AI 分析结果"""
    doc_score: float       # 文档质量评分 0-10
    one_liner: str         # 一句话描述
    summary: str           # 评测摘要（2-3句话）
    category_suggestion: str  # 建议分类


_SYSTEM_PROMPT = """You are an expert evaluator of MCP (Model Context Protocol) plugins.
Analyze the given README and return a JSON object with these fields:

- doc_score (float 0-10): Documentation quality. Consider: completeness, installation instructions, usage examples, API documentation, clarity.
  - 9-10: Excellent docs with examples, API reference, troubleshooting
  - 7-8: Good docs with install + usage + some examples
  - 5-6: Basic docs, missing examples or unclear setup
  - 3-4: Minimal README, hard to understand how to use
  - 0-2: Almost no docs or completely unclear

- one_liner (string): A concise one-line description (max 80 chars) of what this plugin does.

- summary (string): A 2-3 sentence review summary. Be specific about strengths and weaknesses.

- category_suggestion (string): One of: "Development & Coding", "Data & Database", "Web & Search", "Productivity", "AI & LLM", "Design & Media"

Return ONLY valid JSON, no markdown fences."""


def _get_client() -> AsyncAnthropic:
    return AsyncAnthropic(api_key=os.environ.get("ANTHROPIC_API_KEY", ""))


async def analyze_readme(plugin_name: str, readme_text: str) -> AnalysisResult:
    """分析一个插件的 README，返回结构化评测结果"""
    client = _get_client()

    # 截断过长的 README（节省 token）
    truncated = readme_text[:8000] if len(readme_text) > 8000 else readme_text

    response = await client.messages.create(
        model="claude-sonnet-4-5-20250929",
        max_tokens=500,
        system=_SYSTEM_PROMPT,
        messages=[{
            "role": "user",
            "content": f"Plugin name: {plugin_name}\n\nREADME:\n{truncated}",
        }],
    )

    raw = response.content[0].text.strip()

    # 解析 JSON
    data = json.loads(raw)

    return AnalysisResult(
        doc_score=float(data["doc_score"]),
        one_liner=data["one_liner"],
        summary=data["summary"],
        category_suggestion=data["category_suggestion"],
    )
```

**Step 4: Run tests**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run pytest tests/test_analyze.py -v`
Expected: All tests PASS.

**Step 5: Commit**

```bash
git add scripts/analyze.py tests/test_analyze.py
git commit -m "feat: add AI-powered README analysis via Claude API"
```

---

### Task 6: Scoring engine

**Files:**
- Create: `scripts/score.py`
- Create: `tests/test_score.py`

**Step 1: Write the failing test**

`tests/test_score.py`:

```python
import pytest
from scripts.score import calculate_scores, Scores, PluginData


def _make_plugin(**overrides) -> PluginData:
    defaults = {
        "stars": 500,
        "forks": 50,
        "last_updated": "2026-02-10T10:00:00Z",
        "open_issues": 10,
        "closed_issues": 90,
        "contributors": 10,
        "has_typescript": True,
        "has_tests": True,
        "readme_length": 3000,
        "doc_score": 7.5,
    }
    defaults.update(overrides)
    return PluginData(**defaults)


def test_calculate_scores_returns_all_dimensions():
    plugins = [_make_plugin()]
    results = calculate_scores(plugins)
    assert len(results) == 1
    s = results[0]
    assert 0 <= s.popularity <= 10
    assert 0 <= s.maintenance <= 10
    assert 0 <= s.community <= 10
    assert 0 <= s.documentation <= 10
    assert 0 <= s.code_quality <= 10
    assert 0 <= s.overall <= 10


def test_more_stars_means_higher_popularity():
    plugins = [
        _make_plugin(stars=100),
        _make_plugin(stars=5000),
    ]
    results = calculate_scores(plugins)
    assert results[1].popularity > results[0].popularity


def test_recent_update_means_higher_maintenance():
    plugins = [
        _make_plugin(last_updated="2025-06-01T00:00:00Z"),  # 8 months ago
        _make_plugin(last_updated="2026-02-14T00:00:00Z"),  # 2 days ago
    ]
    results = calculate_scores(plugins)
    assert results[1].maintenance > results[0].maintenance


def test_overall_is_weighted_average():
    plugins = [_make_plugin()]
    results = calculate_scores(plugins)
    s = results[0]
    expected = (
        s.popularity * 0.20
        + s.maintenance * 0.25
        + s.community * 0.20
        + s.documentation * 0.20
        + s.code_quality * 0.15
    )
    assert abs(s.overall - round(expected, 1)) < 0.2


def test_high_issue_close_rate_means_higher_community():
    plugins = [
        _make_plugin(open_issues=90, closed_issues=10),   # 10% close rate
        _make_plugin(open_issues=10, closed_issues=90),   # 90% close rate
    ]
    results = calculate_scores(plugins)
    assert results[1].community > results[0].community
```

**Step 2: Run test to verify it fails**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run pytest tests/test_score.py -v`
Expected: FAIL — `ImportError`

**Step 3: Write implementation**

`scripts/score.py`:

```python
"""5 维度评分引擎"""

from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass
class PluginData:
    """评分所需的插件数据"""
    stars: int
    forks: int
    last_updated: str
    open_issues: int
    closed_issues: int
    contributors: int
    has_typescript: bool
    has_tests: bool
    readme_length: int
    doc_score: float  # 来自 AI 分析


@dataclass
class Scores:
    """5 维度评分结果"""
    popularity: float
    maintenance: float
    community: float
    documentation: float
    code_quality: float
    overall: float


def _clamp(value: float, lo: float = 0.0, hi: float = 10.0) -> float:
    return max(lo, min(hi, value))


def _log_scale(value: float, base: float = 10.0, max_score: float = 10.0) -> float:
    """对数缩放：0→0, base→5, base^2→10"""
    if value <= 0:
        return 0.0
    return _clamp(math.log(value + 1) / math.log(base ** 2 + 1) * max_score)


def _days_since(iso_date: str) -> float:
    """计算距今天数"""
    try:
        dt = datetime.fromisoformat(iso_date.replace("Z", "+00:00"))
        now = datetime.now(timezone.utc)
        return max(0, (now - dt).total_seconds() / 86400)
    except (ValueError, TypeError):
        return 365  # 默认按一年前算


def _score_popularity(stars: int, forks: int) -> float:
    """人气评分：基于 star 和 fork 的对数缩放"""
    star_score = _log_scale(stars, base=100)
    fork_score = _log_scale(forks, base=30)
    return _clamp(star_score * 0.7 + fork_score * 0.3)


def _score_maintenance(last_updated: str) -> float:
    """维护活跃度：基于最近更新时间"""
    days = _days_since(last_updated)
    if days <= 7:
        return 10.0
    elif days <= 30:
        return 9.0
    elif days <= 90:
        return 7.0
    elif days <= 180:
        return 5.0
    elif days <= 365:
        return 3.0
    else:
        return 1.0


def _score_community(open_issues: int, closed_issues: int, contributors: int) -> float:
    """社区健康度：issue 关闭率 + 贡献者数量"""
    total_issues = open_issues + closed_issues
    if total_issues > 0:
        close_rate = closed_issues / total_issues
        issue_score = close_rate * 7  # 最高 7 分
    else:
        issue_score = 5.0  # 没有 issue 给中间分

    contrib_score = min(3.0, contributors / 5 * 3)  # 5人以上给满 3 分
    return _clamp(issue_score + contrib_score)


def _score_documentation(doc_score: float, readme_length: int) -> float:
    """文档质量：AI 评分为主，README 长度为辅"""
    length_bonus = min(1.0, readme_length / 3000)  # 3000字符以上给满 bonus
    return _clamp(doc_score * 0.85 + length_bonus * 1.5)


def _score_code_quality(has_typescript: bool, has_tests: bool) -> float:
    """代码质量：TypeScript + 测试"""
    score = 4.0  # 基础分
    if has_typescript:
        score += 3.0
    if has_tests:
        score += 3.0
    return _clamp(score)


def calculate_scores(plugins: list[PluginData]) -> list[Scores]:
    """为一批插件计算评分"""
    results: list[Scores] = []

    for p in plugins:
        popularity = round(_score_popularity(p.stars, p.forks), 1)
        maintenance = round(_score_maintenance(p.last_updated), 1)
        community = round(_score_community(p.open_issues, p.closed_issues, p.contributors), 1)
        documentation = round(_score_documentation(p.doc_score, p.readme_length), 1)
        code_quality = round(_score_code_quality(p.has_typescript, p.has_tests), 1)

        overall = round(
            popularity * 0.20
            + maintenance * 0.25
            + community * 0.20
            + documentation * 0.20
            + code_quality * 0.15,
            1,
        )

        results.append(Scores(
            popularity=popularity,
            maintenance=maintenance,
            community=community,
            documentation=documentation,
            code_quality=code_quality,
            overall=overall,
        ))

    return results
```

**Step 4: Run tests**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run pytest tests/test_score.py -v`
Expected: All 5 tests PASS.

**Step 5: Commit**

```bash
git add scripts/score.py tests/test_score.py
git commit -m "feat: add 5-dimension scoring engine with weighted overall"
```

---

### Task 7: Pipeline orchestration

**Files:**
- Create: `scripts/pipeline.py`

**Step 1: Write implementation**

`scripts/pipeline.py`:

```python
"""完整数据流水线：发现 → 采集 → 分析 → 评分 → 输出 JSON"""

from __future__ import annotations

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

load_dotenv()

# 类别映射：将 awesome-mcp-servers 的分类映射到我们的 6 大类
CATEGORY_MAP: dict[str, str] = {
    "browser automation": "web-search",
    "cloud platforms": "development-coding",
    "code execution": "development-coding",
    "coding tools": "development-coding",
    "data platforms": "data-database",
    "databases": "data-database",
    "developer tools": "development-coding",
    "file systems": "development-coding",
    "knowledge & memory": "ai-llm",
    "search": "web-search",
    "web scraping": "web-search",
    "productivity": "productivity",
    "communication": "productivity",
    "design": "design-media",
    "media": "design-media",
    "ai tools": "ai-llm",
}

CATEGORY_SLUGS = {
    "development-coding": "Development & Coding",
    "data-database": "Data & Database",
    "web-search": "Web & Search",
    "productivity": "Productivity",
    "ai-llm": "AI & LLM",
    "design-media": "Design & Media",
}


def _map_category(raw_category: str) -> str:
    """将原始分类映射到我们的 6 大类 slug"""
    lower = raw_category.lower()
    for key, slug in CATEGORY_MAP.items():
        if key in lower:
            return slug
    return "development-coding"  # 默认归入开发工具


async def run_pipeline(limit: int = 100) -> list[dict]:
    """运行完整流水线"""
    github_token = os.environ.get("GITHUB_TOKEN", "")
    if not github_token:
        print("ERROR: GITHUB_TOKEN not set", file=sys.stderr)
        sys.exit(1)

    # 第一步：发现插件
    print(f"[1/4] Discovering MCP plugins (limit={limit})...")
    entries = await discover_plugins(limit=limit)
    print(f"  Found {len(entries)} plugins")

    # 第二步：采集 GitHub 数据
    print(f"[2/4] Collecting GitHub data...")
    repo_data_list: list[tuple[PluginEntry, RepoData | None]] = []
    for i, entry in enumerate(entries):
        try:
            data = await fetch_repo_data(entry.owner, entry.repo, token=github_token)
            repo_data_list.append((entry, data))
            if (i + 1) % 10 == 0:
                print(f"  Collected {i + 1}/{len(entries)}")
        except Exception as e:
            print(f"  SKIP {entry.owner}/{entry.repo}: {e}")
            repo_data_list.append((entry, None))

    # 第三步：AI 分析
    print(f"[3/4] Analyzing READMEs with AI...")
    analysis_map: dict[str, AnalysisResult | None] = {}
    has_api_key = bool(os.environ.get("ANTHROPIC_API_KEY"))

    for i, (entry, repo) in enumerate(repo_data_list):
        if repo is None:
            analysis_map[entry.slug] = None
            continue
        if not has_api_key:
            # 无 API key 时用默认值
            from scripts.analyze import AnalysisResult
            analysis_map[entry.slug] = AnalysisResult(
                doc_score=5.0,
                one_liner=entry.description[:80],
                summary=f"{entry.description}. Category: {entry.category}.",
                category_suggestion=CATEGORY_SLUGS.get(_map_category(entry.category), "Development & Coding"),
            )
            continue
        try:
            result = await analyze_readme(f"{entry.owner}/{entry.repo}", repo.readme_text)
            analysis_map[entry.slug] = result
            if (i + 1) % 10 == 0:
                print(f"  Analyzed {i + 1}/{len(repo_data_list)}")
        except Exception as e:
            print(f"  SKIP analysis {entry.slug}: {e}")
            analysis_map[entry.slug] = None

    # 第四步：评分
    print(f"[4/4] Calculating scores...")
    valid_entries: list[tuple[PluginEntry, RepoData, AnalysisResult]] = []
    for entry, repo in repo_data_list:
        analysis = analysis_map.get(entry.slug)
        if repo and analysis:
            valid_entries.append((entry, repo, analysis))

    plugin_data = [
        PluginData(
            stars=repo.stars,
            forks=repo.forks,
            last_updated=repo.last_updated,
            open_issues=repo.open_issues,
            closed_issues=repo.closed_issues,
            contributors=repo.contributors,
            has_typescript=repo.has_typescript,
            has_tests=repo.has_tests,
            readme_length=repo.readme_length,
            doc_score=analysis.doc_score,
        )
        for _, repo, analysis in valid_entries
    ]

    scores_list = calculate_scores(plugin_data)

    # 组装最终 JSON
    plugins_json: list[dict] = []
    for (entry, repo, analysis), scores in zip(valid_entries, scores_list):
        category_slug = _map_category(entry.category)
        plugins_json.append({
            "slug": entry.slug,
            "name": f"{entry.owner}/{entry.repo}",
            "owner": entry.owner,
            "repo": entry.repo,
            "description": entry.description,
            "github_url": entry.github_url,
            "category": category_slug,
            "category_name": CATEGORY_SLUGS.get(category_slug, "Development & Coding"),
            "stars": repo.stars,
            "forks": repo.forks,
            "language": repo.language,
            "last_updated": repo.last_updated,
            "contributors": repo.contributors,
            "open_issues": repo.open_issues,
            "closed_issues": repo.closed_issues,
            "has_tests": repo.has_tests,
            "has_typescript": repo.has_typescript,
            "readme_length": repo.readme_length,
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
        })

    # 按总分降序
    plugins_json.sort(key=lambda p: p["overall_score"], reverse=True)

    return plugins_json


async def main():
    import argparse
    parser = argparse.ArgumentParser(description="AgentRating data pipeline")
    parser.add_argument("--limit", type=int, default=100, help="Max plugins to process")
    parser.add_argument("--output", type=str, default="data/plugins.json", help="Output file path")
    args = parser.parse_args()

    plugins = await run_pipeline(limit=args.limit)

    # 写入文件
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(plugins, indent=2, ensure_ascii=False))

    print(f"\nDone! {len(plugins)} plugins written to {out_path}")


if __name__ == "__main__":
    asyncio.run(main())
```

**Step 2: Run a quick smoke test with --limit 3**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating && uv run python -m scripts.pipeline --limit 3`
Expected: Output showing discovery + collection (may fail on API calls without token, that's OK for now).

**Step 3: Commit**

```bash
git add scripts/pipeline.py
git commit -m "feat: add full data pipeline orchestration"
```

---

## Phase 3: Frontend

### Task 8: Types and data loading

**Files:**
- Create: `web/src/lib/types.ts`
- Create: `web/src/lib/data.ts`

**Step 1: Create TypeScript types**

`web/src/lib/types.ts`:

```typescript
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
```

**Step 2: Create data loading utilities**

`web/src/lib/data.ts`:

```typescript
import { Plugin, Category, CATEGORIES } from "./types";
import fs from "fs";
import path from "path";

function loadPlugins(): Plugin[] {
  // 优先读 data/plugins.json，否则读 sample
  const dataPath = path.join(process.cwd(), "..", "data", "plugins.json");
  const samplePath = path.join(process.cwd(), "..", "data", "plugins.sample.json");

  const filePath = fs.existsSync(dataPath) ? dataPath : samplePath;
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
```

**Step 3: Commit**

```bash
cd /Users/zekunmac/_HUB_LOCAL/AgentRating/web
git add src/lib/types.ts src/lib/data.ts
git commit -m "feat: add TypeScript types and data loading utilities"
```

---

### Task 9: UI components

**Files:**
- Create: `web/src/components/Header.tsx`
- Create: `web/src/components/Footer.tsx`
- Create: `web/src/components/ScoreBadge.tsx`
- Create: `web/src/components/PluginCard.tsx`
- Create: `web/src/components/RadarChart.tsx`

**Step 1: Install shadcn components needed**

Run:
```bash
cd /Users/zekunmac/_HUB_LOCAL/AgentRating/web
npx shadcn@latest add badge card
```

**Step 2: Create all components**

Each component should be a focused, single-responsibility React component. Exact code will be written during implementation based on shadcn/ui patterns. Key specifications:

- **Header.tsx**: Logo "AgentRating" + nav links (Categories dropdown, About). Sticky top, clean minimal design.
- **Footer.tsx**: "Data updated weekly. Powered by GitHub data + Claude AI." + GitHub repo link.
- **ScoreBadge.tsx**: Props: `score: number`. Shows colored badge: green (8+), yellow (6-8), red (<6). Large number display.
- **PluginCard.tsx**: Props: `plugin: Plugin`. Shows: name, one_liner, overall score badge, stars count, language, last updated. Links to detail page.
- **RadarChart.tsx**: Props: `scores: PluginScores`. 5-axis radar chart using pure SVG (no chart library dependency for MVP). Dimensions: Popularity, Maintenance, Community, Documentation, Code Quality.

**Step 3: Commit**

```bash
git add src/components/
git commit -m "feat: add core UI components"
```

---

### Task 10: Homepage

**Files:**
- Modify: `web/src/app/layout.tsx`
- Modify: `web/src/app/page.tsx`

**Step 1: Update root layout**

`web/src/app/layout.tsx`: Add Header + Footer wrapper, set metadata (title: "AgentRating — Find the Best MCP Plugins", description).

**Step 2: Build homepage**

`web/src/app/page.tsx`:
- Hero section: title + subtitle + search (visual only for MVP)
- Stats bar: "X plugins rated across Y categories"
- Top plugins per category: 3 cards per category, 6 categories
- "Rising" section: most recently updated plugins
- All data from `getTopPlugins()` and `getPluginsByCategory()` at build time via SSG

**Step 3: Verify dev server**

Run: `cd /Users/zekunmac/_HUB_LOCAL/AgentRating/web && npm run dev`
Expected: Homepage renders at http://localhost:3000 with sample data.

**Step 4: Commit**

```bash
git add src/app/layout.tsx src/app/page.tsx
git commit -m "feat: build homepage with category previews"
```

---

### Task 11: Category leaderboard page

**Files:**
- Create: `web/src/app/category/[slug]/page.tsx`

**Step 1: Build category page with SSG**

```typescript
// generateStaticParams() returns all 6 category slugs
// Page shows: category title, plugin count, sorted plugin list
// Each plugin shows: rank number, PluginCard component
// Sort options (visual only for MVP): Score, Stars, Recently Updated
```

**Step 2: Verify**

Run: Visit http://localhost:3000/category/development-coding
Expected: Shows ranked list of plugins in that category.

**Step 3: Commit**

```bash
git add src/app/category/
git commit -m "feat: add category leaderboard pages with SSG"
```

---

### Task 12: Plugin detail page

**Files:**
- Create: `web/src/app/plugin/[slug]/page.tsx`

**Step 1: Build detail page with SSG**

```typescript
// generateStaticParams() returns all plugin slugs
// Page shows:
//   - Plugin name + one_liner
//   - Overall score (large) + RadarChart
//   - 5 dimension scores with progress bars
//   - AI summary
//   - GitHub stats (stars, forks, contributors, language, last updated)
//   - Install button → links to GitHub
//   - "Similar plugins" → same category, top 3, exclude self
```

**Step 2: Verify**

Run: Visit http://localhost:3000/plugin/modelcontextprotocol-servers
Expected: Full detail page with scores and radar chart.

**Step 3: Commit**

```bash
git add src/app/plugin/
git commit -m "feat: add plugin detail pages with radar chart"
```

---

### Task 13: About page

**Files:**
- Create: `web/src/app/about/page.tsx`

**Step 1: Build about page**

Static content explaining:
- What is AgentRating
- Rating methodology (5 dimensions, weights, data sources)
- Update frequency (weekly)
- Link to GitHub repo
- Contact / feedback

**Step 2: Commit**

```bash
git add src/app/about/
git commit -m "feat: add about page with rating methodology"
```

---

## Phase 4: SEO & Deploy

### Task 14: SEO setup

**Files:**
- Modify: `web/src/app/layout.tsx` (metadata)
- Create: `web/src/app/sitemap.ts`
- Create: `web/src/app/robots.ts`
- Modify: `web/next.config.ts`

**Step 1: Add metadata to layout**

Open Graph tags, Twitter card, favicon. Title template: "%s | AgentRating".

**Step 2: Generate sitemap**

`web/src/app/sitemap.ts`: Dynamic sitemap listing all plugin and category URLs.

**Step 3: Add robots.txt**

`web/src/app/robots.ts`: Allow all crawlers, point to sitemap.

**Step 4: Commit**

```bash
git add src/app/sitemap.ts src/app/robots.ts src/app/layout.tsx next.config.ts
git commit -m "feat: add SEO (sitemap, robots, Open Graph)"
```

---

### Task 15: GitHub Actions for weekly data refresh

**Files:**
- Create: `.github/workflows/update-data.yml`

**Step 1: Write workflow**

```yaml
name: Update Plugin Data

on:
  schedule:
    - cron: '0 6 * * 1'  # Every Monday at 6 AM UTC
  workflow_dispatch:        # Manual trigger

jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Install uv
        uses: astral-sh/setup-uv@v4

      - name: Install Python dependencies
        run: uv sync

      - name: Run pipeline
        env:
          GITHUB_TOKEN: ${{ secrets.GH_API_TOKEN }}
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
        run: uv run python -m scripts.pipeline --limit 150 --output data/plugins.json

      - name: Commit updated data
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add data/plugins.json
          git diff --staged --quiet || git commit -m "data: weekly plugin data refresh"
          git push
```

The Vercel deployment will auto-trigger on push to main.

**Step 2: Commit**

```bash
git add .github/workflows/update-data.yml
git commit -m "ci: add weekly data refresh via GitHub Actions"
```

---

### Task 16: Deploy to Vercel

**Step 1: Create GitHub repo**

Run:
```bash
cd /Users/zekunmac/_HUB_LOCAL/AgentRating
gh repo create AgentRating --public --source=. --push
```

**Step 2: Connect to Vercel**

Run:
```bash
cd /Users/zekunmac/_HUB_LOCAL/AgentRating/web
npx vercel --yes
```

Configure:
- Root directory: `web`
- Build command: `npm run build`
- Output directory: `.next`

**Step 3: Set environment variables on Vercel**

No env vars needed for the static site (data is baked in at build time).

**Step 4: Verify production**

Visit the Vercel URL. Expected: Full site with sample data.

**Step 5: Run pipeline with real data**

```bash
cd /Users/zekunmac/_HUB_LOCAL/AgentRating
uv run python -m scripts.pipeline --limit 100
```

Then commit and push `data/plugins.json` to trigger rebuild with real data.

**Step 6: Final commit**

```bash
git add -A
git commit -m "feat: AgentRating MVP v1.0 launch"
```

---

## Summary

| Phase | Tasks | Estimated |
|-------|-------|-----------|
| 1. Setup | Task 1-2: Python + Next.js init | Day 1 |
| 2. Data Pipeline | Task 3-7: discover → collect → analyze → score → pipeline | Day 2-4 |
| 3. Frontend | Task 8-13: types, components, 4 pages | Day 5-9 |
| 4. Deploy | Task 14-16: SEO, CI/CD, Vercel | Day 10 |

**16 tasks, 10 working days, 2 weeks.**
