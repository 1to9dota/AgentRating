# AgentRating MVP Design

## Overview

AgentRating is a data-driven rating platform for MCP (Model Context Protocol) plugins. It automatically collects GitHub data, analyzes plugin quality using AI, and presents ranked leaderboards to help developers choose the best MCP plugins.

**Target audience:** Developers and AI practitioners using Claude Desktop / Claude Code who need to evaluate MCP plugins.

**Language:** English

**Product form:** Static website (Next.js SSG + Vercel)

## Information Architecture

```
AgentRating.com
├── Homepage /
│   ├── Hero: "Find the best MCP plugins, ranked by data"
│   ├── Top 3 preview for each category (6 categories)
│   └── Newly discovered / Rising fast
│
├── Category Leaderboard /category/[slug]
│   ├── "Best MCP Plugins for [Category]"
│   ├── Top 10-20 list with: name, summary, score, key metrics
│   └── Sort by: score, stars, last updated
│
├── Plugin Detail /plugin/[slug]
│   ├── Score card (radar chart + 5 dimensions + overall score)
│   ├── AI-generated review summary
│   ├── GitHub stats (stars/forks/updated/contributors)
│   ├── Installation instructions
│   └── Similar plugins
│
└── About /about
    └── Rating methodology (transparency = trust)
```

### Categories (6)

| Category | Examples |
|----------|---------|
| Development & Coding | GitHub, filesystem, git |
| Data & Database | PostgreSQL, SQLite, BigQuery |
| Web & Search | Brave Search, Puppeteer, fetch |
| Productivity | Slack, Notion, Google Drive |
| AI & LLM | OpenAI, Anthropic tools |
| Design & Media | Figma, image processing |

## Rating System

5 dimensions, each scored 0-10, weighted to produce an overall score (max 10):

| Dimension | Weight | Data Source | Scoring Logic |
|-----------|--------|-------------|---------------|
| Popularity | 20% | GitHub stars/forks | Percentile rank within category mapped to 0-10 |
| Maintenance | 25% | Last commit, commit frequency, release frequency | Active in 30 days = high, inactive 6 months = low |
| Community | 20% | Issue close rate, PR merge rate, contributor count | Close rate >70% with multiple contributors = high |
| Documentation | 20% | README length, example code, install instructions | AI analysis of README completeness |
| Code Quality | 15% | TypeScript usage, tests, lint config, dependency count | TS + tests + few deps = high |

**Overall score = weighted sum, rounded to 1 decimal (e.g. 8.3/10)**

Display:
- List pages: overall score only (big number)
- Detail pages: radar chart + dimension breakdown

## Technical Architecture

```
┌─────────────────────────────────────────────────┐
│  Data Collection Layer (Python scripts)          │
│                                                   │
│  1. Plugin Discovery                              │
│     - Scrape awesome-mcp-servers repo             │
│     - GitHub search topic:"mcp-server"            │
│     - npm search "mcp-server"                     │
│                                                   │
│  2. GitHub API Data Collection                    │
│     - stars/forks/watchers                        │
│     - commit history, last update                 │
│     - issue/PR statistics                         │
│     - contributor count                           │
│     - repo language, tests, TypeScript            │
│     - full README text                            │
│                                                   │
│  3. AI Analysis (Claude API)                      │
│     - README quality scoring                      │
│     - One-line summary generation                 │
│     - Auto-categorization                         │
│     - Review summary generation                   │
│                                                   │
│  4. Score Calculation + Output                    │
│     - 5-dimension scoring → weighted overall      │
│     - Output to data/plugins.json                 │
└──────────────────────┬──────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────┐
│  Presentation Layer (Next.js SSG)                 │
│                                                   │
│  Read data/plugins.json at build time             │
│  → Generate homepage, category pages, detail pages│
│  → Pure static HTML, zero runtime cost            │
└──────────────────────┬──────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────┐
│  Deployment & Updates                             │
│                                                   │
│  Vercel hosts static site                         │
│  GitHub Actions weekly cron:                      │
│    Run collection script → Update JSON → Rebuild  │
└──────────────────────────────────────────────────┘
```

### Key Design Decisions

1. **Monorepo** — Data scripts and frontend in same repo. Scripts output JSON to `data/`, Next.js reads at build time.
2. **GitHub API limits** — 5000 requests/hour with auth, sufficient for hundreds of plugins.
3. **Claude API cost** — ~$1 for 100 plugins (analyze README once per plugin).
4. **Weekly auto-update** — GitHub Actions cron → collect → commit data → Vercel auto-deploys.

### Tech Stack

- **Data collection:** Python 3.12+ (uv), GitHub REST API, Claude API (anthropic SDK)
- **Frontend:** Next.js 15 (App Router, SSG), TypeScript, Tailwind CSS, shadcn/ui
- **Deployment:** Vercel (free tier)
- **CI/CD:** GitHub Actions (weekly data refresh)

## MVP Scope

### In scope (v1.0)

- 100 MCP plugins coverage
- 6 category classifications
- 4 page templates: homepage, category leaderboard, plugin detail, about
- 5-dimension auto-scoring + AI review summaries
- Responsive design
- Basic SEO (meta tags, Open Graph, sitemap)

### Out of scope

| Feature | Version |
|---------|---------|
| Head-to-head comparison page | v1.1 |
| Newsletter subscription | v1.1 |
| User accounts | v1.2 |
| User reviews/ratings | v1.2 |
| Developer claiming | v2.0 |
| Paid deep reports | v2.0 |

## Timeline

- **Week 1:** Data collection scripts + process 100 plugins
- **Week 2:** Frontend pages + deploy to production

## Monetization Path (Future)

1. Phase 1: Free ratings, build authority and traffic
2. Phase 2: Developer paid "verified" badges and promoted listings
3. Phase 3: Enterprise reports for team plugin selection
4. Passive: SEO traffic value ("best MCP plugin for X" searches)
