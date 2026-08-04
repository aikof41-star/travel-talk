"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp, LANGUAGES } from "@/context/AppContext";
import { DashboardCard } from "@/components/DashboardCard";
import { IconByKey, SettingsIcon, MicIcon, ScanIcon, WaveIcon, GlobeIcon, SwapIcon } from "@/components/Icons";
import { CATEGORIES, QUICK_ACTIONS } from "@/data/categories";
import { getPhrasesByCategory } from "@/data/phrases";
import type { LanguageCode } from "@/types";

export default function HomePage() {
  const router = useRouter();
  const { sourceLang, targetLang, setTargetLang, setSourceLang, swapLangs, languages, favorites, history } = useApp();
  const [showLangPicker, setShowLangPicker] = useState(false);

  // 分类卡片数量 badge
  const getCategoryBadge = (slug: string) => {
    return `${getPhrasesByCategory(slug as any).length}`;
  };

  const handleQuickAction = (key: string) => {
    switch (key) {
      case "favorites":
        router.push("/favorites");
        break;
      case "languages":
        setShowLangPicker(true);
        break;
      case "history":
        router.push("/history");
        break;
      case "settings":
        router.push("/settings");
        break;
    }
  };

  // 在弹窗里快速切换源/目标语言
  const quickPickTarget = (code: LanguageCode) => {
    if (code === sourceLang) swapLangs();
    else setTargetLang(code);
    setShowLangPicker(false);
  };
  const quickPickSource = (code: LanguageCode) => {
    if (code === targetLang) swapLangs();
    else setSourceLang(code);
    setShowLangPicker(false);
  };

  return (
    <main className="min-h-screen w-full">
      <div className="max-w-md mx-auto px-5 pt-6 pb-40">
        {/* 顶部标题 + 右上角：设置 + Globe 语言切换（小图标 + 弹窗） */}
        <header className="flex items-start justify-between mb-7 fade-in">
          <div className="min-w-0 pr-3">
            <p className="text-xs text-white/40 tracking-[0.22em] mb-2">
              TRAVEL TALK · LIMITED EDITION
            </p>
            <h1 className="text-[26px] font-bold leading-tight text-white">
              Hi{" "}
              <span className="bg-gradient-to-r from-[#F472B6] via-[#A855F7] to-[#EAB308] bg-clip-text text-transparent">
                Aiko &amp; Lina～
              </span>
            </h1>
            <p className="mt-2 text-sm text-white/55 leading-relaxed break-words">
              选择场景，点击短句，即时与当地人沟通
            </p>
          </div>

          {/* 右上角：Globe（语言切换） + 设置 */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setShowLangPicker(true)}
              className="w-12 h-12 rounded-2xl glass hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center relative"
              aria-label="切换语言"
              title={`${LANGUAGES[sourceLang].nativeName} → ${LANGUAGES[targetLang].nativeName}`}
            >
              <span className="absolute -top-1 -left-1 text-[10px] leading-none filter drop-shadow">{LANGUAGES[sourceLang].flag}</span>
              <GlobeIcon size={22} className="text-white/85" />
              <span className="absolute -bottom-1 -right-1 text-[10px] leading-none filter drop-shadow">{LANGUAGES[targetLang].flag}</span>
            </button>
            <Link
              href="/settings"
              className="flex-shrink-0 w-12 h-12 rounded-2xl glass hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center"
              aria-label="设置"
            >
              <SettingsIcon size={22} className="text-white/80" />
            </Link>
          </div>
        </header>

        {/* 语言切换 Popover */}
        {showLangPicker && (
          <div
            className="fixed inset-0 z-40 fade-in"
            onClick={() => setShowLangPicker(false)}
          >
            <div className="absolute inset-0 bg-black/45 backdrop-blur-md">
              <div
                className="absolute left-1/2 -translate-x-1/2 top-24 w-[92%] max-w-sm rounded-[28px] glass-light p-3 shadow-2xl scale-in"
                onClick={(e) => e.stopPropagation()}
              >
                {/* 顶部当前语言对 */}
                <div className="px-2 pt-1 pb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="px-2.5 py-1.5 rounded-xl bg-white/5 ring-1 ring-white/10 inline-flex items-center gap-1.5">
                      <span>{LANGUAGES[sourceLang].flag}</span>
                      <span className="text-[13px] text-white/90 font-medium truncate max-w-[80px]">
                        {LANGUAGES[sourceLang].nativeName}
                      </span>
                    </div>
                    <button
                      onClick={swapLangs}
                      className="w-9 h-9 rounded-full bg-accent-purple/15 ring-1 ring-accent-purple/30 flex items-center justify-center text-white/85 active:scale-95 transition-all"
                      title="交换语言"
                    >
                      <SwapIcon size={16} />
                    </button>
                    <div className="px-2.5 py-1.5 rounded-xl bg-accent-purple/15 ring-1 ring-accent-purple/30 inline-flex items-center gap-1.5">
                      <span>{LANGUAGES[targetLang].flag}</span>
                      <span className="text-[13px] text-white/90 font-semibold truncate max-w-[80px]">
                        {LANGUAGES[targetLang].nativeName}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowLangPicker(false)}
                    className="w-9 h-9 rounded-xl bg-white/5 text-white/60 hover:bg-white/10 flex items-center justify-center flex-shrink-0"
                    aria-label="关闭"
                  >
                    ✕
                  </button>
                </div>

                {/* 目标语言（对方语言）—— 用户常用 */}
                <div className="px-2 pt-2 pb-1 text-[10px] text-white/40 tracking-[0.18em] uppercase flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-purple" />
                  对方说（点我立刻切换）
                </div>
                <div className="px-1 pb-3 grid grid-cols-2 gap-2">
                  {languages.map((code) => {
                    const active = code === targetLang;
                    return (
                      <button
                        key={`tgt-${code}`}
                        onClick={() => quickPickTarget(code)}
                        className={`flex items-center gap-2 p-2.5 rounded-2xl transition-all active:scale-[0.98] text-left ${
                          active
                            ? "bg-accent-purple/20 ring-2 ring-accent-purple/50"
                            : "bg-white/5 hover:bg-white/[0.08]"
                        }`}
                      >
                        <span className="text-xl flex-shrink-0">{LANGUAGES[code].flag}</span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-semibold text-white leading-tight break-words">
                            {LANGUAGES[code].nativeName}
                          </div>
                          <div className="text-[10px] text-white/45 mt-0.5 truncate">
                            {LANGUAGES[code].name}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mx-2 my-1 border-t border-white/5" />

                {/* 源语言（我会说） */}
                <div className="px-2 pt-2 pb-1 text-[10px] text-white/40 tracking-[0.18em] uppercase flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-blue" />
                  我说的语言
                </div>
                <div className="px-1 pb-2 grid grid-cols-2 gap-2">
                  {languages.map((code) => {
                    const active = code === sourceLang;
                    return (
                      <button
                        key={`src-${code}`}
                        onClick={() => quickPickSource(code)}
                        className={`flex items-center gap-2 p-2.5 rounded-2xl transition-all active:scale-[0.98] text-left ${
                          active
                            ? "bg-accent-blue/20 ring-2 ring-accent-blue/50"
                            : "bg-white/5 hover:bg-white/[0.08]"
                        }`}
                      >
                        <span className="text-xl flex-shrink-0">{LANGUAGES[code].flag}</span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-medium text-white leading-tight break-words">
                            {LANGUAGES[code].nativeName}
                          </div>
                          <div className="text-[10px] text-white/45 mt-0.5 truncate">
                            {LANGUAGES[code].name}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 【置顶 · 收藏 wide 全宽】 —— 用户要求「收藏放到最上面」 */}
        <section className="grid grid-cols-3 gap-3.5 mb-3.5 auto-rows-fr fade-in" style={{ animationDelay: "40ms" }}>
          <DashboardCard
            href="/favorites"
            icon={<IconByKey name={QUICK_ACTIONS[0].icon as any} size={26} />}
            title={QUICK_ACTIONS[0].title}
            subtitle={QUICK_ACTIONS[0].subtitle}
            gradient={QUICK_ACTIONS[0].gradient}
            size={QUICK_ACTIONS[0].size}
            shadowClass={QUICK_ACTIONS[0].shadowClass}
            badge={favorites.length > 0 ? `${favorites.length}` : undefined}
            showArrow
          />
        </section>

        {/* 主卡片网格 —— 3 列不规则 Masonry，同行高度统一 (auto-rows-fr) */}
        <section className="grid grid-cols-3 gap-3.5 mb-3.5 auto-rows-fr scale-in" style={{ animationDelay: "80ms" }}>
          {/* 交通出行 xl (col-span-2) + 餐厅用餐 md (col-span-1) —— 同一行等高 */}
          <DashboardCard
            href={`/category/${CATEGORIES[0].slug}`}
            icon={<IconByKey name={CATEGORIES[0].icon as any} />}
            title={CATEGORIES[0].title}
            subtitle={CATEGORIES[0].subtitle}
            gradient={CATEGORIES[0].gradient}
            size={CATEGORIES[0].size}
            shadowClass={CATEGORIES[0].shadowClass}
            badge={getCategoryBadge(CATEGORIES[0].slug)}
          />
          <DashboardCard
            href={`/category/${CATEGORIES[1].slug}`}
            icon={<IconByKey name={CATEGORIES[1].icon as any} />}
            title={CATEGORIES[1].title}
            subtitle={CATEGORIES[1].subtitle}
            gradient={CATEGORIES[1].gradient}
            size={CATEGORIES[1].size}
            shadowClass={CATEGORIES[1].shadowClass}
            badge={getCategoryBadge(CATEGORIES[1].slug)}
          />

          {/* 酒店住宿 sm + 购物付款 lg —— 同一行等高 */}
          <DashboardCard
            href={`/category/${CATEGORIES[2].slug}`}
            icon={<IconByKey name={CATEGORIES[2].icon as any} />}
            title={CATEGORIES[2].title}
            subtitle={CATEGORIES[2].subtitle}
            gradient={CATEGORIES[2].gradient}
            size={CATEGORIES[2].size}
            shadowClass={CATEGORIES[2].shadowClass}
            badge={getCategoryBadge(CATEGORIES[2].slug)}
          />
          <DashboardCard
            href={`/category/${CATEGORIES[3].slug}`}
            icon={<IconByKey name={CATEGORIES[3].icon as any} />}
            title={CATEGORIES[3].title}
            subtitle={CATEGORIES[3].subtitle}
            gradient={CATEGORIES[3].gradient}
            size={CATEGORIES[3].size}
            shadowClass={CATEGORIES[3].shadowClass}
            badge={getCategoryBadge(CATEGORIES[3].slug)}
          />

          {/* 紧急求助 lg + 日常交流 md —— 同一行等高 */}
          <DashboardCard
            href={`/category/${CATEGORIES[4].slug}`}
            icon={<IconByKey name={CATEGORIES[4].icon as any} />}
            title={CATEGORIES[4].title}
            subtitle={CATEGORIES[4].subtitle}
            gradient={CATEGORIES[4].gradient}
            size={CATEGORIES[4].size}
            shadowClass={CATEGORIES[4].shadowClass}
            badge={getCategoryBadge(CATEGORIES[4].slug)}
          />
          <DashboardCard
            href={`/category/${CATEGORIES[5].slug}`}
            icon={<IconByKey name={CATEGORIES[5].icon as any} />}
            title={CATEGORIES[5].title}
            subtitle={CATEGORIES[5].subtitle}
            gradient={CATEGORIES[5].gradient}
            size={CATEGORIES[5].size}
            shadowClass={CATEGORIES[5].shadowClass}
            badge={getCategoryBadge(CATEGORIES[5].slug)}
          />
        </section>

        {/* 快捷操作区：切换语言（弹窗） + 历史记录（各 50%） */}
        <section className="grid grid-cols-2 gap-3.5 mb-3.5 auto-rows-fr fade-in" style={{ animationDelay: "150ms" }}>
          {/* 切换语言 —— 点了触发弹窗（不再跳到 /languages 页） */}
          <DashboardCard
            href="/languages"
            onClick={(e) => {
              e.preventDefault();
              handleQuickAction("languages");
            }}
            icon={<IconByKey name={QUICK_ACTIONS[1].icon as any} size={26} />}
            title={QUICK_ACTIONS[1].title}
            subtitle={`${LANGUAGES[sourceLang].nativeName} → ${LANGUAGES[targetLang].nativeName}`}
            gradient={QUICK_ACTIONS[1].gradient}
            size={QUICK_ACTIONS[1].size}
            shadowClass={QUICK_ACTIONS[1].shadowClass}
            showArrow
          />
          {/* 历史记录 */}
          <DashboardCard
            href="/history"
            icon={<IconByKey name={QUICK_ACTIONS[2].icon as any} size={26} />}
            title={QUICK_ACTIONS[2].title}
            subtitle={history.length > 0 ? `最近使用 ${history.length} 条` : QUICK_ACTIONS[2].subtitle}
            gradient={QUICK_ACTIONS[2].gradient}
            size={QUICK_ACTIONS[2].size}
            shadowClass={QUICK_ACTIONS[2].shadowClass}
            showArrow
          />
        </section>

        {/* 空白占位 */}
        <div className="h-4" />
      </div>

      {/* 底部悬浮工具栏 */}
      <div className="fixed bottom-4 left-0 right-0 z-40 pointer-events-none pb-[env(safe-area-inset-bottom,0px)]">
        <div className="max-w-md mx-auto px-5 pointer-events-auto">
          <div className="relative w-full glass-light rounded-[28px] p-2 pl-4 flex items-center justify-between shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
            {/* 扫描翻译 */}
            <button
              disabled
              className="flex items-center gap-2 flex-1 py-3 px-2 rounded-2xl transition-all opacity-60 min-w-0"
            >
              <ScanIcon size={22} className="text-white/80 flex-shrink-0" />
              <span className="text-sm font-medium text-white/80 truncate">
                扫描翻译
              </span>
            </button>

            {/* 麦克风主按钮 */}
            <div className="relative mx-1.5 flex-shrink-0">
              {/* 外圈光晕 */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F472B6] via-[#A855F7] to-[#EAB308] blur-xl opacity-55 animate-pulse-slow" />
              <div className="relative w-[68px] h-[68px] -mt-8 rounded-full bg-gradient-to-br from-[#F472B6] via-[#A855F7] to-[#EAB308] ring-2 ring-white/20 shadow-[0_10px_40px_rgba(244,114,182,0.35)] flex items-center justify-center active:scale-95 transition-transform">
                {/* 内圈光效 */}
                <div className="absolute inset-1 rounded-full bg-gradient-to-br from-white/20 to-transparent" />
                <MicIcon size={30} className="relative text-white drop-shadow-lg" />
              </div>
            </div>

            {/* 语音输入 */}
            <button
              disabled
              className="flex items-center gap-2 flex-1 py-3 px-2 rounded-2xl transition-all justify-end opacity-60 min-w-0"
            >
              <span className="text-sm font-medium text-white/80 truncate">
                语音输入
              </span>
              <WaveIcon size={22} className="text-white/80 flex-shrink-0" />
            </button>
          </div>
          <div className="h-3" />
        </div>
      </div>
    </main>
  );
}
