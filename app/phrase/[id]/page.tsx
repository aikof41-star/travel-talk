"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import { useApp, LANGUAGES } from "@/context/AppContext";
import { getPhraseById, PHRASES } from "@/data/phrases";
import { CATEGORIES } from "@/data/categories";
import { useTTS } from "@/hooks/useTTS";
import type { LanguageCode, CardGradient, Phrase } from "@/types";
import {
  BackIcon,
  GlobeIcon,
  PlayIcon,
  StopIcon,
  StarIcon,
  ChevronRightIcon,
} from "@/components/Icons";

// 背景大色块：用 phrase 的限量色 / 分类色 / 兜底极光色
const GRADIENT_CLASSES: Record<CardGradient, string> = {
  "purple-pink":
    "from-[#7C3AED]/25 via-[#A855F7]/20 to-[#EC4899]/25",
  blue: "from-[#2563EB]/25 via-[#3B82F6]/20 to-[#60A5FA]/25",
  "orange-yellow":
    "from-[#D97706]/25 via-[#F59E0B]/20 to-[#FBBF24]/25",
  green: "from-[#16A34A]/25 via-[#22C55E]/20 to-[#4ADE80]/25",
  purple:
    "from-[#6D28D9]/25 via-[#8B5CF6]/25 to-[#A78BFA]/20",
  "red-orange":
    "from-[#DC2626]/25 via-[#F97316]/20 to-[#FB923C]/25",
  dark: "from-[#1E293B]/50 via-[#0F172A]/60 to-[#1E293B]/50",
  "purple-dark":
    "from-[#3B0764]/40 via-[#4C1D95]/35 to-[#1E1B4B]/40",
  "cyan-dark":
    "from-[#083344]/35 via-[#0E7490]/28 to-[#155E75]/35",
  // 限量珠宝色（详情页主打的大色块）
  "rose-gold":
    "from-[#F472B6]/35 via-[#FB7185]/28 to-[#F59E0B]/30",
  "mint-ocean":
    "from-[#14B8A6]/35 via-[#2DD4BF]/28 to-[#0EA5E9]/30",
  "amber-champagne":
    "from-[#F59E0B]/35 via-[#EAB308]/28 to-[#F97316]/30",
  amethyst:
    "from-[#8B5CF6]/35 via-[#A855F7]/30 to-[#6366F1]/30",
  "berry-rush":
    "from-[#E11D48]/35 via-[#F43F5E]/28 to-[#F472B6]/30",
  "aurora-blue":
    "from-[#06B6D4]/30 via-[#38BDF8]/25 to-[#8B5CF6]/30",
  "obsidian-gold":
    "from-[#0F172A]/60 via-[#1e293b]/55 to-[#422006]/55",
  "midnight-violet":
    "from-[#312E81]/45 via-[#4C1D95]/38 to-[#0F172A]/50",
  "teal-lagoon":
    "from-[#0D9488]/35 via-[#0891B2]/28 to-[#164E63]/35",
};

const GLOW_CLASSES: Partial<Record<CardGradient, string>> = {
  "rose-gold": "from-[#F472B6]/25 via-[#FB7185]/15 to-[#F59E0B]/10",
  "mint-ocean": "from-[#14B8A6]/25 via-[#2DD4BF]/15 to-[#0EA5E9]/10",
  "amber-champagne": "from-[#F59E0B]/25 via-[#EAB308]/15 to-[#F97316]/10",
  amethyst: "from-[#8B5CF6]/25 via-[#A855F7]/18 to-[#6366F1]/15",
  "berry-rush": "from-[#E11D48]/25 via-[#F43F5E]/18 to-[#F472B6]/12",
  "aurora-blue": "from-[#06B6D4]/22 via-[#38BDF8]/16 to-[#8B5CF6]/18",
  "obsidian-gold": "from-[#EAB308]/18 via-[#8B5CF6]/14 to-[#0F172A]/20",
  "midnight-violet": "from-[#8B5CF6]/22 via-[#4C1D95]/16 to-[#0F172A]/20",
  "teal-lagoon": "from-[#0D9488]/22 via-[#0891B2]/16 to-[#164E63]/20",
};

const FALLBACK_GRADIENT_FOR_BUILTIN: Record<string, CardGradient> = {
  transport: "rose-gold",
  restaurant: "mint-ocean",
  hotel: "amber-champagne",
  shopping: "amethyst",
  emergency: "berry-rush",
  daily: "aurora-blue",
};

