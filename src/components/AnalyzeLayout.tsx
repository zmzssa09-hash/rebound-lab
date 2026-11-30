"use client";
// 종목 분석 페이지 뼈대: 한눈에 보기 카드 + 바로가기 + 번호 붙은 묶음
import type { ReactNode } from "react";
import { EarningsChip } from "@/components/TradePlanPanel";
import { TONE_CLASS } from "@/components/ui";
import type { DropAnalysis } from "@/lib/dropReason";
import { money, pct } from "@/lib/format";
import { SIMPLE_INFO, simpleKeyOf } from "@/lib/simple";
import { actionOf, earningsDaysLeft, zoneOf, type TradePlan } from "@/lib/tradePlan";

const GROUPS = [
  { id: "buy", label: "사도 될까" },
  { id: "hold", label: "이미 샀다면" },
  { id: "why", label: "왜 떨어졌나" },
  { id: "value", label: "좋은 회사인가" },
  { id: "chart", label: "차트" },
  { id: "score", label: "평가표" },
];

/** 번호 붙은 묶음 제목 + 내용 */
export function Group({ id, n, title, desc, children }: { id: string; n: number; title: string; desc: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-36 md:scroll-mt-28 space-y-4 pt-2">
      <div className="flex items-baseline gap-2.5 border-b border-line pb-2">
        <span className="w-6 h-6 rounded-full bg-accent text-bg text-xs font-bold grid place-items-center shrink-0 self-center">{n}</span>
        <h2 className="text-lg font-semibold">{title}</h2>
        <span className="text-xs text-muted truncate">{desc}</span>
      </div>
      {children}
    </section>
  );
}

/** 위에 붙어 다니는 바로가기 */
export function JumpNav() {
  return (
    <nav className="sticky top-[6.5rem] md:top-14 z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-bg/90 backdrop-blur border-b border-line">
      <div className="flex gap-1.5 overflow-x-auto text-sm">
        {GROUPS.map((g, i) => (
          <a key={g.id} href={`#${g.id}`} className="shrink-0 rounded-full border border-line px-3 py-1 text-muted hover:text-text hover:border-accent/60">
            <span className="num text-[11px] mr-1">{i + 1}</span>
            {g.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/** 맨 위 요약: 판정 · 가격 3개 · 떨어진 이유 한 줄 */
export function AtAGlance({
  price,
  plan,
  blocked,
  shortScore,
  earningsAt,
  drop,
  loading,
}: {
  price: number;
  plan: TradePlan | null;
  blocked: string | null;
  shortScore: number | null;
  earningsAt: number | null;
  drop: DropAnalysis | null;
  loading: boolean;
}) {
  if (loading || !plan) return <div className="card h-44 animate-pulse" />;
  const zone = zoneOf(plan.zones, price);
  const act = actionOf({ blocked, zone, price, stop: plan.stop?.price ?? null, rr: plan.rr, shortScore, earningsAt });
  const key = simpleKeyOf(act.title);
  const info = SIMPLE_INFO[key];
  const ed = earningsDaysLeft(earningsAt);
  const buyAt = key === "buy" ? price : plan.zones && key === "wait" && act.title !== "실적 발표 대기" ? Math.min(plan.zones.splitMax, price) : null;
  const rel = (x: number | null) => (x == null ? null : ((x - price) / price) * 100);
  const why = drop ? (drop.bullets.slice(1).find((b) => !/^최근 3개월 고점/.test(b)) ?? drop.bullets[0]) : null;
  const cells = [
    { k: "살 가격", v: buyAt, sub: key === "buy" ? "지금 가격" : buyAt != null && buyAt < price ? "이 가격 이하로 오면" : "지금은 사지 않음", cls: "text-good" },
    { k: "손절가", v: plan.stop?.price ?? null, sub: "여기까지 떨어지면 판다", cls: "text-down" },
    { k: "1차 목표", v: plan.t1?.price ?? null, sub: "여기서 절반 판다", cls: "text-up" },
  ];

  return (
    <div className="card p-4 sm:p-5">
      <div className="text-xs text-muted">한눈에 보기</div>
      <div className={`mt-1.5 rounded-xl border px-4 py-3 ${TONE_CLASS[info.tone]}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-2xl leading-none">{info.dot}</span>
          <span className="text-2xl font-bold text-text">{info.label}</span>
          {act.title !== "사지 않음" && <span className="text-sm opacity-80">({act.title})</span>}
          {ed != null && ed <= 14 && (
            <span className="ml-auto">
              <EarningsChip days={ed} />
            </span>
          )}
        </div>
        <p className="text-sm text-text/90 mt-1.5 leading-relaxed">{act.text}</p>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-3 text-center">
        {cells.map((c) => (
          <div key={c.k} className="rounded-lg border border-line px-2 py-2.5">
            <div className="text-[11px] text-muted">{c.k}</div>
            <div className={`font-semibold num mt-0.5 ${c.v != null ? c.cls : "text-muted"}`}>{c.v != null ? money(c.v) : "–"}</div>
            {c.v != null && c.k !== "살 가격" && <div className="text-[11px] text-muted num">{pct(rel(c.v), 1)}</div>}
            <div className="text-[10px] text-muted mt-0.5 leading-tight">{c.sub}</div>
          </div>
        ))}
      </div>
      {why && (
        <p className="text-sm mt-3">
          <span className="text-muted">왜 떨어졌나: </span>
          {drop && <b className={drop.natureTone === "bad" ? "text-bad" : drop.natureTone === "good" ? "text-good" : "text-warn"}>{drop.natureLabel}</b>} <span className="text-text/90">— {why}</span>
        </p>
      )}
      <p className="text-[11px] text-muted mt-2">아래 1~6번에 이 판정의 근거가 순서대로 있습니다. 궁금한 것만 골라 보세요.</p>
    </div>
  );
}
