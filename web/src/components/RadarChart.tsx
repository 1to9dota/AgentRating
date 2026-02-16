"use client";

import { PluginScores } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import { t } from "@/lib/i18n";

interface RadarChartProps {
  scores: PluginScores;
}

const KEYS: (keyof PluginScores)[] = [
  "popularity",
  "maintenance",
  "community",
  "documentation",
  "code_quality",
];

export function RadarChart({ scores }: RadarChartProps) {
  const { locale } = useLocale();
  const labels = [
    t(locale, "score.popularity"),
    t(locale, "score.maintenance"),
    t(locale, "score.community"),
    t(locale, "score.documentation"),
    t(locale, "score.codeQuality"),
  ];

  const cx = 125,
    cy = 125,
    r = 90;
  const angles = KEYS.map((_, i) => (Math.PI * 2 * i) / 5 - Math.PI / 2);

  const getPoint = (angle: number, scale: number) => ({
    x: cx + r * scale * Math.cos(angle),
    y: cy + r * scale * Math.sin(angle),
  });

  // 背景五边形
  const bgPoints = angles.map((a) => getPoint(a, 1));
  const bgPath =
    bgPoints
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ") + " Z";

  // 数据多边形
  const dataPoints = KEYS.map((key, i) =>
    getPoint(angles[i], scores[key] / 10)
  );
  const dataPath =
    dataPoints
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ") + " Z";

  // 50% 参考线
  const midPoints = angles.map((a) => getPoint(a, 0.5));
  const midPath =
    midPoints
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ") + " Z";

  return (
    <svg viewBox="0 0 250 250" className="w-full max-w-[250px]">
      {/* 从中心到顶点的引导线 */}
      {angles.map((a, i) => {
        const p = getPoint(a, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke="#e5e7eb"
            strokeWidth="1"
          />
        );
      })}
      {/* 背景形状 */}
      <path d={bgPath} fill="none" stroke="#e5e7eb" strokeWidth="1" />
      <path
        d={midPath}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      {/* 数据多边形 */}
      <path
        d={dataPath}
        fill="rgba(59, 130, 246, 0.2)"
        stroke="rgb(59, 130, 246)"
        strokeWidth="2"
      />
      {/* 数据点 */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill="rgb(59, 130, 246)" />
      ))}
      {/* 标签 */}
      {angles.map((a, i) => {
        const labelR = r + 25;
        const lp = {
          x: cx + labelR * Math.cos(a),
          y: cy + labelR * Math.sin(a),
        };
        return (
          <text
            key={i}
            x={lp.x}
            y={lp.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[10px] fill-muted-foreground"
          >
            {labels[i]}
          </text>
        );
      })}
    </svg>
  );
}
