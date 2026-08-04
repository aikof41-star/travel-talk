"use client";

import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { PhraseListItem } from "@/components/PhraseListItem";
import { CATEGORIES } from "@/data/categories";
import { getPhrasesByCategory } from "@/data/phrases";
import { useApp, LANGUAGES } from "@/context/AppContext";
import type { CategorySlug, CardGradient } from "@/types";
import { IconByKey, GlobeIcon, SwapIcon } from "@/components/Icons";
import Link from "next/link";

interface CategoryPageProps {
  params: { slug: string };
}

const GRADIENT_CLASS: Record<CardGradient, string> = {
  "purple-pink": "from-[#7C3AED]/20 to-[#EC4899]/20 ring-[#A855F7]/30",
  blue: "from-[#2563EB]/20 to-[#60A5FA]/20 ring-[#3B82F6]/30",
  "orange-yellow": "from-[#D97706]/20 to-[#FBBF24]/20 ring-[#F59E0B]/30",
  green: "from-[#16A34A]/20 to-[#4ADE80]/20 ring-[#22C55E]/30",
  purple: "from-[#6D28D9]/20 to-[#A78BFA]/20 ring-[#8B5CF6]/30",
  "red-orange": "from-[#DC2626]/20 to-[#FB923C]/20 ring-[#F97316]/30",
  dark: "from-[#1E293B]/20 to-[#0F172A]/20 ring-white/20",
  "purple-dark": "from-[#4C1D95]/20 to-[#1E1B4B]/20 ring-[#8B5CF6]/30",
  "cyan-dark": "from-[#0E7490]/20 to-[#155E75]/20 ring-[#06B6D4]/30",
  // —— 限量高级珠宝色（对应分类横幅半透明背景 ring）——
  "rose-gold": "from-[#F472B6]/20 to-[#F59E0B]/20 ring-[#FB7185]/30",
  "mint-ocean": "from-[#14B8A6]/20 to-[#0EA5E9]/20 ring-[#2DD4BF]/30",
  "amber-champagne": "from-[#F59E0B]/20 to-[#F97316]/20 ring-[#EAB308]/30",
  amethyst: "from-[#8B5CF6]/20 to-[#6366F1]/20 ring-[#A855F7]/30",
  "berry-rush": "from-[#E11D48]/20 to-[#F472B6]/20 ring-[#F43F5E]/30",
  "aurora-blue": "from-[#06B6D4]/20 to-[#8B5CF6]/20 ring-[#38BDF8]/30",
  "obsidian-gold": "from-[#0F172A]/20 to-[#422006]/20 ring-[#EAB308]/25",
  "midnight-violet": "from-[#312E81]/20 to-[#0F172A]/20 ring-[#8B5CF6]/30",
  "teal-lagoon": "from-[#0D9488]/20 to-[#164E63]/20 ring-[#0891B2]/30",
};

export default function CategoryPage({ params }: CategoryPageProps) {
  const slug = params.slug as CategorySlug;
  const category = CATEGORIES.find((c) => c.slug === slug);
  const { sourceLang, targetLang, swapLangs } = useApp();

  if (!category) {
    return notFound();
  }

  const phrases = getPhrasesByCategory(slug);

  return (
    <main className="min-h-screen w-full">
      <PageHeader
        title={category.title}
        subtitle={`${phrases.length} 句常用短语 · ${category.subtitle}`}
        backHref="/"
      />

      <div className="max-w-md mx-auto px-5 pt-4 pb-32">
        {/* 分类介绍横幅 */}
        <section
          className={`relative overflow-hidden rounded-3xl p-5 mb-6 bg-gradient-to-br ${
            GRADIENT_CLASS[category.gradient]
          } ring-1 backdrop-blur-xl fade-in`}
        >
          <div className="absolute inset-0 bg-ambient pointer-events-none opacity-60" />
          <div className="relative flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur flex items-center justify-center text-white flex-shrink-0">
              <IconByKey name={category.icon as any} size={30} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-white break-words">
                {category.title}
              </h2>
              <p className="mt-1 text-sm text-white/70 leading-relaxed break-words">
                点击任意短句即可进入大字展示模式，自动播放翻译语音。
              </p>
            </div>
          </div>
        </section>

        {/* 语言切换快捷条 */}
        <section className="mb-5 fade-in" style={{ animationDelay: "60ms" }}>
          <div className="flex items-center gap-3 glass rounded-2xl px-4 py-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-9 h-9 rounded-xl bg-white/5 ring-1 ring-white/10 flex items-center justify-center text-white/70 flex-shrink-0">
                <GlobeIcon size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-medium text-white leading-tight break-words">
                  <span className="mr-1">{LANGUAGES[sourceLang].flag}</span>
                  <span>{LANGUAGES[sourceLang].nativeName}</span>
                  <span className="mx-1.5 text-white/40">→</span>
                  <span className="mr-1">{LANGUAGES[targetLang].flag}</span>
                  <span>{LANGUAGES[targetLang].nativeName}</span>
                </div>
                <p className="text-[11px] text-white/45 mt-0.5 break-words">
                  展示页将按此语言对显示
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={swapLangs}
                className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 ring-1 ring-white/10 hover:bg-white/10 active:scale-95 transition-all text-white/70"
                title="交换语言"
              >
                <SwapIcon size={16} />
              </button>
              <Link
                href="/languages"
                className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 ring-1 ring-white/10 hover:bg-white/10 active:scale-95 transition-all text-white/70"
                title="切换语言"
              >
                <GlobeIcon size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* 短语列表 */}
        <section className="space-y-3">
          {phrases.map((phrase, i) => (
            <PhraseListItem key={phrase.id} phrase={phrase} index={i} />
          ))}
        </section>

        {phrases.length === 0 && (
          <div className="text-center py-16 text-white/40">
            <p className="text-sm">暂无短句</p>
          </div>
        )}
      </div>
    </main>
  );
}
