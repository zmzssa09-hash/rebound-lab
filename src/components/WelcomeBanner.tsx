"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "rebound-lab:welcome-closed";

/** 홈 맨 위: 사용법 3단계 (닫으면 다시 안 보임) */
export default function WelcomeBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let closed = false;
    try {
      closed = localStorage.getItem(KEY) === "1";
    } catch {
      /* 저장소를 못 쓰면 매번 표시 */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow(!closed);
  }, []);
  if (!show) return null;
  const close = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* 무시 */
    }
    setShow(false);
  };
  const steps = [
    { n: "1", t: "고르기", d: <>추천 종목에서 <b>🟢 사도 됨</b>인 종목을 고르고, 표시된 <b>손절가</b>를 확인합니다.</>, href: "/picks", go: "추천 종목" },
    { n: "2", t: "기록하기", d: <>산 뒤에 <b>내 주식</b>에 산 가격·손절가·목표가를 적어 둡니다.</>, href: "/positions", go: "내 주식" },
    { n: "3", t: "매일 확인", d: <>이 화면의 <b>오늘 할 일</b>만 보면 됩니다. 🎯 목표가면 절반 팔고, 🔴 손절가면 팝니다.</>, href: null, go: "" },
  ];
  return (
    <div className="rounded-xl border border-accent/40 bg-accent/5 p-4">
      <div className="flex items-center gap-2">
        <b className="text-sm">👋 사용법은 이 3단계가 전부입니다</b>
        <Link href="/guide" className="text-xs text-accent ml-auto" onClick={close}>자세한 안내</Link>
        <button className="text-xs text-muted hover:text-text" onClick={close} aria-label="안내 닫기">닫기 ✕</button>
      </div>
      <ol className="grid gap-2 sm:grid-cols-3 mt-3">
        {steps.map((x) => (
          <li key={x.n} className="rounded-lg border border-line bg-bg/60 p-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-accent text-bg text-xs font-bold grid place-items-center shrink-0">{x.n}</span>
              <b>{x.t}</b>
              {x.href && <Link href={x.href} className="ml-auto text-xs text-accent">{x.go} →</Link>}
            </div>
            <p className="text-muted mt-1.5 leading-relaxed text-[13px]">{x.d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