function resolveGradient(phrase: Phrase): CardGradient {
  if (phrase.gradient) return phrase.gradient;
  return FALLBACK_GRADIENT_FOR_BUILTIN[phrase.categorySlug] ?? "amethyst";
}

interface PhraseDisplayPageProps {
  params: { id: string };
}

export default function PhraseDisplayPage({
  params,
}: PhraseDisplayPageProps) {
  const router = useRouter();
  const {
    sourceLang,
    targetLang,
    setTargetLang,
    languages,
    toggleFavorite,
    isFavorite,
    addHistory,
    swapLangs,
    getPhraseAny,
    customPhrases,
  } = useApp();

  const { speak, stop, isSpeaking, isSupported } = useTTS();

  // —— Hooks（必须全部在任何 return 之前声明，遵守 React Rules of Hooks）——
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [autoPlayed, setAutoPlayed] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 标记客户端已挂载
  useEffect(() => {
    setMounted(true);
  }, []);

  // 先查短语（含自定义）
  const phrase =
    getPhraseAny(params.id) ?? getPhraseById(params.id) ?? null;

  // 上一个/下一个短语（Hook 必须在任何早返回之前；phrase 为空时返回兜底）
  const neighbors = useMemo(() => {
    if (!phrase || !phrase.builtIn) {
      return { prev: null, next: null, index: 1, total: 1 };
    }
    const list = PHRASES.filter((p) => p.categorySlug === phrase.categorySlug);
    const idx = list.findIndex((p) => p.id === phrase.id);
    return {
      prev: idx > 0 ? list[idx - 1] : null,
      next: idx < list.length - 1 ? list[idx + 1] : null,
      index: idx + 1,
      total: list.length,
    };
  }, [phrase]);

  // —— 纯计算（非 Hook，放在哪里都可以，但要保证 phrase != null 时才用）——
  const fav = phrase ? isFavorite(phrase.id) : false;
  const category = phrase
    ? CATEGORIES.find((c) => c.slug === phrase.categorySlug)
    : undefined;
  // 未填写的目标/源语言翻译（自定义短语场景下可能为空）→
  // 用原始中文作为可读兜底 + 一个明显的标签告诉用户「这是暂代内容，实际翻译你没填」
  const rawSource = phrase ? phrase.translations[sourceLang] : "";
  const rawTarget = phrase ? phrase.translations[targetLang] : "";
  const sourceEmpty = !rawSource;
  const targetEmpty = !rawTarget;
  const zhFallback = phrase ? phrase.translations.zh : "";
  const sourceText = rawSource || zhFallback;
  const targetText = rawTarget || zhFallback;
  const grad = phrase ? resolveGradient(phrase) : ("amethyst" as CardGradient);
  const bgGrad = GRADIENT_CLASSES[grad];
  const glowGrad =
    GLOW_CLASSES[grad] ?? "from-accent-purple/20 via-accent-blue/10 to-transparent";

  // 进入页面时自动播放语音（仅一次，phrase 就绪时才触发；目标翻译为空时不自动播放，避免沉默）
  useEffect(() => {
    if (!phrase) return;
    if (!autoPlayed && isSupported && rawTarget) {
      const id = setTimeout(() => {
        speak(targetText, targetLang);
        addHistory(phrase.id, targetLang);
        setAutoPlayed(true);
      }, 200);
      return () => clearTimeout(id);
    }
    // 未自动播放也要消耗一次 autoPlayed，避免切换语言后反复自动播放
    if (!autoPlayed && (phrase || mounted)) {
      const id = setTimeout(() => setAutoPlayed(true), 400);
      return () => clearTimeout(id);
    }
  }, [phrase, autoPlayed, isSupported, speak, targetText, targetLang, addHistory, rawTarget, mounted]);

  // 切换语言时同步播放新语言（若为空则跳过播放）
  const handleSwitchTarget = (lang: LanguageCode) => {
    setTargetLang(lang);
    setShowLangPicker(false);
    if (phrase) {
      const t = phrase.translations[lang] || phrase.translations.zh;
      if (phrase.translations[lang]) setTimeout(() => speak(t, lang), 50);
    }
  };

  const handlePlayToggle = () => {
    if (isSpeaking) {
      stop();
    } else if (phrase) {
      // 空翻译时用中文兜底朗读 + 中文语音口音（避免读出来像「把中文当日语发音」的怪现象）
      if (rawTarget) {
        speak(targetText, targetLang);
      } else {
        speak(zhFallback, "zh");
      }
    }
  };

  // 未挂载或短语还没就绪 → 显示加载骨架（所有 Hook 已声明完毕，安全早返回）
  const loading =
    !mounted ||
    (!phrase && customPhrases.length === 0 && params.id.startsWith("custom-"));
  if (loading || !phrase) {
    if (mounted && !phrase) return notFound();
    return (
      <main className="relative min-h-screen w-full overflow-hidden bg-dark-900 flex items-center justify-center">
        <div className="text-white/50 text-sm animate-pulse">加载中…</div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-dark-900">
      {/* 背景大色块（主视觉）：对应每个卡片的专属极光色 —— 整屏大色晕染 */}
      <div
        className="fixed inset-0 pointer-events-none"
        aria-hidden
      >
        {/* 主大渐变（覆盖全屏 30% 透明度 + 柔光晕染） */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${bgGrad} mix-blend-screen opacity-90`}
        />
        {/* 顶部柔光环 */}
        <div className={`absolute top-[-10%] left-1/2 -translate-x-1/2 w-[90%] h-[65%] bg-gradient-radial ${glowGrad} blur-3xl`} />
        {/* 底部柔光环 */}
        <div className={`absolute bottom-[-10%] left-1/2 -translate-x-1/2 w-[100%] h-[55%] bg-gradient-radial ${glowGrad} blur-3xl rotate-180`} />
        {/* 暗调叠层，保证大字仍然高对比度 */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.05)_35%,rgba(0,0,0,0.35)_100%)]" />
        {/* 噪点质感 */}
        <div
          className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "6px 6px, 11px 11px",
            backgroundPosition: "0 0, 3px 3px",
          }}
        />
      </div>

      {/* 顶部栏 */}
      <header className="relative z-20 max-w-md mx-auto px-5 pt-5 pb-2 flex items-center justify-between">
        <Link
          href={phrase.builtIn && category ? `/category/${category.slug}` : "/favorites"}
          className="flex items-center justify-center w-11 h-11 rounded-2xl glass hover:bg-white/10 active:scale-95 transition-all"
          aria-label="返回"
        >
          <BackIcon size={22} className="text-white/90" />
        </Link>

        <div className="flex items-center gap-2">
          {phrase.builtIn && category && (
            <div className="px-3 py-1.5 rounded-full glass text-xs text-white/70">
              {category.title} · {neighbors.index}/{neighbors.total}
            </div>
          )}
          {!phrase.builtIn && (
            <div className="px-3 py-1.5 rounded-full glass text-xs text-white/80 ring-1 ring-white/15">
              我的常用语 · 自定义
            </div>
          )}
        </div>

        <button
          onClick={() => setShowLangPicker((s) => !s)}
          className="flex items-center gap-1.5 h-11 px-3 rounded-2xl glass hover:bg-white/10 active:scale-95 transition-all"
        >
          <span className="text-base">{LANGUAGES[targetLang].flag}</span>
          <span className="text-sm text-white/85">
            {LANGUAGES[targetLang].nativeName}
          </span>
          <GlobeIcon size={16} className="text-white/60 ml-0.5" />
        </button>
      </header>

      {/* 语言选择器 Popover */}
      {showLangPicker && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowLangPicker(false)}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm">
            <div
              className="absolute top-20 right-5 w-56 rounded-3xl glass-light p-2 shadow-2xl scale-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-3 py-2 text-[11px] text-white/40 tracking-wider uppercase">
                选择目标语言
              </div>
              {languages.map((code) => {
                const active = code === targetLang;
                return (
                  <button
                    key={code}
                    onClick={() => handleSwitchTarget(code)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-all ${
                      active
                        ? "bg-white/10 ring-1 ring-white/20"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <span className="text-xl">{LANGUAGES[code].flag}</span>
                    <div className="flex-1 text-left">
                      <div className="text-[15px] font-medium text-white">
                        {LANGUAGES[code].nativeName}
                      </div>
                      <div className="text-[11px] text-white/50 mt-0.5">
                        {LANGUAGES[code].name}
                      </div>
                    </div>
                    {active && (
                      <div className="w-5 h-5 rounded-full bg-accent-purple flex items-center justify-center">
                        <svg
                          width="12"
                          height="12"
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
              })}
              <div className="my-1.5 border-t border-white/5" />
              <button
                onClick={() => {
                  swapLangs();
                  setShowLangPicker(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl hover:bg-white/5 text-left text-sm text-white/70"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 10h14l-4-4M17 14H3l4 4" />
                </svg>
                与「{LANGUAGES[sourceLang].nativeName}」交换
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 主体内容：大字 + 播放 */}
      <section className="relative z-10 max-w-md mx-auto px-6 pt-6 pb-60 min-h-[calc(100vh-120px)] flex flex-col">
        {/* 源语言文本 */}
        <div className="fade-in">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-white/50">
              {LANGUAGES[sourceLang].flag} {LANGUAGES[sourceLang].nativeName}
            </span>
            {sourceEmpty && (
              <span className="px-2 py-0.5 rounded-md bg-white/5 border border-amber-300/40 text-[10px] text-amber-200/90">
                未填该语言 · 显示中文暂代
              </span>
            )}
          </div>
          <p
            className={`text-xl md:text-2xl leading-relaxed break-words ${
              sourceEmpty ? "text-white/60" : "text-white/50"
            }`}
          >
            {sourceText}
          </p>
        </div>

        {/* 分隔 */}
        <div className="my-8 flex items-center gap-3 fade-in" style={{ animationDelay: "100ms" }}>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <div className="w-9 h-9 rounded-full bg-white/5 ring-1 ring-white/10 flex items-center justify-center">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white/50"
            >
              <path d="M7 10h14l-4-4M17 14H3l4 4" />
            </svg>
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        </div>

        {/* 目标语言大字 */}
        <div className="flex-1 flex flex-col justify-center fade-in" style={{ animationDelay: "150ms" }}>
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="px-2.5 py-1 rounded-md bg-accent-purple/15 border border-accent-purple/30 text-[12px] text-accent-purple font-medium">
              {LANGUAGES[targetLang].flag} {LANGUAGES[targetLang].nativeName}
            </span>
            {targetEmpty && (
              <span className="px-2 py-1 rounded-full bg-amber-400/10 border border-amber-300/50 text-[11px] text-amber-200 inline-flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 9v4M12 17h.01" />
                  <circle cx="12" cy="12" r="10" />
                </svg>
                尚未输入 {LANGUAGES[targetLang].nativeName} 翻译
              </span>
            )}
            {isSpeaking && (
              <span className="px-2.5 py-1 rounded-full bg-white/10 ring-1 ring-white/15 text-[11px] text-white/85 inline-flex items-center gap-1">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/70 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white"></span>
                </span>
                朗读中
              </span>
            )}
          </div>

          <h2 className={`text-[40px] leading-[1.15] md:text-5xl font-bold tracking-tight break-words drop-shadow-[0_2px_30px_rgba(0,0,0,0.35)] ${
            targetEmpty ? "text-white/85" : "text-white"
          }`}>
            {targetText}
          </h2>
          {targetEmpty && (
            <p className="mt-5 text-[13px] text-white/55 leading-relaxed">
              可在「我的常用语」中删除并重新添加，或稍后手动补充该语言译文。
              {rawTarget === "" && !phrase.builtIn && (
                <span className="block mt-1 text-white/40">
                  （当前以中文暂代显示，朗读会使用中文口音。）
                </span>
              )}
            </p>
          )}
        </div>

        {/* 大播放按钮 */}
        <div className="mt-12 flex flex-col items-center scale-in" style={{ animationDelay: "250ms" }}>
          <button
            onClick={handlePlayToggle}
            className="group relative w-[120px] h-[120px] rounded-full flex items-center justify-center transition-all active:scale-95"
            aria-label={isSpeaking ? "停止" : "播放语音"}
          >
            {/* 多层光晕 —— 与卡片背景同色系 */}
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-br ${glowGrad === "from-accent-purple/20 via-accent-blue/10 to-transparent" ? "from-accent-purple via-accent-blue to-accent-cyan" : glowGrad.replace(/\/\d+/g, "")} blur-2xl opacity-50 ${
                isSpeaking ? "animate-pulse-slow" : ""
              }`}
            />
            {isSpeaking && (
              <>
                <div className="absolute inset-0 rounded-full border-2 border-white/30 ripple" />
                <div
                  className="absolute inset-0 rounded-full border border-white/20 ripple"
                  style={{ animationDelay: "0.4s" }}
                />
              </>
            )}
            <div className="relative w-[108px] h-[108px] rounded-full bg-gradient-to-br from-white/25 via-white/10 to-white/0 backdrop-blur-md shadow-[0_10px_50px_rgba(0,0,0,0.35)] ring-1 ring-white/30 flex items-center justify-center">
              <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/25 to-transparent pointer-events-none" />
              {isSpeaking ? (
                <StopIcon size={42} className="relative text-white" />
              ) : (
                <PlayIcon size={52} className="relative text-white ml-1.5" />
              )}
            </div>
          </button>

          <p className="mt-5 text-sm text-white/55">
            {isSpeaking
              ? "正在播放… 点击按钮停止"
              : "点击按钮重新播放语音"}
          </p>
        </div>

        {/* 上下短语导航 */}
        <div className="mt-10 grid grid-cols-2 gap-3 fade-in" style={{ animationDelay: "300ms" }}>
          {neighbors.prev ? (
            <Link
              href={`/phrase/${neighbors.prev.id}`}
              className="glass rounded-2xl p-3 flex items-center gap-2 hover:bg-white/10 active:scale-[0.98] transition-all min-h-[60px]"
            >
              <ChevronRightIcon
                size={20}
                className="text-white/50 rotate-180 flex-shrink-0"
              />
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[10px] text-white/40">上一句</p>
                <p className="text-sm text-white/85 truncate leading-tight">
                  {neighbors.prev.translations[sourceLang]}
                </p>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {neighbors.next ? (
            <Link
              href={`/phrase/${neighbors.next.id}`}
              className="glass rounded-2xl p-3 flex items-center gap-2 hover:bg-white/10 active:scale-[0.98] transition-all min-h-[60px]"
            >
              <div className="min-w-0 flex-1 text-right">
                <p className="text-[10px] text-white/40">下一句</p>
                <p className="text-sm text-white/85 truncate leading-tight">
                  {neighbors.next.translations[sourceLang]}
                </p>
              </div>
              <ChevronRightIcon size={20} className="text-white/50 flex-shrink-0" />
            </Link>
          ) : (
            <div />
          )}
        </div>
      </section>

      {/* 底部操作栏：收藏 / 返回 */}
      <div className="fixed bottom-0 left-0 right-0 z-30 pb-[env(safe-area-inset-bottom,0px)]">
        <div className="max-w-md mx-auto px-5 pt-4 pb-5">
          <div className="glass-light rounded-3xl p-2 shadow-[0_8px_40px_rgba(0,0,0,0.5)] flex items-center gap-1.5 sm:gap-2">
            {/* 收藏 */}
            <button
              onClick={() => toggleFavorite(phrase.id)}
              className={`flex-1 h-14 rounded-2xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all active:scale-[0.97] px-2 ${
                fav
                  ? "bg-accent-yellow/15 text-accent-yellow ring-1 ring-accent-yellow/30"
                  : "bg-white/5 text-white/80 hover:bg-white/10"
              }`}
            >
              <StarIcon size={20} filled={fav} className="flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium leading-none">
                {fav ? "已收藏" : "收藏"}
              </span>
            </button>

            {/* 切换分类 */}
            {category && (
              <Link
                href={`/category/${category.slug}`}
                className="flex-1 h-14 rounded-2xl bg-white/5 hover:bg-white/10 text-white/85 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all active:scale-[0.97] px-2"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="flex-shrink-0"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span className="text-xs sm:text-sm font-medium leading-none text-center">
                  全部短句
                </span>
              </Link>
            )}

            {/* 返回首页 */}
            <Link
              href="/"
              className="flex-1 h-14 rounded-2xl bg-white/5 hover:bg-white/10 text-white/85 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all active:scale-[0.97] px-2"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="flex-shrink-0"
              >
                <path d="M3 11l9-8 9 8" />
                <path d="M5 10v10h14V10" />
              </svg>
              <span className="text-xs sm:text-sm font-medium leading-none">
                首页
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
