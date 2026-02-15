"""评分引擎：将采集数据转换为五维度评分，纯计算模块，无 I/O"""

from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass
class PluginData:
    """评分引擎的输入：一个插件的采集数据"""
    stars: int
    forks: int
    last_updated: str           # ISO 8601 日期时间字符串
    open_issues: int
    closed_issues: int
    contributors: int
    has_typescript: bool
    has_tests: bool
    readme_length: int
    doc_score: float            # AI 分析的文档评分 (0-10)


@dataclass
class Scores:
    """评分引擎的输出：五个维度 + 加权总分"""
    popularity: float
    maintenance: float
    community: float
    documentation: float
    code_quality: float
    overall: float


def _clamp(value: float, lo: float = 0.0, hi: float = 10.0) -> float:
    """将数值限制在 [lo, hi] 范围内"""
    return max(lo, min(hi, value))


def _log_score(value: int, base: int) -> float:
    """
    对数尺度评分：log(value + 1) / log(base^2 + 1) * 10

    base 越大，同样的 value 得分越低（需要更多才能拿高分）
    """
    return math.log(value + 1) / math.log(base ** 2 + 1) * 10


def _calc_popularity(plugin: PluginData) -> float:
    """
    流行度评分 (权重 20%)

    公式：stars 对数得分 × 70% + forks 对数得分 × 30%
    - stars 的 base=100（满分大约需要 10000 stars）
    - forks 的 base=30（满分大约需要 900 forks）
    """
    star_score = _log_score(plugin.stars, base=100)
    fork_score = _log_score(plugin.forks, base=30)
    return _clamp(star_score * 0.7 + fork_score * 0.3)


def _calc_maintenance(plugin: PluginData) -> float:
    """
    维护活跃度评分 (权重 25%)

    根据距离最后一次更新的天数分级：
    - ≤7 天 → 10.0（非常活跃）
    - ≤30 天 → 9.0
    - ≤90 天 → 7.0
    - ≤180 天 → 5.0
    - ≤365 天 → 3.0
    - >365 天 → 1.0（可能已废弃）
    """
    now = datetime.now(timezone.utc)

    # 解析 ISO 8601 时间字符串
    last = datetime.fromisoformat(plugin.last_updated)
    # 确保时区感知
    if last.tzinfo is None:
        last = last.replace(tzinfo=timezone.utc)

    days = (now - last).days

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


def _calc_community(plugin: PluginData) -> float:
    """
    社区健康度评分 (权重 20%)

    公式：issue 关闭率分 + 贡献者加成
    - issue 关闭率 = closed / (open + closed) × 7
    - 如果没有 issue，默认 5.0
    - 贡献者加成 = min(3, contributors / 5 × 3)
    """
    total_issues = plugin.open_issues + plugin.closed_issues

    if total_issues == 0:
        # 没有 issue，给个中间分
        issue_score = 5.0
    else:
        close_rate = plugin.closed_issues / total_issues
        issue_score = close_rate * 7.0

    # 贡献者加成：每 5 个贡献者加 3 分，上限 3 分
    contributor_bonus = min(3.0, plugin.contributors / 5 * 3)

    return _clamp(issue_score + contributor_bonus)


def _calc_documentation(plugin: PluginData) -> float:
    """
    文档质量评分 (权重 20%)

    公式：AI 文档评分 × 0.85 + README 长度加成
    - AI doc_score 占大头（最高 8.5 分）
    - README 长度加成：min(1.0, length / 3000) × 1.5（最高 1.5 分）
    """
    ai_part = plugin.doc_score * 0.85
    length_bonus = min(1.0, plugin.readme_length / 3000) * 1.5
    return _clamp(ai_part + length_bonus)


def _calc_code_quality(plugin: PluginData) -> float:
    """
    代码质量评分 (权重 15%)

    公式：基础分 4.0 + TypeScript 加成 (+3.0) + 测试加成 (+3.0)
    - 满分需要同时有 TypeScript 和测试
    """
    score = 4.0
    if plugin.has_typescript:
        score += 3.0
    if plugin.has_tests:
        score += 3.0
    return _clamp(score)


def calculate_scores(plugins: list[PluginData]) -> list[Scores]:
    """
    计算插件列表的五维度评分。

    维度权重：
    - popularity:     20%
    - maintenance:    25%
    - community:      20%
    - documentation:  20%
    - code_quality:   15%

    总分 = 加权平均，四舍五入到 1 位小数，所有分数限制在 [0, 10]
    """
    results: list[Scores] = []

    for plugin in plugins:
        pop = _calc_popularity(plugin)
        maint = _calc_maintenance(plugin)
        comm = _calc_community(plugin)
        doc = _calc_documentation(plugin)
        code = _calc_code_quality(plugin)

        # 加权总分
        overall = (
            0.20 * pop
            + 0.25 * maint
            + 0.20 * comm
            + 0.20 * doc
            + 0.15 * code
        )
        overall = _clamp(round(overall, 1))

        results.append(Scores(
            popularity=round(pop, 2),
            maintenance=round(maint, 2),
            community=round(comm, 2),
            documentation=round(doc, 2),
            code_quality=round(code, 2),
            overall=overall,
        ))

    return results
