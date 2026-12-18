import { TrendingDown, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { AutomationCoverageHero } from "../components/AutomationCoverageHero";
import {
  automatedTestGrowth,
  automationProof,
  caseStudyMeta,
  caseStudyMetrics,
  type CaseAccent,
  type CaseMetric,
} from "../data/caseStudyMetrics";

const palette: Record<CaseAccent, { active: string; quiet: string }> = {
  blue: { active: "#3b82f6", quiet: "#1e3a5f" },
  green: { active: "#22c55e", quiet: "#14532d" },
  amber: { active: "#f59e0b", quiet: "#78350f" },
  violet: { active: "#8b5cf6", quiet: "#4c1d95" },
  teal: { active: "#14b8a6", quiet: "#134e4a" },
  indigo: { active: "#6366f1", quiet: "#312e81" },
};

export default function CaseStudyApp() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium tracking-wide text-accent uppercase">
                {caseStudyMeta.team}
              </span>
              <span className="text-text-muted">×</span>
              <span className="text-sm font-medium text-text-muted">{caseStudyMeta.client}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
              {caseStudyMeta.title}
            </h1>
          </div>
          <p className="text-sm text-text-muted sm:text-right">
            {caseStudyMeta.product} · {caseStudyMeta.window}
          </p>
        </header>

        <main className="mt-8 space-y-8">
          <section aria-label="Automation coverage" className="space-y-4">
            <AutomationCoverageHero />
            <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AutomatedTestGrowth />
              {automationProof.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border bg-surface-raised p-5"
                >
                  <p className="text-sm font-medium text-text-muted">{item.label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-text">{item.value}</p>
                  <p className="mt-2 text-xs leading-relaxed text-text-muted">{item.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-label="Quality and delivery results">
            <h2 className="text-lg font-semibold text-text">Quality and delivery</h2>
            <p className="mt-1 text-sm text-text-muted">
              Latest quarter against the one before it. Dashed bars are periods still in progress.
            </p>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {caseStudyMetrics.map((metric) => (
                <OutcomeCard key={metric.id} metric={metric} />
              ))}
            </div>
          </section>
        </main>

        <footer className="mt-10 border-t border-border-subtle py-6 text-xs leading-relaxed text-text-muted">
          Source: Jira, the test repositories, and CI run reports for {caseStudyMeta.window}. Bug
          and reopen counts pulled {caseStudyMeta.pulled}. * Period still in progress.
        </footer>
      </div>
    </div>
  );
}

function AutomatedTestGrowth() {
  const points = automatedTestGrowth.points;
  const latest = points[points.length - 1];
  const first = points[0];
  const multiple = (latest.value / first.value).toFixed(1);
  const lastIndex = points.length - 1;

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-surface-raised p-6">
      <p className="text-sm font-medium text-text-muted">{automatedTestGrowth.label}</p>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-4xl font-bold tracking-tight text-text">{latest.value}</span>
        <span className="flex items-center gap-1.5 text-sm text-success">
          <TrendingUp className="h-4 w-4" aria-hidden="true" />
          <span className="font-medium">
            {multiple}× since {first.label}
          </span>
        </span>
      </div>
      <div className="mt-4 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} barCategoryGap={16} margin={{ top: 22, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid stroke="#2a3347" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8b95a8", fontSize: 12 }}
            />
            <YAxis hide domain={[0, "dataMax"]} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {points.map((point, index) => (
                <Cell
                  key={point.label}
                  fill={index === lastIndex ? "#3b82f6" : "#1e3a5f"}
                />
              ))}
              <LabelList dataKey="value" position="top" fill="#e8ecf4" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-text-muted">{automatedTestGrowth.footnote}</p>
    </article>
  );
}

function OutcomeCard({ metric }: { metric: CaseMetric }) {
  const tone = palette[metric.accent];
  const TrendIcon = metric.trend === "up" ? TrendingUp : TrendingDown;
  const lastIndex = metric.points.length - 1;
  const data = metric.points.map((point) => ({
    ...point,
    axis: point.partial ? `${point.label}*` : point.label,
  }));

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-surface-raised p-6">
      <p className="text-sm font-medium text-text-muted">{metric.label}</p>

      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-4xl font-bold tracking-tight text-text">{metric.value}</span>
        {metric.unit && <span className="text-lg font-medium text-text-muted">{metric.unit}</span>}
        <span className="text-sm text-text-muted">{metric.period}</span>
      </div>

      <div className="mt-2 flex items-center gap-1.5 text-sm text-success">
        <TrendIcon className="h-4 w-4" aria-hidden="true" />
        <span className="font-medium">{metric.comparison}</span>
      </div>

      <div className="mt-4 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 22, right: 4, left: 4, bottom: 0 }}>
            <CartesianGrid stroke="#2a3347" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="axis"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8b95a8", fontSize: 12 }}
            />
            <YAxis hide domain={[0, "dataMax"]} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} minPointSize={4} isAnimationActive={false}>
              {data.map((point, index) => (
                <Cell
                  key={point.label}
                  fill={index === lastIndex ? tone.active : tone.quiet}
                  fillOpacity={point.partial ? 0.55 : 1}
                  stroke={point.partial ? tone.active : undefined}
                  strokeDasharray={point.partial ? "4 3" : undefined}
                />
              ))}
              <LabelList dataKey="display" position="top" fill="#e8ecf4" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-text-muted">{metric.footnote}</p>
    </article>
  );
}
