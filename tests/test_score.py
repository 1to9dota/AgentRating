"""评分引擎的测试：验证五维度评分计算和加权总分逻辑"""

from __future__ import annotations

from datetime import datetime, timezone, timedelta

import pytest

from scripts.score import PluginData, Scores, calculate_scores


def _make_plugin(**overrides) -> PluginData:
    """构造一个带合理默认值的 PluginData，可通过关键字参数覆盖"""
    defaults = {
        "stars": 100,
        "forks": 20,
        "last_updated": datetime.now(timezone.utc).isoformat(),
        "open_issues": 10,
        "closed_issues": 40,
        "contributors": 10,
        "has_typescript": True,
        "has_tests": True,
        "readme_length": 2000,
        "doc_score": 7.0,
    }
    defaults.update(overrides)
    return PluginData(**defaults)


# ──────────────────────────────────────────────
# 测试 1：单个插件，验证所有字段存在且在 [0, 10]
# ──────────────────────────────────────────────
def test_calculate_scores_returns_all_dimensions():
    """单个插件的评分结果应包含所有维度，且每个分数在 0-10 范围内"""
    plugins = [_make_plugin()]
    results = calculate_scores(plugins)

    assert len(results) == 1
    s = results[0]

    # 验证返回类型
    assert isinstance(s, Scores)

    # 验证所有字段存在且在合法范围内
    for field_name in ("popularity", "maintenance", "community",
                       "documentation", "code_quality", "overall"):
        value = getattr(s, field_name)
        assert isinstance(value, float), f"{field_name} 应该是 float"
        assert 0.0 <= value <= 10.0, f"{field_name}={value} 超出 [0, 10] 范围"


# ──────────────────────────────────────────────
# 测试 2：更多 stars 应该带来更高的 popularity
# ──────────────────────────────────────────────
def test_more_stars_means_higher_popularity():
    """5000 stars 的插件 popularity 应该高于 100 stars 的"""
    low = _make_plugin(stars=100, forks=10)
    high = _make_plugin(stars=5000, forks=10)

    results = calculate_scores([low, high])

    assert results[1].popularity > results[0].popularity


# ──────────────────────────────────────────────
# 测试 3：最近更新的项目 maintenance 应该更高
# ──────────────────────────────────────────────
def test_recent_update_means_higher_maintenance():
    """2 天前更新的插件 maintenance 应该高于 8 个月前更新的"""
    now = datetime.now(timezone.utc)

    old_date = (now - timedelta(days=240)).isoformat()  # 约 8 个月前
    recent_date = (now - timedelta(days=2)).isoformat()  # 2 天前

    old_plugin = _make_plugin(last_updated=old_date)
    recent_plugin = _make_plugin(last_updated=recent_date)

    results = calculate_scores([old_plugin, recent_plugin])

    assert results[1].maintenance > results[0].maintenance


# ──────────────────────────────────────────────
# 测试 4：overall 应该等于加权平均
# ──────────────────────────────────────────────
def test_overall_is_weighted_average():
    """验证 overall ≈ 0.20*pop + 0.25*maint + 0.20*comm + 0.20*doc + 0.15*code"""
    plugins = [_make_plugin()]
    results = calculate_scores(plugins)
    s = results[0]

    expected = (
        0.20 * s.popularity
        + 0.25 * s.maintenance
        + 0.20 * s.community
        + 0.20 * s.documentation
        + 0.15 * s.code_quality
    )
    expected = round(expected, 1)

    assert s.overall == expected, (
        f"overall={s.overall} != 加权平均={expected}"
    )


# ──────────────────────────────────────────────
# 测试 5：高关闭率的 issue 应该带来更高的 community
# ──────────────────────────────────────────────
def test_high_issue_close_rate_means_higher_community():
    """90% 关闭率的插件 community 应该高于 10% 关闭率的"""
    # 10% 关闭率：90 个 open, 10 个 closed
    low_close = _make_plugin(open_issues=90, closed_issues=10, contributors=5)
    # 90% 关闭率：10 个 open, 90 个 closed
    high_close = _make_plugin(open_issues=10, closed_issues=90, contributors=5)

    results = calculate_scores([low_close, high_close])

    assert results[1].community > results[0].community
