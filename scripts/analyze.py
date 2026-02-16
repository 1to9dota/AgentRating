"""AI README 分析：通过 OpenAI API 评估插件文档质量并生成摘要"""

from __future__ import annotations

import json
import os
from dataclasses import dataclass

from openai import AsyncOpenAI


@dataclass
class AnalysisResult:
    """AI 对一个 MCP 插件 README 的分析结果"""
    doc_score: float          # 文档质量评分 0-10
    one_liner: str            # 一句话描述（最多 80 字符）
    summary: str              # 评测摘要（2-3 句话）
    category_suggestion: str  # 建议分类
    install_guide: str        # 安装配置指南（Markdown 格式）
    usage_guide: str          # 使用方法指南（Markdown 格式）


# 文档评分的系统提示词，包含详细评分标准和分类列表
_SYSTEM_PROMPT = """You are an expert technical reviewer evaluating MCP (Model Context Protocol) server README documentation.

Given a plugin name and its README content, evaluate the documentation quality and return a JSON object with these fields:

1. "doc_score" (float, 0-10): Documentation quality score using this rubric:
   - 9-10: Excellent docs with examples, API reference, troubleshooting
   - 7-8: Good docs with install + usage + some examples
   - 5-6: Basic docs, missing examples or unclear setup
   - 3-4: Minimal README, hard to understand how to use
   - 0-2: Almost no docs or completely unclear

2. "one_liner" (string, max 80 chars): A concise one-line description of what the plugin does.

3. "summary" (string, 2-3 sentences): A brief evaluation summarizing documentation quality and plugin purpose.

4. "category_suggestion" (string, exactly one of the following):
   - "Development & Coding"
   - "Data & Database"
   - "Web & Search"
   - "Productivity"
   - "AI & LLM"
   - "Design & Media"

5. "install_guide" (string, Markdown format): Extract or generate a clear installation guide from the README. Include:
   - Package manager command (npm/npx/pip/uvx etc.)
   - Claude Desktop configuration JSON snippet if available (the mcpServers config block)
   - Any required environment variables or API keys
   If the README lacks install info, provide a best-guess based on the repo name and language.
   Keep it concise and actionable. Use Markdown formatting with code blocks.

6. "usage_guide" (string, Markdown format): Extract or generate a practical usage guide. Include:
   - 2-3 key features or tools the plugin provides
   - Example prompts or commands a user could try with Claude
   - Any important configuration options
   If README lacks usage info, describe the main capabilities based on the plugin description.
   Keep it concise and practical. Use Markdown formatting.

Return ONLY valid JSON. No markdown code fences, no extra text."""

# README 最大截断长度，避免 token 超限
_MAX_README_LENGTH = 8000


def _get_client() -> AsyncOpenAI:
    """创建 AsyncOpenAI 客户端（可在测试中 mock）"""
    return AsyncOpenAI(
        api_key=os.environ["OPENAI_API_KEY"],
        timeout=60.0,
        max_retries=3,
    )


async def analyze_readme(plugin_name: str, readme_text: str) -> AnalysisResult:
    """
    调用 OpenAI API 分析 README 文档质量。

    参数:
        plugin_name: 插件名称
        readme_text: README 原文（会自动截断到 8000 字符）

    返回:
        AnalysisResult 包含评分、描述、摘要和分类建议
    """
    client = _get_client()

    # 截断过长的 README 以控制 token 用量
    truncated = readme_text[:_MAX_README_LENGTH]

    # 构造用户消息
    user_message = f"Plugin name: {plugin_name}\n\nREADME content:\n{truncated}"

    # 调用 OpenAI API
    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        max_tokens=1500,
        messages=[
            {"role": "system", "content": _SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
    )

    # 解析 JSON 响应
    raw_text = response.choices[0].message.content
    data = json.loads(raw_text)

    return AnalysisResult(
        doc_score=float(data["doc_score"]),
        one_liner=data["one_liner"],
        summary=data["summary"],
        category_suggestion=data["category_suggestion"],
        install_guide=data.get("install_guide", ""),
        usage_guide=data.get("usage_guide", ""),
    )
