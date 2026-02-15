"""发现 MCP 插件：从 awesome-mcp-servers 和 GitHub 搜索获取插件列表"""

from __future__ import annotations

import re
from dataclasses import dataclass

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
