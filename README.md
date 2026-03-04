# Claude Token Optimizer

A web-based analytics dashboard that reads your local Claude Code session data and provides actionable insights to maximize token usage and avoid overage spending.

All data stays on your machine. No external APIs. No database. Zero configuration required.

## Screenshots

### Dashboard
Overview with cost tracking, weekly usage gauge, overage risk indicator, and model cost breakdown.

### Usage Patterns
Hour-by-day heatmap showing when you code with Claude, hourly distribution, model cost share donut chart, daily cost timeline with model stacking, and cache efficiency analysis.

### Optimization Tips
Real, data-driven recommendations sorted by severity (HIGH/MEDIUM/LOW/INFO) covering:
- Model cost optimization (e.g., "92% of spend is on Opus -- Sonnet is 1.7x cheaper per message")
- Idle time windows (e.g., "Your 2am-9am window is nearly idle")
- Usage gaps (e.g., "3 consecutive idle days")
- Weekend/weekday imbalance
- Cache efficiency analysis

### Sessions
Sortable, filterable table of all sessions with project, duration, messages, tokens, cost, models, and cache hit rate.

## Features

- **Real-time token usage tracking** across all Claude Code sessions
- **Cost estimation** using official Anthropic API pricing (Opus, Sonnet, Haiku)
- **Hour x Day usage heatmap** showing your coding patterns at a glance
- **Data-driven optimization tips** based on YOUR actual data (never fabricated)
- **Model cost comparison** with per-message cost analysis
- **Cache efficiency analysis** showing how much caching saves you
- **Weekly pacing** with daily burn rate and overage risk projection
- **Session-level drill-down** sortable by cost, duration, tokens, or date
- **Configurable plan limits** for Pro, Max 5x, and Max 20x plans

## Tech Stack

- **Next.js 16** (App Router) with TypeScript
- **Tailwind CSS** for styling
- **Recharts** for charts and visualizations
- **SWR** for data fetching with automatic revalidation
- **Custom SVG heatmap** for the usage pattern grid

## Data Source

Reads directly from `~/.claude/projects/` -- the local JSONL session files that Claude Code writes automatically. Parses assistant messages to extract:
- Token counts (input, output, cache create, cache read)
- Timestamps for time-of-day analysis
- Model information for cost calculation
- Session metadata for grouping and drill-down

## Getting Started

```bash
# Clone the repo
git clone https://github.com/kpramod17/tui-analytics.git
cd tui-analytics

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your dashboard.

## Configuration

Go to **Settings** to configure:
- **Plan type**: Pro ($20/mo), Max 5x ($100/mo), Max 20x ($200/mo)
- **Weekly token limit**: Enables the usage gauge and pacing tips
- **Monthly budget cap**
- **Overage rate**
- **Timezone**: For accurate hourly heatmap display

Settings persist to `~/.tui-analytics-settings.json`.

## How Tips Work

The tips engine runs 7 algorithms against your actual session data:

| Algorithm | What it detects |
|-----------|----------------|
| Idle Time Windows | Contiguous hours with near-zero usage |
| Daily Pacing | Whether you'll exceed your weekly limit at current rate |
| Weekend/Weekday Balance | Usage imbalance between work days and weekends |
| Model Cost Optimization | Expensive model usage where cheaper alternatives exist |
| Cache Efficiency | Whether your cache hit rate is optimal |
| Burst Sessions | Sessions that burn through budget in short bursts |
| Usage Gap Detection | Days with zero usage (wasted daily allocation) |

If no optimization is needed, the engine says so -- no fabricated recommendations.

## Architecture

```
~/.claude/projects/**/*.jsonl    (Claude Code session data)
         |
    src/lib/parser.ts            (JSONL discovery + parsing)
         |
    src/lib/aggregator.ts        (daily/hourly/weekly/model grouping)
    src/lib/pricing.ts           (cost calculation per model)
         |
    src/lib/tips-engine.ts       (7 optimization algorithms)
         |
    /api/usage, /api/sessions,   (Next.js API routes)
    /api/tips, /api/settings
         |
    React pages via SWR          (Dashboard, Patterns, Tips, Sessions, Settings)
```

## Privacy

- All data stays local -- nothing leaves your machine
- No external API calls
- No telemetry or analytics
- No database -- reads files directly from disk
- Settings stored locally at `~/.tui-analytics-settings.json`

## Pricing Defaults

| Model | Input $/MTok | Output $/MTok | Cache Write $/MTok | Cache Read $/MTok |
|-------|-------------|--------------|-------------------|------------------|
| Opus 4.6 | 5.00 | 25.00 | 10.00 | 0.50 |
| Sonnet 4.6 | 3.00 | 15.00 | 6.00 | 0.30 |
| Haiku 4.5 | 1.00 | 5.00 | 2.00 | 0.10 |

These can be overridden in Settings.

## Inspired By

[Cicada](https://github.com/base-14/cicada) -- a TUI analytics dashboard for Claude Code sessions built in Go. This project extends that concept into a web-based experience with optimization tips.

## License

MIT
