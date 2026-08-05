"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useApp, LANGUAGES } from "@/context/AppContext";
import {
  SettingsIcon,
  GlobeIcon,
  SwapIcon,
  StarIcon,
  PlusIcon,
  TrashIcon,
  IconByKey,
  PencilEditIcon,
  ShieldIcon,
} from "@/components/Icons";
import { CATEGORIES } from "@/data/categories";
import { getPhrasesByCategory } from "@/data/phrases";
import type { LanguageCode, Translation, Phrase, CardGradient } from "@/types";

// 限量高级渐变（完整 CSS gradient，与详情页用同一套）
const GRADIENT_CLASSES: Record<CardGradient, string> = {
  "purple-pink":
    "bg-gradient-to-br from-[#7C3AED] via-[#A855F7] to-[#EC4899]",
  blue: "bg-gradient-to-br from-[#2563EB] via-[#3B82F6] to-[#60A5FA]",
  "orange-yellow":
    "bg-gradient-to-br from-[#D97706] via-[#F59E0B] to-[#FBBF24]",
  green: "bg-gradient-to-br from-[#16A34A] via-[#22C55E] to-[#4ADE80]",
  purple:
    "bg-gradient-to-br from-[#6D28D9] via-[#8B5CF6] to-[#A78BFA]",
  "red-orange":
    "bg-gradient-to-br from-[#DC2626] via-[#F97316] to-[#FB923C]",
  dark: "bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E293B]",
  "purple-dark":
    "bg-gradient-to-br from-[#3B0764] via-[#4C1D95] to-[#1E1B4B]",
  "cyan-dark":
    "bg-gradient-to-br from-[#083344] via-[#0E7490] to-[#155E75]",
  "rose-gold":
    "bg-gradient-to-br from-[#F472B6] via-[#FB7185] to-[#F59E0B]",
  "mint-ocean":
    "bg-gradient-to-br from-[#14B8A6] via-[#2DD4BF] to-[#0EA5E9]",
  "amber-champagne":
    "bg-gradient-to-br from-[#F59E0B] via-[#EAB308] to-[#F97316]",
  amethyst:
    "bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#6366F1]",
  "berry-rush":
    "bg-gradient-to-br from-[#E11D48] via-[#F43F5E] to-[#F472B6]",
  "aurora-blue":
    "bg-gradient-to-br from-[#06B6D4] via-[#38BDF8] to-[#8B5CF6]",
  "obsidian-gold":
    "bg-gradient-to-br from-[#0F172A] via-[#1e293b] to-[#422006]",
  "midnight-violet":
    "bg-gradient-to-br from-[#312E81] via-[#4C1D95] to-[#0F172A]",
  "teal-lagoon":
    "bg-gradient-to-br from-[#0D9488] via-[#0891B2] to-[#164E63]",
};

// 内置短语如果没有指定 gradient，按分类映射一套限量色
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

