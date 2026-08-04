"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { useApp, LANGUAGES } from "@/context/AppContext";
import type { LanguageCode, Translation, Phrase, CardGradient } from "@/types";
import { StarIcon, PlusIcon, TrashIcon } from "@/components/Icons";

// 限量高级渐变（对应 DashboardCard GRADIENTS 的完整 CSS gradient）
// 把用户提供的图片风格抽象：柔光晕染、无硬边、宝石极光色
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
  // 限量珠宝色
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

// 内置短语如果没有指定 gradient，就根据 categorySlug 映射一套限量色（保持用户体验统一）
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

export default function FavoritesPage() {
  const router = useRouter();
  const { myPhrases, addCustomPhrase, removeCustomPhrase, targetLang } = useApp();

  // —— 添加自定义弹窗 ——
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Partial<Translation>>({ zh: "", en: "", ja: "", ko: "" });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  // 弹窗打开时滚动锁
  useEffect(() => {
    if (!showAdd) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showAdd]);

  // 每次打开弹窗时重置错误和loading
  useEffect(() => {
    if (showAdd) {
      setTranslateError(null);
      setTranslating(false);
    }
  }, [showAdd]);

  const saveCustom = async () => {
    const zh = (form.zh || "").trim();
    if (!zh) return;

    // 统计「当下用户未手动填」的语言（en/ja/ko 去掉空的和已经被用户改过的）
    const emptyLangs: LanguageCode[] = (["en", "ja", "ko"] as const).filter(
      (l) => !(form[l] || "").trim()
    );

    // 优先补齐「用户当下选中的目标语言」——因为这是用户实际最需要看的那条字幕
    const priority = targetLang !== "zh" ? [targetLang, ...emptyLangs.filter((l) => l !== targetLang)] : emptyLangs;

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
          // 只自动填入「用户没手动填」的字段，绝不覆盖用户已手动输入过的译文
          for (const l of priority) {
            const v = (data.translations[l] || "").trim();
            if (v && !(filled[l] || "").trim()) {
              filled[l] = v;
            }
          }
          // 实时同步一下表单（方便用户看到译文，若想再改也能改）
          setForm((prev) => ({ ...prev, ...(Object.fromEntries(
            Object.entries(filled).filter(([k]) =>
              ["en", "ja", "ko"].includes(k) && !(prev[k as LanguageCode] || "").trim()
            )
          ) as Partial<Translation>) }));
        }
        if (!data.ok && data.error) {
          // 非致命：保存照样进行（空字段留空走详情页缺省提示），只给一条弱提示
          setTranslateError(`自动翻译未完全成功：${data.error}，可稍后手动补充`);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setTranslateError(`网络异常，自动翻译暂不可用（${msg}）；已保存中文，译文可稍后手动补`);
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

  // —— 渲染顺序：添加自定义按钮永远是第 1 格（左上角），之后是 myPhrases 按顺序填满 2 列
  const displayList = useMemo(() => myPhrases, [myPhrases]);

  return (
    <main className="min-h-screen w-full">
      <PageHeader
        title="我的常用语"
        subtitle={
          displayList.length > 0
            ? `自定义 ${displayList.filter((p) => !p.builtIn).length} 句 · 收藏 ${displayList.filter((p) => p.builtIn).length} 句`
            : "点左上角 ➕ 添加你自己的常用句"
        }
        backHref="/"
      />

      <div className="max-w-md mx-auto px-5 pt-4 pb-32">
        {/* 2 列等大正方形网格 —— 参考用户图片的超大大圆角 + 极光柔色渐变 */}
        <section className="grid grid-cols-2 gap-3.5">
          {/* 1. 左上角：＋ 添加自定义 */}
          <button
            onClick={() => setShowAdd(true)}
            className="group relative aspect-square w-full overflow-hidden rounded-[36px] transition-all duration-300 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 fade-in"
            style={{ animationDelay: "0ms" }}
          >
            {/* 限量黑曜石极光背景（对应图片中下方第2行右侧紫色渐变加+号那个） */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#312E81] via-[#4C1D95] to-[#0F172A] ring-1 ring-white/15" />
            <div className="absolute inset-0 opacity-60 mix-blend-screen" style={{
              backgroundImage:
                "radial-gradient(60% 60% at 70% 30%, rgba(99,102,241,0.55), transparent 60%), radial-gradient(50% 50% at 30% 80%, rgba(236,72,153,0.35), transparent 60%)",
            }} />
            {/* 玻璃光泽 */}
            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent rounded-t-[36px] pointer-events-none" />
            {/* 内容 */}
            <div className="relative z-10 h-full w-full flex flex-col items-center justify-center gap-2.5 text-white px-4">
              <div className="w-[54px] h-[54px] rounded-[22px] bg-white/12 backdrop-blur ring-1 ring-white/25 flex items-center justify-center shadow-inner">
                <PlusIcon size={30} className="text-white drop-shadow-md" strokeWidth={2} />
              </div>
              <div className="text-center">
                <p className="text-[15px] font-semibold leading-tight">
                  添加自定义
                </p>
                <p className="mt-1 text-[11px] text-white/70 leading-snug">
                  多语言常用句 · 自己添加
                </p>
              </div>
            </div>
          </button>

          {/* 2. 之后的格子都是我的常用语卡片（正方形 + 超大圆角 + 限量极光色） */}
          {displayList.map((phrase, i) => {
            const grad = resolveGradient(phrase);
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
                    {/* 参考用户图片的极光柔光晕染叠层 */}
                    <div
                      className="absolute inset-0 opacity-60 mix-blend-screen pointer-events-none"
                      style={{
                        backgroundImage:
                          "radial-gradient(55% 55% at 20% 20%, rgba(255,255,255,0.35), transparent 60%), radial-gradient(55% 55% at 80% 85%, rgba(0,0,0,0.35), transparent 60%)",
                      }}
                    />
                    {/* 顶部光泽 */}
                    <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent rounded-t-[36px] pointer-events-none" />
                    {/* 角标：自定义/收藏 */}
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
                    {/* 文本：中央大字幕 */}
                    <div className="relative z-10 h-full w-full flex items-center justify-center px-4">
                      <div className="text-center">
                        <p className="text-[13px] text-white/75 mb-1 leading-snug break-words line-clamp-1">
                          {LANGUAGES["zh"].flag} {phrase.translations.zh}
                        </p>
                        <p className="text-[17px] font-semibold text-white leading-snug break-words line-clamp-3 drop-shadow-sm">
                          {phrase.translations.zh}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>

                {/* 自定义的多一个右上角删除按钮（不挡住跳转区域，给右下角小按钮） */}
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

        {/* 如果没有任何常用语，底部还可以加一行引导 */}
        {displayList.length === 0 && (
          <div className="mt-8 text-center fade-in" style={{ animationDelay: "150ms" }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 ring-1 ring-white/10 text-[11px] text-white/55">
              <StarIcon size={12} /> 内置短句点 ⭐ 后也会自动出现在这里
            </div>
          </div>
        )}
      </div>

      {/* —— 添加自定义弹窗 —— */}
      {showAdd && (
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
              {/* 顶部条 */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-[18px] bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] flex items-center justify-center ring-1 ring-white/15">
                    <PlusIcon size={22} className="text-white" strokeWidth={2.2} />
                  </div>
                  <div>
                    <h3 className="text-[17px] font-semibold text-white leading-tight">
                      添加自定义常用语
                    </h3>
                    <p className="text-[11px] text-white/55 mt-0.5 leading-snug">
                      中文必填；其他语言留空会自动按你当下选择的语言翻译生成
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

              {/* 4 个语言输入框 */}
              <div className="space-y-2.5">
                {(
                  [
                    { code: "zh", placeholder: "中文（必填） · 例如：请帮我叫一辆车", required: true },
                    { code: "en", placeholder: "English · e.g. Please call me a taxi", required: false },
                    { code: "ja", placeholder: "日本語 · 例：タクシーを呼んでください", required: false },
                    { code: "ko", placeholder: "한국어 · 예：택시를 불러 주세요", required: false },
                  ] as Array<{ code: LanguageCode; placeholder: string; required: boolean }>
                ).map((f) => (
                  <div key={f.code} className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-white/55 font-medium flex items-center gap-1 pointer-events-none">
                      <span>{LANGUAGES[f.code].flag}</span>
                      <span className="hidden sm:inline">{LANGUAGES[f.code].nativeName}</span>
                      {f.required && <span className="text-accent-pink">*</span>}
                    </span>
                    <input
                      value={(form[f.code] as string) || ""}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, [f.code]: e.target.value }))
                      }
                      placeholder={f.placeholder}
                      className={`w-full h-12 rounded-2xl bg-black/30 ring-1 ring-white/10 focus:ring-white/25 text-white placeholder:text-white/30 placeholder:font-normal outline-none transition-all text-[14px] ${
                        f.code === "zh"
                          ? "pl-[84px] pr-3"
                          : "pl-[58px] pr-3"
                      }`}
                    />
                  </div>
                ))}
              </div>

              {/* 翻译失败弱提示（不阻断保存） */}
              {translateError && (
                <div className="mt-3 px-3 py-2 rounded-2xl bg-amber-400/10 border border-amber-300/30 text-[12px] text-amber-200/95 leading-snug">
                  {translateError}
                </div>
              )}

              {/* 底部操作 */}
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
      )}

      {/* —— 删除确认弹窗 —— */}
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
                {(myPhrases.find((p) => p.id === confirmDelete)?.translations.zh.length || 0) > 14 ? "…" : ""}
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
