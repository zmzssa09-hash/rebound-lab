"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import AlertBell from "./Alerts";
import { PERF_PATHS } from "./PerfTabs";
import SymbolSearch from "./SymbolSearch";

// 자주 쓰는 메뉴는 3개만
const MAIN = [
  { href: "/", label: "오늘", match: ["/"] },
  { href: "/picks", label: "추천 종목", match: ["/picks"] },
  { href: "/positions", label: "내 주식", match: ["/positions", "/watchlist"] },
];

// 나머지는 '더 보기' 안에
const MORE = [
  { href: "/guide", label: "처음 오셨나요?", desc: "사용법 3단계", match: ["/guide"] },
  { href: "/track", label: "추천 성적표", desc: "추천이 실제로 벌었는지 · 모의투자 · 과거 검증", match: PERF_PATHS },
  { href: "/analyze", label: "종목 분석", desc: "아무 미국 종목이나 검색해서 분석", match: ["/analyze"] },
  { href: "/market", label: "시장 흐름", desc: "지수·업종이 오르는지 내리는지", match: ["/market"] },
  { href: "/screener", label: "스크리너", desc: "조건으로 과매도 종목 직접 찾기", match: ["/screener"] },
  { href: "/strategy", label: "전략 설명", desc: "추천 규칙이 어떻게 정해졌는지", match: ["/strategy"] },
];

const on = (path: string, match: string[]) => match.some((m) => (m === "/" ? path === "/" : path.startsWith(m)));

export default function Nav() {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const moreActive = MORE.find((m) => on(path, m.match));
  const tab = (active: boolean) => `px-3 py-1.5 rounded-md whitespace-nowrap ${active ? "bg-panel-2 text-text font-medium" : "text-muted hover:text-text"}`;

  return (
    <header className="border-b border-line bg-bg/90 backdrop-blur sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M3 6l5 8 4-5 4 7 5-10" stroke="#6ea8fe" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-semibold tracking-tight hidden sm:inline">리바운드 랩</span>
        </Link>
        <nav className="flex items-center gap-0.5 text-sm">
          {MAIN.map((l) => (
            <Link key={l.href} href={l.href} className={tab(on(path, l.match))}>
              {l.label}
            </Link>
          ))}
          <div className="relative">
            <button className={tab(!!moreActive)} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
              {moreActive && !open ? moreActive.label : "더 보기"} ▾
            </button>
            {open && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden />
                <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-panel shadow-2xl p-1.5">
                  {MORE.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setOpen(false)}
                      className={`block rounded-lg px-3 py-2 hover:bg-panel-2 ${on(path, m.match) ? "bg-panel-2" : ""}`}
                    >
                      <div className="text-sm font-medium text-text">{m.label}</div>
                      <div className="text-[11px] text-muted">{m.desc}</div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </nav>
        <div className="ml-auto hidden md:flex items-center gap-2 w-full max-w-64">
          <div className="flex-1 min-w-0">
            <SymbolSearch compact />
          </div>
          <AlertBell />
        </div>
        <div className="ml-auto md:hidden">
          <AlertBell />
        </div>
      </div>
      <div className="md:hidden px-4 pb-2">
        <SymbolSearch compact />
      </div>
    </header>
  );
}
