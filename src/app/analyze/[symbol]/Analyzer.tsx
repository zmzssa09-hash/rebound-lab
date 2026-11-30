"use client";
import Link from "next/link";
import { useMemo } from "react";
import PriceChart, { type PriceLineDef } from "@/components/PriceChart";
import Scorecard from "@/components/Scorecard";
import EtpWarning from "@/components/EtpWarning";
import { Chip, Section, TONE_CLASS, TONE_DOT } from "@/components/ui";
import { buildSignals, buildVerdict, computeSnapshot } from "@/lib/analysis";
import { marketTime, money, num, pct, signedMoney, toneOf } from "@/lib/format";
import { setData, uid, useAppData } from "@/lib/store";
import { exchangeKo, typeKo } from "@/lib/ko";
import { etpKind } from "@/lib/strategy";
import { useChart, useInsight } from "@/lib/useQuotes";
import DropReasonPanel from "@/components/DropReasonPanel";
import { GradeBoxes, ResiliencePanel, ValuationPanel } from "@/components/ValuationPanel";
import { TradePlanPanel } from "@/components/TradePlanPanel";
import Krw from "@/components/Krw";
import HolderGuide from "@/components/HolderGuide";
import EarningsResult from "@/components/EarningsResult";
import { shortRisk } from "@/lib/shortInterest";
import { askAi } from "@/components/ChatWidget";
import { AtAGlance, Group, JumpNav } from "@/components/AnalyzeLayout";

