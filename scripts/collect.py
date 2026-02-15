"""GitHub 仓库数据采集：通过 REST API 获取仓库元信息、README、贡献者等"""

from __future__ import annotations

import asyncio
import base64
from dataclasses import dataclass

import httpx

# GitHub API 基础地址
_API = "https://api.github.com"

# 用于判断项目包含测试的目录 / 文件名
_TEST_INDICATORS = frozenset({
    "tests", "test", "__tests__", "spec", "__test__",
    "pytest.ini", "jest.config.js", "vitest.config.ts",
})


@dataclass
class RepoData:
    """一个 GitHub 仓库的采集数据"""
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


def _make_headers(token: str) -> dict[str, str]:
    """构造 GitHub API 请求头"""
    return {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }


async def fetch_repo_data(owner: str, repo: str, *, token: str) -> RepoData:
    """
    并发请求 GitHub API，采集仓库元数据。

    请求的 5 个端点：
    1. /repos/{owner}/{repo}            — stars, forks, language, open_issues, pushed_at
    2. /repos/{owner}/{repo}/contributors — 贡献者数量
    3. /repos/{owner}/{repo}/issues      — 已关闭 issue 数量（简化版）
    4. /repos/{owner}/{repo}/readme      — README 内容（base64）
    5. /repos/{owner}/{repo}/contents    — 根目录文件列表，用于检测 TS 和测试
    """
    headers = _make_headers(token)
    base = f"{_API}/repos/{owner}/{repo}"

    async with httpx.AsyncClient(headers=headers, timeout=30) as client:
        # 并发请求所有端点
        repo_resp, contrib_resp, issues_resp, readme_resp, contents_resp = (
            await asyncio.gather(
                client.get(base),
                client.get(f"{base}/contributors", params={"per_page": 100, "anon": "true"}),
                client.get(f"{base}/issues", params={"state": "closed", "per_page": 1}),
                client.get(f"{base}/readme"),
                client.get(f"{base}/contents"),
            )
        )

    # --- 解析仓库基本信息 ---
    repo_json = repo_resp.json()
    stars = repo_json["stargazers_count"]
    forks = repo_json["forks_count"]
    language = repo_json.get("language")
    open_issues = repo_json["open_issues_count"]
    last_updated = repo_json["pushed_at"]

    # --- 贡献者数量（列表长度） ---
    contributors = len(contrib_resp.json()) if contrib_resp.status_code == 200 else 0

    # --- 已关闭 issue 数量（简化版：列表长度） ---
    closed_issues = len(issues_resp.json()) if issues_resp.status_code == 200 else 0

    # --- README 内容 ---
    readme_text = ""
    if readme_resp.status_code == 200:
        readme_json = readme_resp.json()
        raw = readme_json.get("content", "")
        encoding = readme_json.get("encoding", "base64")
        if encoding == "base64" and raw:
            readme_text = base64.b64decode(raw).decode("utf-8", errors="replace")

    # --- 根目录内容：检测 TypeScript 和测试 ---
    has_typescript = False
    has_tests = False

    if contents_resp.status_code == 200:
        contents = contents_resp.json()
        names = {item["name"] for item in contents}

        # TypeScript 检测：tsconfig.json 在根目录 或 主语言是 TypeScript
        has_typescript = "tsconfig.json" in names or language == "TypeScript"

        # 测试检测：根目录中包含测试指示文件/目录
        has_tests = bool(names & _TEST_INDICATORS)
    else:
        # 退一步只看语言
        has_typescript = language == "TypeScript"

    return RepoData(
        owner=owner,
        repo=repo,
        stars=stars,
        forks=forks,
        language=language,
        last_updated=last_updated,
        open_issues=open_issues,
        contributors=contributors,
        closed_issues=closed_issues,
        has_typescript=has_typescript,
        has_tests=has_tests,
        readme_text=readme_text,
        readme_length=len(readme_text),
    )
