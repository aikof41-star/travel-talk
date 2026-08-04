"use client";

import { PageHeader } from "@/components/PageHeader";
import { useApp, LANGUAGES } from "@/context/AppContext";
import type { LanguageCode } from "@/types";
import { GlobeIcon, SwapIcon } from "@/components/Icons";

export default function LanguagesPage() {
  const {
    sourceLang,
    targetLang,
    setSourceLang,
    setTargetLang,
    swapLangs,
    languages,
  } = useApp();

  const SelectableLanguage = ({
    code,
    selected,
    onClick,
    accent,
  }: {
    code: LanguageCode;
    selected: boolean;
    onClick: () => void;
    accent: "purple" | "blue";
  }) => {
    const lang = LANGUAGES[code];
    const ring =
      accent === "purple"
        ? "ring-accent-purple/40 bg-accent-purple/10"
        : "ring-accent-blue/40 bg-accent-blue/10";
    return (
      <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 p-3 sm:p-4 rounded-2xl transition-all active:scale-[0.98] text-left ${
          selected
            ? `${ring} ring-2`
            : "glass hover:bg-white/[0.08]"
        }`}
      >
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white/5 ring-1 ring-white/10 flex items-center justify-center text-2xl flex-shrink-0">
          {lang.flag}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <div className="text-base sm:text-lg font-semibold text-white break-words leading-tight">
            {lang.nativeName}
          </div>
          <div className="text-[11px] sm:text-xs text-white/50 mt-0.5 break-words leading-snug">
            {lang.name}
          </div>
        </div>
        {selected && (
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
              accent === "purple" ? "bg-accent-purple" : "bg-accent-blue"
            }`}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12l5 5L20 7" />
            </svg>
          </div>
        )}
      </button>
    );
  };

  return (
    <main className="min-h-screen w-full">
      <PageHeader title="语言切换" subtitle="设置源语言与目标语言" />

      <div className="max-w-md mx-auto px-5 pt-4 pb-32 space-y-7">
        {/* 当前语言对展示 */}
        <section className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-accent-purple/15 via-accent-blue/10 to-accent-cyan/10 ring-1 ring-white/10 backdrop-blur-xl fade-in">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0 text-center">
              <p className="text-xs text-white/50 mb-2">源语言</p>
              <div className="inline-flex items-center gap-2 px-2.5 py-2 rounded-2xl bg-white/5 ring-1 ring-white/10 max-w-full">
                <span className="text-xl flex-shrink-0">{LANGUAGES[sourceLang].flag}</span>
                <span className="text-sm sm:text-base font-semibold text-white truncate">
                  {LANGUAGES[sourceLang].nativeName}
                </span>
              </div>
            </div>

            <button
              onClick={swapLangs}
              className="relative w-11 h-11 flex-shrink-0 rounded-full bg-white/10 ring-1 ring-white/15 flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all text-white/80"
              title="交换语言"
            >
              <SwapIcon size={20} />
            </button>

            <div className="flex-1 min-w-0 text-center">
              <p className="text-xs text-white/50 mb-2">目标语言</p>
              <div className="inline-flex items-center gap-2 px-2.5 py-2 rounded-2xl bg-white/5 ring-1 ring-white/10 max-w-full">
                <span className="text-xl flex-shrink-0">{LANGUAGES[targetLang].flag}</span>
                <span className="text-sm sm:text-base font-semibold text-white truncate">
                  {LANGUAGES[targetLang].nativeName}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 源语言选择 */}
        <section className="fade-in" style={{ animationDelay: "60ms" }}>
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="w-8 h-8 rounded-xl bg-accent-purple/15 flex items-center justify-center ring-1 ring-accent-purple/30">
              <GlobeIcon size={16} className="text-accent-purple" />
            </div>
            <h2 className="text-base font-semibold text-white">
              源语言 <span className="text-white/40 font-normal">(我会说)</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {languages.map((code) => (
              <SelectableLanguage
                key={`src-${code}`}
                code={code}
                selected={code === sourceLang}
                onClick={() => {
                  if (code === targetLang) swapLangs();
                  else setSourceLang(code);
                }}
                accent="purple"
              />
            ))}
          </div>
        </section>

        {/* 目标语言选择 */}
        <section className="fade-in" style={{ animationDelay: "120ms" }}>
          <div className="flex items-center gap-2 mb-3 px-1">
            <div className="w-8 h-8 rounded-xl bg-accent-blue/15 flex items-center justify-center ring-1 ring-accent-blue/30">
              <GlobeIcon size={16} className="text-accent-blue" />
            </div>
            <h2 className="text-base font-semibold text-white">
              目标语言 <span className="text-white/40 font-normal">(对方语言)</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {languages.map((code) => (
              <SelectableLanguage
                key={`tgt-${code}`}
                code={code}
                selected={code === targetLang}
                onClick={() => {
                  if (code === sourceLang) swapLangs();
                  else setTargetLang(code);
                }}
                accent="blue"
              />
            ))}
          </div>
        </section>

        {/* 支持说明 */}
        <section className="glass rounded-2xl p-4 fade-in" style={{ animationDelay: "180ms" }}>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/5 ring-1 ring-white/10 flex items-center justify-center flex-shrink-0">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-white/60"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </div>
            <div className="flex-1 text-sm text-white/60 leading-relaxed">
              Travel Talk MVP 支持
              <span className="text-white/90 font-medium"> 中文 · English · 日本語 · 한국어</span>
              ，共 4 种语言。使用浏览器语音合成 (TTS) 朗读，音质与可用语音取决于您的设备。
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