export default function Analyzer({ symbol }: { symbol: string }) {
  const { data, error, loading } = useChart(symbol);
  const insight = useInsight(symbol);
  const app = useAppData();
  const position = app.positions.find((p) => p.symbol === symbol);
  const watch = app.watchlist.find((w) => w.symbol === symbol);

  const snap = useMemo(
    () => (data ? computeSnapshot(data.bars, data.meta.price, data.meta.previousClose) : null),
    [data],
  );
  const signals = useMemo(() => (snap ? buildSignals(snap) : []), [snap]);
  const verdict = useMemo(() => (snap ? buildVerdict(snap) : null), [snap]);

  const plan = insight.data?.plan ?? null;
  const lines = useMemo<PriceLineDef[]>(() => {
    const out: PriceLineDef[] = [];
    if (plan?.t1) out.push({ price: plan.t1.price, title: "1차 목표", color: "#34d399", dashed: true });
    if (plan?.t2) out.push({ price: plan.t2.price, title: "2차 목표", color: "#34d399", dashed: true });
    if (plan?.stop) out.push({ price: plan.stop.price, title: "손절", color: "#fb7185", dashed: true });
    if (plan?.zones) out.push({ price: plan.zones.buyPrice, title: "매수가", color: "#fbbf24", dashed: true });
    if (position) {
      out.push({ price: position.avgCost, title: "평단", color: "#e6eaf2", dashed: true });
      if (position.target) out.push({ price: position.target, title: "목표", color: "#34d399" });
      if (position.stop) out.push({ price: position.stop, title: "손절", color: "#fb7185" });
    }
    watch?.zones.forEach((z) => {
      out.push({ price: z.high, title: z.label, color: "#6ea8fe", dashed: true });
      if (z.low !== z.high) out.push({ price: z.low, title: "", color: "#6ea8fe", dashed: true });
    });
    return out;
  }, [position, watch, plan]);

  if (loading && !data) {
    return <div className="card h-96 animate-pulse" />;
  }
  if (error || !data || !snap || !verdict) {
    return (
      <div className="card p-8 text-center">
        <p className="text-bad font-medium">{error ?? "데이터를 불러오지 못했습니다."}</p>
        <p className="text-sm text-muted mt-2">티커를 확인해 주세요. 미국 상장 종목만 지원합니다.</p>
        <Link href="/analyze" className="btn mt-4">다른 종목 검색</Link>
      </div>
    );
  }

  const { meta } = data;
  const cur = meta.currency;
  const kind = etpKind(symbol);
  const sr = shortRisk(insight.data?.fundamentals?.shortPercentFloat, insight.data?.fundamentals?.shortRatio);

  const addToWatch = () =>
    setData((d) => ({ ...d, watchlist: [...d.watchlist, { id: uid(), symbol, zones: [] }] }));

  return (
    <div className="space-y-5">
      {/* 헤더 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted">
            <span>{exchangeKo(meta.exchange)}</span>
            {meta.instrumentType && <Chip>{typeKo(meta.instrumentType)}</Chip>}
          </div>
          <h1 className="text-2xl font-semibold mt-1">
            {meta.nameKo ? (
              <>
                {meta.nameKo} <span className="text-base font-normal text-muted">{symbol} · {meta.name}</span>
              </>
            ) : (
              <>
                {symbol} <span className="text-base font-normal text-muted">{meta.name}</span>
              </>
            )}
          </h1>
          <div className="flex items-baseline gap-3 mt-1 num">
            <span className="text-3xl font-semibold">{money(snap.price, cur)}</span>
            <Krw usd={snap.price} className="text-sm text-muted" paren={false} />
            <span className={`text-lg ${toneOf(snap.changePct)}`}>{pct(snap.changePct)}</span>
            <span className="text-xs text-muted">{marketTime(meta.marketTime)} 기준 · 1분마다 자동 갱신</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={() => askAi(`${meta.nameKo ?? meta.name}(${symbol}) 주식을 처음 하는 사람도 알기 쉽게 설명해줘. 무슨 회사인지, 왜 떨어졌는지, 지금 사도 되는지, 산다면 손절가와 목표가는 얼마인지.`)}>
            🤖 AI 쉬운 설명
          </button>
          {watch ? (
            <Link href="/watchlist" className="btn">관심 종목에서 보기</Link>
          ) : (
            <button className="btn" onClick={addToWatch}>+ 관심 종목</button>
          )}
          <Link href={`/positions?add=${symbol}&price=${snap.price.toFixed(2)}`} className="btn">
            {position ? "포지션 관리" : "+ 포지션"}
          </Link>
        </div>
      </div>

      {kind && <EtpWarning kind={kind} symbol={symbol} />}
      {sr && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${TONE_CLASS[sr.tone]}`}>
          <b>⚡ {sr.label}</b> <span className="text-text/90">— {sr.text}</span>
        </div>
      )}

      <AtAGlance price={snap.price} plan={plan} blocked={insight.data?.blocked ?? null} shortScore={insight.data?.grades.short.score ?? null} earningsAt={insight.data?.fundamentals?.earningsDate ?? null} drop={insight.data?.drop ?? null} loading={insight.loading} />

      <JumpNav />

      <Group id="buy" n={1} title="지금 사도 될까?" desc="살 가격 · 손절가 · 목표가 · 몇 주 살지">
      {/* 지금 사도 될까: 행동 지침 + 매수 구간 + 목표가·손절 */}
      <TradePlanPanel plan={insight.data?.plan ?? null} price={snap.price} blocked={insight.data?.blocked ?? null} loading={insight.loading} shortScore={insight.data?.grades.short.score ?? null} earningsAt={insight.data?.fundamentals?.earningsDate ?? null} symbol={symbol} hideAction />

      </Group>

      <Group id="hold" n={2} title="이미 샀다면" desc="계속 들고 있을지, 팔지">
      {/* 이미 샀다면 */}
      <HolderGuide symbol={symbol} price={snap.price} plan={insight.data?.plan ?? null} blocked={insight.data?.blocked ?? null} earningsAt={insight.data?.fundamentals?.earningsDate ?? null} position={position} />

        {(position || watch) && (
          <div>
            <Section title="내 계획" className="lg:col-span-2">
              {!position && !watch ? (
                <p className="text-sm text-muted">
                  아직 이 종목에 대한 계획이 없습니다. 관심 종목에 추가해 가격대별 계획을 세우거나, 보유 중이면 포지션을 등록하세요.
                </p>
              ) : (
                <div className="space-y-4 text-sm">
                  {position && (
                    <div>
                      <div className="text-xs text-muted mb-1">보유 포지션</div>
                      <div className="flex flex-wrap gap-x-6 gap-y-1 num">
                        <span>{position.shares}주 · 평단 {money(position.avgCost, cur)}</span>
                        <span className={toneOf(snap.price - position.avgCost)}>
                          평가손익 {signedMoney((snap.price - position.avgCost) * position.shares, cur)} (
                          {pct(((snap.price - position.avgCost) / position.avgCost) * 100)})
                        </span>
                        {position.target && <span>목표 {money(position.target, cur)}</span>}
                        {position.stop && <span>손절 {money(position.stop, cur)}</span>}
                      </div>
                      {position.invalidation && <p className="text-muted mt-1">철회 조건: {position.invalidation}</p>}
                    </div>
                  )}
                  {watch && watch.zones.length > 0 && (
                    <div>
                      <div className="text-xs text-muted mb-1">가격대별 계획</div>
                      <ul className="space-y-1.5">
                        {watch.zones.map((z) => {
                          const inside = snap.price >= z.low && snap.price <= z.high;
                          return (
                            <li key={z.id} className="flex flex-wrap items-center gap-2">
                              <span className="num w-32">{money(z.low, cur)}~{money(z.high, cur)}</span>
                              <span className="font-medium">{z.label}</span>
                              {inside && <Chip tone="warn">현재 구간</Chip>}
                              <span className="text-muted">— {z.condition}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  {watch?.note && <p className="text-muted">메모: {watch.note}</p>}
                </div>
              )}
            </Section>
          </div>
        )}
      </Group>

      <Group id="why" n={3} title="왜 떨어졌나" desc="하락 이유 · 최근 실적">
      {/* 최근 실적 */}
      <EarningsResult f={insight.data?.fundamentals ?? null} />

      {/* 하락 이유 */}
      <DropReasonPanel
        drop={insight.data?.drop ?? null}
        fundamentals={insight.data?.fundamentals ?? null}
        sectorKo={insight.data?.sectorKo ?? null}
        loading={insight.loading}
      />

      </Group>

      <Group id="value" n={4} title="좋은 회사인가" desc="단기·장기 등급 · 적정가 · 버티는 힘">
      {/* 단기·장기 등급 */}
      <GradeBoxes grades={insight.data?.grades ?? null} loading={insight.loading} />

      <div className="grid gap-5 lg:grid-cols-2 items-start">
        <ValuationPanel v={insight.data?.valuation ?? null} price={snap.price} sensitivity={insight.data?.sensitivity ?? null} />
        <ResiliencePanel r={insight.data?.resilience ?? null} />
      </div>

      </Group>

      <Group id="chart" n={5} title="차트와 기술 지표" desc="RSI · 추세 · 이동평균선">
      {/* 판정 */}
      <div className={`rounded-xl border p-5 ${TONE_CLASS[verdict.tone]}`}>
        <div className="text-xs opacity-80">차트로 본 상태 (참고용 — 매수 판단은 1번 기준)</div>
        <div className="text-xl font-semibold mt-1">{verdict.title}</div>
        <p className="text-sm mt-1.5 text-text/90 leading-relaxed">{verdict.summary}</p>
        <p className="text-xs mt-3 text-muted">
          이 판정은 매수·매도 추천이 아닙니다. 과매도는 반등의 충분조건이 아니며, 장기 보유 여부는 아래 이중 투자전략 평가로 따로 판단합니다.
        </p>
      </div>

      {/* 차트 */}
      <Section title="차트">
        <PriceChart bars={data.bars} lines={lines} />
      </Section>

      {/* 신호 */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {signals.map((s) => (
          <div key={s.key} className="card p-4">
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className={`w-2 h-2 rounded-full ${TONE_DOT[s.tone]}`} />
              {s.label}
            </div>
            <div className="font-semibold mt-1.5 num">{s.value}</div>
            <p className="text-xs text-muted mt-1.5 leading-relaxed">{s.detail}</p>
          </div>
        ))}
      </div>

        <div className="grid gap-5 lg:grid-cols-3">
        <Section title="주요 수치">
          <dl className="grid grid-cols-2 gap-y-2.5 text-sm num">
            <dt className="text-muted">52주 고가</dt>
            <dd className="text-right">{money(snap.high52, cur)}</dd>
            <dt className="text-muted">52주 저가</dt>
            <dd className="text-right">{money(snap.low52, cur)}</dd>
            <dt className="text-muted">52주 고점 대비</dt>
            <dd className={`text-right ${toneOf(snap.drawdown52)}`}>{pct(snap.drawdown52, 1)}</dd>
            <dt className="text-muted">20일선</dt>
            <dd className="text-right">{money(snap.sma20, cur)}</dd>
            <dt className="text-muted">50일선</dt>
            <dd className="text-right">{money(snap.sma50, cur)}</dd>
            <dt className="text-muted">200일선</dt>
            <dd className="text-right">{money(snap.sma200, cur)}</dd>
            <dt className="text-muted">20일 평균 거래량</dt>
            <dd className="text-right">{num(snap.vol20, 0)}</dd>
            <dt className="text-muted">3개월 저점</dt>
            <dd className="text-right">{money(snap.low3m, cur)}</dd>
          </dl>
        </Section>
        </div>
      </Group>

      <Group id="score" n={6} title="100점 평가표" desc="추천 점수가 어떻게 나왔는지">
      <Scorecard symbol={symbol} snap={snap} auto={insight.data?.auto ?? null} />
      </Group>
    </div>
  );
}
