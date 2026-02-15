"""GitHub 仓库数据采集模块的测试"""

from __future__ import annotations

import base64
import json

import httpx
import pytest
import respx

from scripts.collect import RepoData, fetch_repo_data

# 测试用的 GitHub API 基础 URL
_API = "https://api.github.com"
_OWNER = "test-owner"
_REPO = "test-repo"
_TOKEN = "ghp_fake_token_for_testing"


def _repo_json(
    *,
    stars: int = 120,
    forks: int = 30,
    language: str = "Python",
    open_issues: int = 5,
    pushed_at: str = "2026-02-10T08:00:00Z",
) -> dict:
    """构造 /repos/{owner}/{repo} 的 mock 响应"""
    return {
        "stargazers_count": stars,
        "forks_count": forks,
        "language": language,
        "open_issues_count": open_issues,
        "pushed_at": pushed_at,
    }


def _contributors_json(count: int = 8) -> list[dict]:
    """构造 /repos/{owner}/{repo}/contributors 的 mock 响应"""
    return [{"login": f"user{i}"} for i in range(count)]


def _closed_issues_json(count: int = 1) -> list[dict]:
    """构造 /repos/{owner}/{repo}/issues?state=closed 的 mock 响应（简化版）"""
    return [{"id": i, "state": "closed"} for i in range(count)]


def _readme_json(text: str = "# My Project\n\nA cool MCP server.") -> dict:
    """构造 /repos/{owner}/{repo}/readme 的 mock 响应"""
    encoded = base64.b64encode(text.encode()).decode()
    return {"content": encoded, "encoding": "base64"}


def _contents_json(names: list[str] | None = None) -> list[dict]:
    """构造 /repos/{owner}/{repo}/contents 的 mock 响应（根目录文件列表）"""
    if names is None:
        names = ["README.md", "src", "package.json"]
    items = []
    for name in names:
        # 简单判断类型：含 . 的是文件，否则是目录
        item_type = "file" if "." in name else "dir"
        items.append({"name": name, "type": item_type})
    return items


def _mock_all_endpoints(
    router: respx.MockRouter,
    *,
    repo_kwargs: dict | None = None,
    contributors_count: int = 8,
    closed_issues_count: int = 1,
    readme_text: str = "# My Project\n\nA cool MCP server.",
    contents_names: list[str] | None = None,
) -> None:
    """注册所有 5 个 GitHub API 端点的 mock"""
    repo_kwargs = repo_kwargs or {}
    router.get(f"{_API}/repos/{_OWNER}/{_REPO}").mock(
        return_value=httpx.Response(200, json=_repo_json(**repo_kwargs))
    )
    router.get(f"{_API}/repos/{_OWNER}/{_REPO}/contributors").mock(
        return_value=httpx.Response(200, json=_contributors_json(contributors_count))
    )
    router.get(f"{_API}/repos/{_OWNER}/{_REPO}/issues").mock(
        return_value=httpx.Response(200, json=_closed_issues_json(closed_issues_count))
    )
    router.get(f"{_API}/repos/{_OWNER}/{_REPO}/readme").mock(
        return_value=httpx.Response(200, json=_readme_json(readme_text))
    )
    router.get(f"{_API}/repos/{_OWNER}/{_REPO}/contents").mock(
        return_value=httpx.Response(200, json=_contents_json(contents_names))
    )


# ──────────────────────────────────────────────
# 测试 1：基本字段正确提取
# ──────────────────────────────────────────────
@respx.mock
@pytest.mark.asyncio
async def test_fetch_repo_data_returns_repo_data():
    """验证 fetch_repo_data 能正确提取仓库基本信息"""
    _mock_all_endpoints(
        respx.mock,
        repo_kwargs={"stars": 200, "forks": 45, "language": "Python", "open_issues": 12},
        contributors_count=15,
        closed_issues_count=1,
        readme_text="# Hello\n\nThis is a test README.",
    )

    data = await fetch_repo_data(_OWNER, _REPO, token=_TOKEN)

    # 类型检查
    assert isinstance(data, RepoData)

    # 基本字段
    assert data.owner == _OWNER
    assert data.repo == _REPO
    assert data.stars == 200
    assert data.forks == 45
    assert data.language == "Python"
    assert data.open_issues == 12
    assert data.last_updated == "2026-02-10T08:00:00Z"
    assert data.contributors == 15
    assert data.closed_issues == 1

    # README 相关
    assert "Hello" in data.readme_text
    assert data.readme_length == len("# Hello\n\nThis is a test README.")

    # 默认内容中没有 TypeScript 和测试目录
    assert data.has_typescript is False
    assert data.has_tests is False


# ──────────────────────────────────────────────
# 测试 2：TypeScript 和测试目录检测
# ──────────────────────────────────────────────
@respx.mock
@pytest.mark.asyncio
async def test_fetch_repo_data_detects_typescript_and_tests():
    """验证 fetch_repo_data 能正确检测 TypeScript 项目和测试目录"""
    _mock_all_endpoints(
        respx.mock,
        repo_kwargs={"language": "JavaScript"},
        contents_names=["README.md", "tsconfig.json", "src", "__tests__", "package.json"],
    )

    data = await fetch_repo_data(_OWNER, _REPO, token=_TOKEN)

    # tsconfig.json 存在 → has_typescript = True
    assert data.has_typescript is True
    # __tests__ 目录存在 → has_tests = True
    assert data.has_tests is True
