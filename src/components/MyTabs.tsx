"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/positions", label: "보유 종목", desc: "산 종목" },
  { href: "/watchlist", label: "관심 종목", desc: "살까 고민 중" },
];

/** 내 주식 메뉴 안의 탭 */
export default function MyTabs() {
  const path = usePathname() ?? "";
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line -mt-1 mb-1">
      {TABS.map((t) => {
        const on = path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`px-3 py-2 text-sm whitespace-nowrap border-b-2 -mb-px ${on ? "border-accent text-text font-medium" : "border-transparent text-muted hover:text-text"}`}
          >
            {t.label} <span className="text-[11px] text-muted">{t.desc}</span>
          </Link>
        );
      })}
    </div>
  );
}