export default function HomePage() {
  const {
    sourceLang,
    targetLang,
    setTargetLang,
    setSourceLang,
    swapLangs,
    languages,
    myPhrases,
    addCustomPhrase,
    updateCustomPhrase,
    removeCustomPhrase,
    toggleFavorite,
    isFavorite,
    getFavoriteLabel,
    setFavoriteLabel,
  } = useApp();

  const [showLangPicker, setShowLangPicker] = useState(false);

  // —— + 号主弹窗：选「添加自定义」or「从日常用语添加」 ——
  const [showAdd, setShowAdd] = useState(false);
  // —— 「从日常用语添加」子弹窗 ——
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryCategory, setLibraryCategory] = useState<string>(
    CATEGORIES[0].slug
  );

  // —— 自定义输入框表单 ——
  const [form, setForm] = useState<Partial<Translation>>({
    zh: "",
    en: "",
    ja: "",
    ko: "",
  });
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  // —— 删除自定义确认 ——
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // —— 编辑自定义短语：弹窗（编辑卡片标题/翻译 + 自动翻译空白） ——
  type EditState = {
    mode: "custom" | "fav"; // custom 短语 / 收藏的内置短语
    phraseId: string;
  } | null;
  const [editing, setEditing] = useState<EditState>(null);
  const [editForm, setEditForm] = useState<Partial<Translation>>({
    zh: "", en: "", ja: "", ko: "",
  });
  const [editLabel, setEditLabel] = useState<string>("");   // 收藏自定义标签名称
  const [editTranslating, setEditTranslating] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // 常用语列表
  const displayList = useMemo(() => myPhrases, [myPhrases]);

  // 弹窗打开时滚动锁
  useEffect(() => {
    const anyOpen = showAdd || showLibrary || showLangPicker || confirmDelete || editing;
    if (!anyOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showAdd, showLibrary, showLangPicker, confirmDelete, editing]);

  // 每次打开「添加自定义」子视图重置表单和loading
  useEffect(() => {
    if (showAdd) {
      setTranslateError(null);
      setTranslating(false);
    }
  }, [showAdd]);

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

  // 保存自定义（自动翻译未填语言）
  const saveCustom = async () => {
    const zh = (form.zh || "").trim();
    if (!zh) return;

    const emptyLangs: LanguageCode[] = (["en", "ja", "ko"] as const).filter(
      (l) => !(form[l] || "").trim()
    );
    const priority =
      targetLang !== "zh"
        ? [targetLang, ...emptyLangs.filter((l) => l !== targetLang)]
        : emptyLangs;

    let filled = { ...form };
    if (priority.length > 0) {
      setTranslating(true);
      setTranslateError(null);
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: zh, from: "zh", to: priority }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as {
          ok: boolean;
          translations?: Partial<Record<LanguageCode, string>>;
          error?: string;
        };
        if (data.translations) {
          for (const l of priority) {
            const v = (data.translations[l] || "").trim();
            if (v && !(filled[l] || "").trim()) {
              filled[l] = v;
            }
          }
          setForm((prev) => ({
            ...prev,
            ...(Object.fromEntries(
              Object.entries(filled).filter(([k]) =>
                ["en", "ja", "ko"].includes(k) &&
                !(prev[k as LanguageCode] || "").trim()
              )
            ) as Partial<Translation>),
          }));
        }
        if (!data.ok && data.error) {
          setTranslateError(
            `自动翻译未完全成功：${data.error}，可稍后手动补充`
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setTranslateError(
          `网络异常，自动翻译暂不可用（${msg}）；已保存中文，译文可稍后手动补`
        );
      } finally {
        setTranslating(false);
      }
    }

    addCustomPhrase({
      zh,
      en: filled.en?.trim() || undefined,
      ja: filled.ja?.trim() || undefined,
      ko: filled.ko?.trim() || undefined,
    });
    setForm({ zh: "", en: "", ja: "", ko: "" });
    setShowAdd(false);
  };

  // 从日常用语库一键收藏
  const toggleLibFavorite = (phraseId: string) => {
    toggleFavorite(phraseId);
  };

  // —— 编辑（自定义短语 / 收藏名称）通用逻辑 ——
  const startEditing = (p: Phrase) => {
    if (!p) return;
    const mode: "custom" | "fav" = p.builtIn ? "fav" : "custom";
    const savedLabel = getFavoriteLabel(p.id);
    if (mode === "custom") {
      setEditForm({
        zh: p.translations.zh || "",
        en: p.translations.en || "",
        ja: p.translations.ja || "",
        ko: p.translations.ko || "",
      });
    } else {
      // 收藏的内置短语：只编辑"自定义名称"，翻译用内置占位只读（这里保留表单以复用UI，翻译字段 disabled）
      setEditForm({
        zh: p.translations.zh || "",
        en: p.translations.en || "",
        ja: p.translations.ja || "",
        ko: p.translations.ko || "",
      });
    }
    setEditLabel(savedLabel || "");
    setEditError(null);
    setEditTranslating(false);
    setEditing({ mode, phraseId: p.id });
  };

  // 编辑态的自动翻译（只针对自定义模式）：用户改中文时，空语言自动补
  const runTranslateForEdit = async (zhText: string) => {
    const zh = zhText.trim();
    if (!zh) return;
    const emptyLangs: LanguageCode[] = (["en", "ja", "ko"] as const).filter(
      (l) => !(editForm[l] || "").trim()
    );
    if (emptyLangs.length === 0) return;
    setEditTranslating(true);
    setEditError(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: zh, from: "zh", to: emptyLangs }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        translations?: Partial<Record<LanguageCode, string>>;
        error?: string;
      };
      if (data.translations) {
        setEditForm((prev) => {
          const next = { ...prev };
          for (const l of emptyLangs) {
            if ((prev[l] || "").trim()) continue;
            const v = (data.translations?.[l] || "").trim();
            if (v) next[l] = v;
          }
          return next;
        });
      }
      if (!data.ok && data.error) {
        setEditError(`自动翻译未完全成功：${data.error}，可稍后手动补充`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setEditError(`网络异常，自动翻译暂不可用（${msg}）`);
    } finally {
      setEditTranslating(false);
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    if (editing.mode === "custom") {
      const zh = (editForm.zh || "").trim();
      if (!zh) {
        setEditError("中文（标题）不能为空");
        return;
      }
      // 若其他语言有空位，再走一次翻译补全（让用户体验更稳）
      const empties = (["en", "ja", "ko"] as const).filter(
        (l) => !(editForm[l] || "").trim()
      );
      let fill: Partial<Translation> = {};
      if (empties.length > 0) {
        setEditTranslating(true);
        setEditError(null);
        try {
          const res = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: zh, from: "zh", to: empties }),
          });
          const data = (await res.json()) as {
            ok: boolean;
            translations?: Partial<Record<LanguageCode, string>>;
            error?: string;
          };
          if (data.translations) {
            for (const l of empties) {
              const v = (data.translations[l] || "").trim();
              if (v) fill[l] = v;
            }
          }
          if (!data.ok && data.error && Object.keys(fill).length === 0) {
            setEditError(`自动翻译未成功：${data.error}（可手动补充再保存）`);
            setEditTranslating(false);
            return;
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (Object.keys(fill).length === 0) {
            setEditError(`自动翻译暂不可用（${msg}）（可手动补充再保存）`);
            setEditTranslating(false);
            return;
          }
        } finally {
          setEditTranslating(false);
        }
      }
      updateCustomPhrase(editing.phraseId, {
        zh,
        en: (editForm.en || fill.en || "").trim() || undefined,
        ja: (editForm.ja || fill.ja || "").trim() || undefined,
        ko: (editForm.ko || fill.ko || "").trim() || undefined,
      });
    }
    // 无论是 custom / fav 都可以保存"收藏自定义标签名"
    setFavoriteLabel(editing.phraseId, editLabel.trim() || null);
    setEditing(null);
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-dark-900">
      {/* 动态极光背景层（从素色 → 极光 + 光斑） */}
      <div className="pointer-events-none fixed inset-0 -z-0">
        {/* 基础深色渐变 */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#0B1220_0%,_#05070E_55%,_#020308_100%)]" />
        {/* 极光大色块 */}
        <div className="absolute -top-32 -left-24 w-[140%] h-[520px] opacity-70 blur-3xl mix-blend-screen animate-aurora-slow"
          style={{
            backgroundImage:
              "radial-gradient(38% 60% at 20% 45%, rgba(99,102,241,0.55), transparent 60%), radial-gradient(30% 55% at 55% 30%, rgba(236,72,153,0.45), transparent 62%), radial-gradient(32% 60% at 85% 55%, rgba(34,211,238,0.40), transparent 62%)",
          }}
        />
        <div className="absolute top-[38%] -right-24 w-[90%] h-[420px] opacity-60 blur-3xl mix-blend-screen animate-aurora-mid"
          style={{
            backgroundImage:
              "radial-gradient(35% 55% at 30% 40%, rgba(168,85,247,0.45), transparent 62%), radial-gradient(30% 55% at 70% 55%, rgba(16,185,129,0.35), transparent 62%)",
          }}
        />
        {/* 暗角压边 + 轻微噪点 */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_45%,_rgba(0,0,0,0.55)_100%)]" />
        <div className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
          }}
        />
      </div>

      <div className="relative z-10 max-w-md mx-auto px-5 pt-6 pb-32">
        {/* 顶部：标题 + 语言切换 + 设置 */}
        <header className="flex items-start justify-between mb-6 fade-in">
          <div className="min-w-0 pr-3">
            <p className="text-xs text-white/40 tracking-[0.22em] mb-2">
              TRAVEL TALK · LIMITED EDITION
            </p>
            <h1
              className="text-[28px] font-extrabold leading-[1.08] tracking-tight break-words"
              style={{
                backgroundImage:
                  "linear-gradient(110deg, #ffffff 0%, #c7d2fe 35%, #f5d0fe 60%, #a5f3fc 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                WebkitTextFillColor: "transparent",
                filter: "drop-shadow(0 1px 12px rgba(129,140,248,0.25))",
              }}
            >
              Hi Aiko &amp; Lina~
            </h1>
            <p className="mt-2 text-[14px] font-medium text-white/65 leading-relaxed break-words">
              旅行沟通，一触即达。
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] backdrop-blur-xl px-3 py-1 text-[11px] text-white/70 shadow-[0_1px_0_rgba(255,255,255,0.08)_inset]">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-indigo-400 to-fuchsia-400 shadow-[0_0_8px_rgba(168,85,247,0.7)]" />
              {displayList.length > 0
                ? `自定义 ${displayList.filter((p) => !p.builtIn).length} 句 · 收藏 ${displayList.filter((p) => p.builtIn).length} 句`
                : "点左上角 ➕ 添加自定义，或从日常用语中一键添加"}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setShowLangPicker(true)}
              className="w-12 h-12 rounded-2xl glass hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center relative"
              aria-label="切换语言"
              title={`${LANGUAGES[sourceLang].nativeName} → ${LANGUAGES[targetLang].nativeName}`}
            >
              <span className="absolute -top-1 -left-1 text-[10px] leading-none filter drop-shadow">
                {LANGUAGES[sourceLang].flag}
              </span>
              <GlobeIcon size={22} className="text-white/85" />
              <span className="absolute -bottom-1 -right-1 text-[10px] leading-none filter drop-shadow">
                {LANGUAGES[targetLang].flag}
              </span>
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

        {/* 2 列等大方块网格：左上角第一格永远是 + 号 */}
        <section className="grid grid-cols-2 gap-3.5">
          {/* 1. 左上角：＋ 按钮 —— 点击弹出选择弹窗 */}
          <button
            onClick={() => setShowAdd(true)}
            className="group relative aspect-square w-full overflow-hidden rounded-[36px] transition-all duration-300 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 fade-in"
            style={{ animationDelay: "0ms" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#312E81] via-[#4C1D95] to-[#0F172A] ring-1 ring-white/15" />
            <div
              className="absolute inset-0 opacity-60 mix-blend-screen"
              style={{
                backgroundImage:
                  "radial-gradient(60% 60% at 70% 30%, rgba(99,102,241,0.55), transparent 60%), radial-gradient(50% 50% at 30% 80%, rgba(236,72,153,0.35), transparent 60%)",
              }}
            />
            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent rounded-t-[36px] pointer-events-none" />
            <div className="relative z-10 h-full w-full flex flex-col items-center justify-center gap-2.5 text-white px-4">
              <div className="w-[54px] h-[54px] rounded-[22px] bg-white/12 backdrop-blur ring-1 ring-white/25 flex items-center justify-center shadow-inner">
                <PlusIcon size={30} className="text-white drop-shadow-md" strokeWidth={2} />
              </div>
              <div className="text-center">
                <p className="text-[15px] font-semibold leading-tight">添加</p>
                <p className="mt-1 text-[11px] text-white/70 leading-snug">
                  自定义 / 日常用语
                </p>
              </div>
            </div>
          </button>

          {/* 2. 之后的格子：我的常用语卡片 */}
          {displayList.map((phrase, i) => {
            const grad = resolveGradient(phrase);
            const favLabel = getFavoriteLabel(phrase.id);
            const displayTitle = favLabel || phrase.translations.zh;
            return (
              <div
                key={phrase.id}
                className="relative aspect-square w-full fade-in"
                style={{ animationDelay: `${(i + 1) * 50}ms` }}
              >
                <Link
                  href={`/phrase/${phrase.id}`}
                  className="block w-full h-full rounded-[36px] overflow-hidden ring-1 ring-white/10 active:scale-[0.97] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  <div className={`relative w-full h-full ${GRADIENT_CLASSES[grad]}`}>
                    <div
                      className="absolute inset-0 opacity-60 mix-blend-screen pointer-events-none"
                      style={{
                        backgroundImage:
                          "radial-gradient(55% 55% at 20% 20%, rgba(255,255,255,0.35), transparent 60%), radial-gradient(55% 55% at 80% 85%, rgba(0,0,0,0.35), transparent 60%)",
                      }}
                    />
                    <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent rounded-t-[36px] pointer-events-none" />
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                      {!phrase.builtIn && (
                        <span className="px-1.5 py-0.5 rounded-full bg-black/25 backdrop-blur-md ring-1 ring-white/15 text-[10px] text-white/90 font-medium">
                          自定义
                        </span>
                      )}
                      {phrase.builtIn && (
                        <span className="px-1.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/20 text-[10px] text-white/90 font-medium">
                          收藏
                        </span>
                      )}
                    </div>
                    {/* 编辑入口：内置=改名称/取消收藏；自定义=改翻译/删除 */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        startEditing(phrase);
                      }}
                      className="absolute top-3 left-3 z-20 w-8 h-8 rounded-2xl bg-black/25 backdrop-blur-md ring-1 ring-white/15 hover:bg-black/50 active:scale-90 transition-all flex items-center justify-center text-white/85"
                      aria-label="编辑该卡片"
                      title="编辑"
                    >
                      <PencilEditIcon size={14} />
                    </button>
                    <div className="relative z-10 h-full w-full flex items-center justify-center px-4">
                      <div className="text-center">
                        <p className="text-[13px] text-white/75 mb-1 leading-snug break-words line-clamp-1">
                          {favLabel ? "🏷️ " : `${LANGUAGES["zh"].flag} `}
                          {displayTitle}
                        </p>
                        <p className="text-[17px] font-semibold text-white leading-snug break-words line-clamp-3 drop-shadow-sm">
                          {displayTitle}
                        </p>
                        {favLabel && (
                          <p className="mt-1 text-[11px] text-white/70 leading-snug break-words line-clamp-2">
                            {LANGUAGES["zh"].flag} {phrase.translations.zh}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>

                {/* 删除按钮：仅自定义显示 */}
                {!phrase.builtIn && (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setConfirmDelete(phrase.id);
                    }}
                    className="absolute bottom-2.5 right-2.5 z-20 w-8 h-8 rounded-2xl bg-black/30 backdrop-blur-md ring-1 ring-white/15 hover:bg-black/50 active:scale-90 transition-all flex items-center justify-center text-white/80"
                    aria-label="删除该常用语"
                    title="删除"
                  >
                    <TrashIcon size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </section>

        {/* 空状态引导 */}
        {displayList.length === 0 && (
          <div className="mt-8 text-center fade-in" style={{ animationDelay: "150ms" }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 ring-1 ring-white/10 text-[11px] text-white/55">
              <StarIcon size={12} /> 点左上角 ➕ 开始添加你的第一句
            </div>
          </div>
        )}
      </div>

      {/* ================= 语言切换 Popover ================= */}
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

      {/* ================= + 号主弹窗：选择添加方式 ================= */}
      {showAdd && !showLibrary && (
        <div
          className="fixed inset-0 z-50 fade-in pb-[env(safe-area-inset-bottom,0px)]"
          onClick={() => setShowAdd(false)}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-md" />
          <div className="absolute inset-x-0 bottom-0 sm:inset-0 sm:flex sm:items-center sm:justify-center">
            <div
              className="relative w-full sm:w-[92%] sm:max-w-md sm:rounded-[32px] rounded-t-[32px] glass-light p-5 pt-4 shadow-2xl scale-in mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-[18px] bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] flex items-center justify-center ring-1 ring-white/15">
                    <PlusIcon size={22} className="text-white" strokeWidth={2.2} />
                  </div>
                  <div>
                    <h3 className="text-[17px] font-semibold text-white leading-tight">
                      添加到我的常用语
                    </h3>
                    <p className="text-[11px] text-white/55 mt-0.5 leading-snug">
                      选一种方式开始添加：自己写，或从日常用语中挑
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAdd(false)}
                  className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 flex items-center justify-center"
                  aria-label="关闭"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {/* A. 添加自定义 */}
                <button
                  onClick={() => setShowLibrary(false)}
                  className="w-full text-left rounded-[28px] overflow-hidden relative group active:scale-[0.98] transition-all"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#312E81] via-[#4C1D95] to-[#0F172A] ring-1 ring-white/15" />
                  <div
                    className="absolute inset-0 opacity-60 mix-blend-screen"
                    style={{
                      backgroundImage:
                        "radial-gradient(60% 60% at 70% 30%, rgba(99,102,241,0.55), transparent 60%), radial-gradient(50% 50% at 30% 80%, rgba(236,72,153,0.35), transparent 60%)",
                    }}
                  />
                  <div className="relative z-10 flex items-center gap-4 p-4">
                    <div className="w-14 h-14 rounded-[22px] bg-white/12 backdrop-blur ring-1 ring-white/25 flex items-center justify-center flex-shrink-0">
                      <PlusIcon size={26} className="text-white drop-shadow-md" strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0 flex-1 text-white">
                      <p className="text-[16px] font-semibold leading-tight">
                        添加自定义
                      </p>
                      <p className="mt-1 text-[12px] text-white/70 leading-snug break-words">
                        输入中文，自动生成英/日/韩字幕
                      </p>
                    </div>
                  </div>
                </button>

                {/* B. 从日常用语添加（6 大分类入口） */}
                <button
                  onClick={() => setShowLibrary(true)}
                  className="w-full text-left rounded-[28px] overflow-hidden relative group active:scale-[0.98] transition-all"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-[#06B6D4] via-[#38BDF8] to-[#8B5CF6] ring-1 ring-white/15" />
                  <div
                    className="absolute inset-0 opacity-55 mix-blend-screen"
                    style={{
                      backgroundImage:
                        "radial-gradient(60% 60% at 20% 20%, rgba(255,255,255,0.35), transparent 60%)",
                    }}
                  />
                  <div className="relative z-10 flex items-center gap-4 p-4">
                    <div className="w-14 h-14 rounded-[22px] bg-white/12 backdrop-blur ring-1 ring-white/25 flex items-center justify-center flex-shrink-0">
                      <StarIcon size={26} className="text-white drop-shadow-md" filled />
                    </div>
                    <div className="min-w-0 flex-1 text-white">
                      <p className="text-[16px] font-semibold leading-tight">
                        从日常用语添加
                      </p>
                      <p className="mt-1 text-[12px] text-white/85 leading-snug break-words">
                        交通 · 餐厅 · 酒店 · 购物 · 紧急 · 日常 6 大类，一键收藏
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              {/* 快速添加自定义：只保留 1 个中文输入框，其他语言自动翻译补齐 */}
              <div className="mt-5 pt-4 border-t border-white/5">
                <h4 className="text-[13px] font-semibold text-white/85 mb-3 flex items-center gap-2">
                  <PlusIcon size={14} className="text-accent-purple" strokeWidth={2.4} />
                  快速添加自定义
                </h4>

                <div className="space-y-3">
                  {/* 仅 1 个中文输入框，其他语言在保存时自动翻译 */}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-white/60 font-semibold flex items-center gap-1.5 pointer-events-none">
                      <span className="text-base">{LANGUAGES["zh"].flag}</span>
                      <span className="hidden sm:inline">中文</span>
                      <span className="text-accent-pink">*</span>
                    </span>
                    <input
                      autoFocus
                      value={(form.zh as string) || ""}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, zh: e.target.value, en: "", ja: "", ko: "" }))
                      }
                      placeholder="输入中文，例如：这附近哪里可以换钱？"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (form.zh || "").trim() && !translating) {
                          e.preventDefault();
                          saveCustom();
                        }
                      }}
                      className="w-full h-[54px] rounded-2xl bg-black/35 ring-1 ring-white/12 focus:ring-accent-purple/55 text-white placeholder:text-white/30 placeholder:font-normal outline-none transition-all text-[15px] pl-[92px] pr-3 shadow-inner"
                    />
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-accent-purple/[0.08] to-accent-cyan/[0.06] border border-white/10 px-3.5 py-2.5 text-[12px] text-white/60 leading-snug inline-flex items-start gap-2 w-full">
                    <svg
                      className="flex-shrink-0 mt-0.5 text-accent-purple"
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 18h.01M12 10v5M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
                    </svg>
                    <span>
                      保存后会自动翻译成「
                      <span className="text-white/90 font-medium">{LANGUAGES[targetLang].flag} {LANGUAGES[targetLang].nativeName}</span>
                      」等字幕，生成一张卡片到首页。
                    </span>
                  </div>
                </div>

                {translateError && (
                  <div className="mt-3 px-3 py-2 rounded-2xl bg-amber-400/10 border border-amber-300/30 text-[12px] text-amber-200/95 leading-snug">
                    {translateError}
                  </div>
                )}

                <div className="mt-5 flex items-center gap-2">
                  <button
                    onClick={() => setShowAdd(false)}
                    disabled={translating}
                    className="flex-1 h-12 rounded-2xl bg-white/5 hover:bg-white/[0.08] text-white/75 text-sm font-medium transition-all disabled:opacity-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={saveCustom}
                    disabled={translating || !(form.zh || "").trim()}
                    className="flex-[1.3] h-12 rounded-2xl bg-gradient-to-br from-[#F472B6] via-[#A855F7] to-[#06B6D4] text-white text-sm font-semibold shadow-[0_10px_40px_rgba(168,85,247,0.35)] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center gap-2"
                  >
                    {translating ? (
                      <>
                        <svg className="animate-spin -ml-0.5 h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
                          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                        </svg>
                        正在生成翻译字幕…
                      </>
                    ) : (
                      "保存并生成按钮"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 从日常用语添加（子弹窗） ================= */}
      {showAdd && showLibrary && (
        <div
          className="fixed inset-0 z-50 fade-in pb-[env(safe-area-inset-bottom,0px)]"
          onClick={() => {
            setShowLibrary(false);
            setShowAdd(false);
          }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />
          <div className="absolute inset-x-0 bottom-0 sm:inset-0 sm:flex sm:items-center sm:justify-center">
            <div
              className="relative w-full h-[88vh] sm:h-[82vh] sm:w-[94%] sm:max-w-lg sm:rounded-[32px] rounded-t-[32px] glass-light p-4 pt-3 shadow-2xl scale-in mx-auto flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 顶栏 */}
              <div className="flex items-center justify-between mb-3 flex-shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    onClick={() => setShowLibrary(false)}
                    className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 flex items-center justify-center flex-shrink-0"
                    aria-label="返回"
                  >
                    ←
                  </button>
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-semibold text-white leading-tight">
                      日常用语库
                    </h3>
                    <p className="text-[11px] text-white/55 mt-0.5 leading-snug truncate">
                      点 ⭕️ 添加 · 再点 ⭐️ 取消，自动同步到首页
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowLibrary(false);
                    setShowAdd(false);
                  }}
                  className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 flex items-center justify-center flex-shrink-0"
                  aria-label="关闭"
                >
                  ✕
                </button>
              </div>

              {/* 分类 Tab：横向可滚 */}
              <div className="flex-shrink-0 -mx-1 px-1 overflow-x-auto no-scrollbar mb-3">
                <div className="flex items-center gap-2 min-w-max">
                  {CATEGORIES.map((cat) => {
                    const active = cat.slug === libraryCategory;
                    const grad =
                      GRADIENT_CLASSES[(cat as any).gradient as CardGradient] ??
                      GRADIENT_CLASSES.amethyst;
                    const count = getPhrasesByCategory(cat.slug as any).length;
                    return (
                      <button
                        key={cat.slug}
                        onClick={() => setLibraryCategory(cat.slug)}
                        className={`relative rounded-[20px] px-3.5 py-2 flex items-center gap-2 active:scale-[0.97] transition-all ${
                          active ? "ring-2 ring-white/60" : "ring-1 ring-white/10"
                        }`}
                      >
                        {active && (
                          <div className={`absolute inset-0 ${grad} opacity-95 rounded-[20px]`} />
                        )}
                        {!active && (
                          <div className="absolute inset-0 bg-white/[0.06] rounded-[20px]" />
                        )}
                        <span className="relative z-10">
                          <IconByKey name={cat.icon as any} size={18} />
                        </span>
                        <span className="relative z-10 text-[13px] font-medium text-white whitespace-nowrap">
                          {cat.title}
                        </span>
                        <span className="relative z-10 text-[10px] font-semibold text-white/85 px-1.5 py-0.5 rounded-full bg-black/25 ring-1 ring-white/10">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 卡片列表：可滚动 */}
              <div className="flex-1 overflow-y-auto pr-1 -mr-1">
                <div className="grid grid-cols-1 gap-2.5 pb-3">
                  {getPhrasesByCategory(libraryCategory as any).map((p) => {
                    const fav = isFavorite(p.id);
                    const grad = resolveGradient(p);
                    return (
                      <div
                        key={p.id}
                        className={`relative w-full rounded-[26px] overflow-hidden ring-1 ring-white/10 transition-all ${
                          fav ? "ring-2 ring-white/50" : ""
                        }`}
                      >
                        <div className={`relative w-full ${GRADIENT_CLASSES[grad]}`}>
                          <div
                            className="absolute inset-0 opacity-55 mix-blend-screen pointer-events-none"
                            style={{
                              backgroundImage:
                                "radial-gradient(60% 60% at 20% 20%, rgba(255,255,255,0.28), transparent 60%)",
                            }}
                          />
                          <div className="relative z-10 flex items-center gap-3 p-3.5 pr-3">
                            <button
                              onClick={() => toggleLibFavorite(p.id)}
                              className={`flex-shrink-0 w-11 h-11 rounded-[20px] flex items-center justify-center transition-all active:scale-90 ${
                                fav
                                  ? "bg-black/35 ring-1 ring-white/25 text-white"
                                  : "bg-white/10 ring-1 ring-white/15 text-white/80 hover:bg-white/20"
                              }`}
                              aria-label={fav ? "从我的常用语移除" : "添加到我的常用语"}
                              title={fav ? "已添加 · 点击取消" : "点击添加到我的常用语"}
                            >
                              {fav ? (
                                <StarIcon size={18} filled />
                              ) : (
                                <StarIcon size={18} />
                              )}
                            </button>
                            <Link
                              href={`/phrase/${p.id}`}
                              onClick={() => {
                                setShowLibrary(false);
                                setShowAdd(false);
                              }}
                              className="min-w-0 flex-1 text-white"
                            >
                              <p className="text-[12px] text-white/70 leading-snug line-clamp-1">
                                {LANGUAGES["zh"].flag} {p.translations.zh}
                              </p>
                              <p className="mt-1 text-[15px] font-semibold leading-snug line-clamp-2 break-words">
                                {p.translations.zh}
                              </p>
                              <p className="mt-1.5 text-[11px] text-white/75 leading-snug line-clamp-1 break-words">
                                {targetLang !== "zh" &&
                                (p.translations as any)[targetLang]
                                  ? `${LANGUAGES[targetLang].flag} ${(p.translations as any)[targetLang]}`
                                  : `English · ${p.translations.en || "—"}`}
                              </p>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 底部关闭条 */}
              <div className="flex-shrink-0 mt-2 pt-3 border-t border-white/5 flex items-center gap-2">
                <div className="min-w-0 flex-1 text-[11px] text-white/55 leading-snug truncate">
                  已添加 {myPhrases.filter((p) => p.builtIn).length} 条内置 ·{" "}
                  {myPhrases.filter((p) => !p.builtIn).length} 条自定义
                </div>
                <button
                  onClick={() => {
                    setShowLibrary(false);
                    setShowAdd(false);
                  }}
                  className="h-11 px-5 rounded-2xl bg-white/5 hover:bg-white/[0.08] text-white/80 text-sm font-medium transition-all"
                >
                  完成
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 编辑弹窗：自定义短语 + 收藏改名 + 取消收藏/删除 ================= */}
      {editing && (() => {
        const phrase = myPhrases.find((p) => p.id === editing.phraseId);
        if (!phrase) return null;
        const isCustom = editing.mode === "custom";
        return (
          <div
            className="fixed inset-0 z-50 fade-in"
            onClick={() => setEditing(null)}
          >
            <div className="absolute inset-0 bg-black/55 backdrop-blur-md" />
            <div className="absolute inset-0 flex items-center justify-center px-5 py-6">
              <div
                className="w-full max-w-md rounded-[32px] glass-light p-5 shadow-2xl scale-in max-h-[92vh] overflow-y-auto no-scrollbar"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <h3 className="text-[17px] font-semibold text-white leading-tight">
                    {isCustom ? "编辑我的常用语" : "编辑收藏名称"}
                  </h3>
                  <button
                    onClick={() => setEditing(null)}
                    className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 text-white/65 flex items-center justify-center flex-shrink-0"
                    aria-label="关闭"
                  >
                    ✕
                  </button>
                </div>

                {/* 收藏标签名称（内置/自定义都可以改） */}
                <div className="mb-4">
                  <label className="block text-[12px] text-white/60 mb-1.5 pl-1">
                    🏷️ 卡片自定义名称（可选，方便快速识别）
                  </label>
                  <input
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value)}
                    placeholder="例如：东京酒店、请送我去机场、买 JR 通票"
                    className="w-full h-12 rounded-2xl bg-dark-900/60 ring-1 ring-white/10 focus:ring-2 focus:ring-accent-purple/60 px-4 text-[14px] text-white placeholder-white/30 outline-none transition-all"
                  />
                </div>

                {/* 翻译表单 */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-[12px] text-white/60 mb-1.5 pl-1">
                      🇨🇳 中文（标题 / 原文）{!isCustom ? " · 内置不可改" : ""}
                    </label>
                    <input
                      value={editForm.zh || ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        setEditForm((p) => ({ ...p, zh: v }));
                        if (isCustom) {
                          // 防抖：稍后自动翻译
                          clearTimeout((window as any).__editDebounce as number);
                          (window as any).__editDebounce = window.setTimeout(
                            () => runTranslateForEdit(v),
                            650
                          );
                        }
                      }}
                      disabled={!isCustom}
                      className="w-full h-12 rounded-2xl bg-dark-900/60 ring-1 ring-white/10 focus:ring-2 focus:ring-accent-purple/60 px-4 text-[14px] text-white placeholder-white/30 outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>

                  {(["en", "ja", "ko"] as const).map((l) => (
                    <div key={l}>
                      <label className="block text-[12px] text-white/60 mb-1.5 pl-1">
                        {LANGUAGES[l].flag} {LANGUAGES[l].nativeName}
                        {!isCustom ? " · 内置不可改" : ""}
                        {editTranslating && !isCustom ? "" : null}
                      </label>
                      <input
                        value={editForm[l] || ""}
                        onChange={(e) =>
                          setEditForm((p) => ({
                            ...p,
                            [l]: e.target.value,
                          }))
                        }
                        disabled={!isCustom}
                        placeholder={
                          isCustom
                            ? `${LANGUAGES[l].nativeName}翻译（留空会自动翻译）`
                            : ""
                        }
                        className="w-full h-12 rounded-2xl bg-dark-900/60 ring-1 ring-white/10 focus:ring-2 focus:ring-accent-purple/60 px-4 text-[14px] text-white placeholder-white/30 outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                      />
                    </div>
                  ))}
                </div>

                {editError && (
                  <div className="mt-4 px-3 py-2.5 rounded-2xl bg-red-500/10 ring-1 ring-red-500/30 text-[12px] text-red-200/90 leading-relaxed break-words">
                    {editError}
                  </div>
                )}
                {editTranslating && (
                  <div className="mt-3 text-[12px] text-white/50 flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full border-2 border-white/30 border-t-white/80 animate-spin" />
                    正在自动翻译…
                  </div>
                )}

                {/* 危险按钮区 */}
                <div className="mt-5 grid grid-cols-2 gap-2">
                  {phrase.builtIn ? (
                    <button
                      onClick={() => {
                        toggleFavorite(phrase.id); // 内置：从收藏里移除
                        setEditing(null);
                      }}
                      className="h-12 rounded-2xl bg-white/5 hover:bg-red-500/10 ring-1 ring-white/10 hover:ring-red-500/30 text-white/75 hover:text-red-200 text-sm font-medium transition-all"
                    >
                      取消收藏
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        removeCustomPhrase(phrase.id);
                        setEditing(null);
                      }}
                      className="h-12 rounded-2xl bg-white/5 hover:bg-red-500/10 ring-1 ring-white/10 hover:ring-red-500/30 text-white/75 hover:text-red-200 text-sm font-medium transition-all"
                    >
                      删除卡片
                    </button>
                  )}
                  <button
                    onClick={saveEdit}
                    disabled={editTranslating}
                    className="h-12 rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#A855F7] to-[#EC4899] text-white text-sm font-semibold active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    保存修改
                  </button>
                </div>

                {/* 安全提示 */}
                <div className="mt-4 flex items-start gap-2 px-3 py-2.5 rounded-2xl bg-accent-blue/5 ring-1 ring-accent-blue/20">
                  <ShieldIcon size={16} className="mt-0.5 text-accent-blue flex-shrink-0" />
                  <p className="text-[11px] text-white/60 leading-relaxed break-words">
                    所有数据保存在本机浏览器，不会上传；切换设备前建议手动备份。
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ================= 删除确认弹窗 ================= */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 fade-in"
          onClick={() => setConfirmDelete(null)}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-md" />
          <div className="absolute inset-0 flex items-center justify-center px-6">
            <div
              className="w-full max-w-sm rounded-[28px] glass-light p-5 shadow-2xl scale-in"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-[17px] font-semibold text-white leading-tight mb-2">
                删除这个常用语？
              </h3>
              <p className="text-[13px] text-white/60 leading-relaxed break-words">
                这是你的自定义卡片（
                {myPhrases
                  .find((p) => p.id === confirmDelete)
                  ?.translations.zh.slice(0, 14) || ""}
                {(myPhrases.find((p) => p.id === confirmDelete)?.translations.zh
                  .length || 0) > 14
                  ? "…"
                  : ""}
                ），删除后需要重新添加。
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="h-12 rounded-2xl bg-white/5 hover:bg-white/[0.08] text-white/75 text-sm font-medium transition-all"
                >
                  我再想想
                </button>
                <button
                  onClick={() => {
                    removeCustomPhrase(confirmDelete);
                    setConfirmDelete(null);
                  }}
                  className="h-12 rounded-2xl bg-gradient-to-br from-[#E11D48] to-[#F472B6] text-white text-sm font-semibold active:scale-[0.98] transition-all"
                >
                  确认删除
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
