"""AI README 分析模块的测试"""

from __future__ import annotations

import pytest
from unittest.mock import AsyncMock, patch, MagicMock

from scripts.analyze import AnalysisResult, analyze_readme


# ──────────────────────────────────────────────
# 测试 1：AnalysisResult 数据类字段构造与访问
# ──────────────────────────────────────────────
def test_analysis_result_fields():
    """验证 AnalysisResult dataclass 能正确构造并访问所有字段"""
    result = AnalysisResult(
        doc_score=7.5,
        one_liner="A great MCP server for testing",
        summary="This server provides excellent testing capabilities. It is well documented.",
        category_suggestion="Development & Coding",
        install_guide="```bash\nnpx test-server\n```",
        usage_guide="Ask Claude to run tests.",
    )

    assert result.doc_score == 7.5
    assert result.one_liner == "A great MCP server for testing"
    assert "excellent testing" in result.summary
    assert result.category_suggestion == "Development & Coding"
    assert "npx" in result.install_guide
    assert result.usage_guide != ""


# ──────────────────────────────────────────────
# 测试 2：analyze_readme 通过 mock 客户端返回正确结果
# ──────────────────────────────────────────────
@pytest.mark.asyncio
async def test_analyze_readme_returns_analysis():
    """验证 analyze_readme 能正确调用 OpenAI API 并解析返回的 JSON"""
    # 构造 mock 响应（OpenAI chat completions 格式）
    mock_message = MagicMock()
    mock_message.content = '''{
        "doc_score": 8.0,
        "one_liner": "Secure filesystem access for Claude",
        "summary": "A well-documented filesystem server. It provides safe file operations with clear examples.",
        "category_suggestion": "Development & Coding",
        "install_guide": "```bash\\nnpx @modelcontextprotocol/server-filesystem /path/to/dir\\n```",
        "usage_guide": "Ask Claude to read, write, or search files in the allowed directory."
    }'''

    mock_choice = MagicMock()
    mock_choice.message = mock_message

    mock_response = MagicMock()
    mock_response.choices = [mock_choice]

    # 构造 mock 客户端
    mock_client = AsyncMock()
    mock_client.chat.completions.create = AsyncMock(return_value=mock_response)

    # 替换 _get_client 以注入 mock
    with patch("scripts.analyze._get_client", return_value=mock_client):
        result = await analyze_readme("test-server", "# Test README\n\nSome content")

        # 验证返回类型
        assert isinstance(result, AnalysisResult)

        # 验证各字段值
        assert result.doc_score == 8.0
        assert result.one_liner == "Secure filesystem access for Claude"
        assert "well-documented" in result.summary
        assert result.category_suggestion == "Development & Coding"
        assert "npx" in result.install_guide
        assert result.usage_guide != ""

    # 验证 OpenAI API 被调用了一次
    mock_client.chat.completions.create.assert_called_once()

    # 验证调用参数中包含正确的模型名
    call_kwargs = mock_client.chat.completions.create.call_args
    assert call_kwargs.kwargs["model"] == "gpt-4o-mini"
    assert call_kwargs.kwargs["max_tokens"] == 1500
