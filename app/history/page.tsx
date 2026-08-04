"use client";

import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { useApp, LANGUAGES } from "@/context/AppContext";
import { PHRASES } from "@/data/phrases";
import { CATEGORIES } from "@/data/categories";
import { HistoryIcon, TrashIcon } from "@/components/Icons";

export default function HistoryPage() {
  const { history, clearHistory, addHistory } = useApp();

  const items = history
    .map((h) => {
      const phrase = PHRASES.find((p) => p.id === h.phraseId);
      if (!phrase) return null;
      const category = CATEGORIES.find((c) => c.slug === phrase.categorySlug);
      return { h, phrase, category };
    })
    .filter(Boolean) as {
    h: (typeof history)[number];
    phrase: (typeof PHRASES)[number];
    category?: (typeof CATEGORIES)[number];
  }[];

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const now = Date.now();
    const diffMin = Math.floor((now - ts) / 60000);
    if (diffMin < 1) return "刚刚";
    if (diffMin < 60) return `${diffMin} 分钟前`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} 小时前`;
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(
      2,
      "0"
    )}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  return (
    <main className="min-h-screen w-full">
      <PageHeader
        title="历史记录"
        subtitle={items.length > 0 ? `最近使用 ${items.length} 条` : "暂无使用记录"}
        rightAction={
          items.length > 0 ? (
            <button
              onClick={() => {
                if (confirm("确定清空所有历史记录吗？")) clearHistory();
              }}
              className="flex items-center gap-1.5 h-10 px-3 rounded-xl glass hover:bg-white/10 active:scale-95 transition-all text-white/70"
              title="清空历史"
            >
              <TrashIcon size={16} />
              <span className="text-sm">清空</span>
            </button>
          ) : undefined
        }
      />

      <div className="max-w-md mx-auto px-5 pt-4 pb-32">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 fade-in">
            <div className="w-20 h-20 rounded-3xl bg-white/5 ring-1 ring-white/10 flex items-center justify-center mb-5">
              <HistoryIcon size={36} className="text-white/30" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              暂无使用记录
            </h3>
            <p className="text-sm text-white/50 text-center mb-6 max-w-[260px] leading-relaxed break-words">
              你使用过的短句会自动出现在这里，下次访问可以快速找到。
            </p>
            <Link
              href="/"
              className="px-5 h-12 rounded-2xl bg-gradient-to-br from-accent-cyan to-accent-blue text-white text-sm font-semibold shadow-glow-cyan active:scale-95 transition-all"
            >
              去首页试试吧
            </Link>
          </div>
        ) : (
          <section className="space-y-3">
            {items.map(({ h, phrase, category }, i) => (
              <Link
                key={`${h.phraseId}-${h.timestamp}`}
                href={`/phrase/${phrase.id}`}
                onClick={() => addHistory(phrase.id, h.targetLang)}
                className="block fade-in"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="relative w-full glass rounded-2xl p-4 transition-all active:scale-[0.98] hover:bg-white/[0.07]">
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      {category && (
                        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-white/60 whitespace-nowrap flex-shrink-0">
                          {category.title}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-white/60 whitespace-nowrap flex-shrink-0">
                        {LANGUAGES[h.targetLang].flag}{" "}
                        {LANGUAGES[h.targetLang].nativeName}
                      </span>
                    </div>
                    <span className="text-[11px] text-white/40 flex-shrink-0 whitespace-nowrap">
                      {formatTime(h.timestamp)}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[17px] font-semibold text-white leading-relaxed flex-1 break-words">
                      {phrase.translations[h.targetLang]}
                    </p>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white/40 flex-shrink-0 mt-1.5"
                    >
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
