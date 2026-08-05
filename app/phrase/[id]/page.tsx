"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  MicIcon,
  ExpandLandscapeIcon,
  SwapIcon,
} from "@/components/Icons";
import { usePersonalInfo, injectPersonalInfo, containsPInfoPlaceholder, isAnyPInfoFilled } from "@/context/personalInfo";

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

  // —— 横屏播放模式：全屏 + 旋转 90°（强制 landscape，字体极大）——
  const [landscapeMode, setLandscapeMode] = useState(false);
  const landscapeRef = useRef<HTMLDivElement | null>(null);

  // —— 底部麦克风录音 + 翻译当地人回答（STT + 翻译），并提供「手动输入」备用模式 ——
  type SRStatus = "idle" | "listening" | "translating" | "done" | "error";
  type SRTab = "voice" | "manual";
  const [srTab, setSrTab] = useState<SRTab>("voice");
  const [srSupported, setSrSupported] = useState<boolean>(true);
  const [srStatus, setSrStatus] = useState<SRStatus>("idle");
  const [srRaw, setSrRaw] = useState<string>("");   // 对方（targetLang）说的话（识别原文）
  const [srTranslated, setSrTranslated] = useState<string>(""); // 翻译成 sourceLang（我方语言）
  const [srError, setSrError] = useState<string>("");
  const [manualText, setManualText] = useState<string>(""); // 手动输入框内容
  const recognitionRef = useRef<any>(null);
  const recogTimerRef = useRef<number | null>(null);
  const manualStopRef = useRef<boolean>(false);
  const manualInputRef = useRef<HTMLTextAreaElement | null>(null);

  // 1) 客户端挂载后做「语音识别能力检测」，不支持就自动切到手动输入 tab
  useEffect(() => {
    const hasSR =
      typeof window !== "undefined" &&
      (typeof (window as any).SpeechRecognition === "function" ||
        typeof (window as any).webkitSpeechRecognition === "function") &&
      typeof navigator !== "undefined" &&
      !!navigator.mediaDevices?.getUserMedia;
    setSrSupported(!!hasSR);
    if (!hasSR) setSrTab("manual");
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 卸载时强制停止录音，避免卡住
  useEffect(() => {
    return () => {
      stopRecogSafely();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 先查短语（含自定义）
  const phrase =
    getPhraseAny(params.id) ?? getPhraseById(params.id) ?? null;

  // —— 个人固定信息：支持 {{酒店地址}} 等变量注入 ——
  const { info: pInfo, ready: pInfoReady } = usePersonalInfo();
  // 是否包含任何变量占位（提示用户"这是模板句"）
  const hasPInfoPlaceholder = useMemo(() => {
    if (!phrase) return false;
    return Object.values(phrase.translations).some(
      (t) => typeof t === "string" && containsPInfoPlaceholder(t)
    );
  }, [phrase]);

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

  // 变量替换后显示文本（必须在 phrase/sourceText/targetText 之后声明）
  const srcDisplay = injectPersonalInfo(sourceText, pInfo);
  const tgtDisplay = injectPersonalInfo(targetText, pInfo);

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

  // 将 BCP-47 / ISO-639 映射成浏览器 SR 常见 locale（简化版）
  const srlocaleFrom = (code: LanguageCode): string => {
    switch (code) {
      case "zh": return "zh-CN";
      case "en": return "en-US";
      case "ja": return "ja-JP";
      case "ko": return "ko-KR";
      default:   return code;
    }
  };

  // 调用翻译 API：默认对方（targetLang）翻译成我的（sourceLang）
  const translateText = async (text: string, from: LanguageCode, to: LanguageCode): Promise<string> => {
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, from, to: [to] }),
      });
      const j = await res.json().catch(() => null);
      if (j && j.ok && j.translations && j.translations[to]) return j.translations[to] as string;
      if (j && j.error) throw new Error(j.error);
      throw new Error("翻译失败");
    } catch (e) {
      throw e;
    }
  };

  // —— 共用：把「一段 targetLang 原文」翻译成 sourceLang → 写到 srRaw/srTranslated
  const runTranslateFromRaw = async (raw: string) => {
    const t = raw.trim();
    if (!t) {
      setSrError("请先输入对方说的话");
      setSrStatus("error");
      return false;
    }
    setSrRaw(t);
    setSrStatus("translating");
    setSrTranslated("");
    setSrError("");
    try {
      const result = await translateText(t, targetLang, sourceLang);
      setSrTranslated(result);
      setSrStatus("done");
      return true;
    } catch (e: any) {
      const msg: string =
        e?.message?.replace("failed langs:", "翻译失败（") +
        (e?.message?.includes("翻译失败") ? "" : "）") ||
        "翻译失败，请稍后重试";
      setSrError(msg);
      setSrStatus("error");
      return false;
    }
  };

  // 手动输入模式：用户点了「翻译」或按 Cmd/Ctrl+Enter
  const submitManual = async () => {
    const ok = await runTranslateFromRaw(manualText);
    if (ok) {
      // 成功后保留原文，方便用户改一两处再次翻译
    }
  };

  // 停止识别 + 清理定时器
  const stopRecogSafely = () => {
    manualStopRef.current = true;
    if (recogTimerRef.current) {
      window.clearTimeout(recogTimerRef.current);
      recogTimerRef.current = null;
    }
    try { recognitionRef.current?.stop?.(); } catch {}
  };

  // 点击底部中间大号麦克风：开始录音 → 识别当地人说的话 → 翻译成我的语言
  const startReplyCapture = async () => {
    setSrRaw("");
    setSrTranslated("");
    setSrError("");
    setSrStatus("listening");
    manualStopRef.current = false;

    // 优先使用浏览器原生 Web Speech API（Chrome / Edge / Safari iOS 17+ 支持）
    const SR: any =
      (typeof window !== "undefined" &&
        ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)) ||
      null;

    if (!SR || typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      // 不支持就切到手动输入 tab，方便用户直接输入
      setSrTab("manual");
      setSrError("当前浏览器不支持语音识别，已切换为「手动输入」模式");
      setSrStatus("error");
      setTimeout(() => manualInputRef.current?.focus(), 50);
      return;
    }

    try {
      const recog = new SR();
      recog.lang = srlocaleFrom(targetLang);
      recog.continuous = true;
      recog.interimResults = true;
      recog.maxAlternatives = 1;

      let finalText = "";
      let gotPartial = false;
      let endedByTimeout = false;

      // 安全限：9s 自动结束，避免一直没停说话
      recogTimerRef.current = window.setTimeout(() => {
        endedByTimeout = true;
        try { recog.stop(); } catch {}
      }, 9000);

      recog.onresult = (event: any) => {
        gotPartial = true;
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r: any = event.results[i];
          const alt: string = r?.[0]?.transcript ?? "";
          if (r.isFinal) finalText += (finalText ? " " : "") + alt;
          else interim += alt;
        }
        setSrRaw(finalText || interim);
      };

      const onEndOrErrOnce = async (hadFinal: boolean) => {
        if (recogTimerRef.current) {
          window.clearTimeout(recogTimerRef.current);
          recogTimerRef.current = null;
        }
        const best = (finalText || "").trim() || (hadFinal ? "" : (srRaw || "").trim());
        // 9s 自动结束但只拿到 partial，也允许用（避免白录）
        const rawToUse =
          best.length > 0
            ? best
            : endedByTimeout && gotPartial
            ? (srRaw || "").trim()
            : "";

        if (!rawToUse) {
          if (manualStopRef.current) {
            setSrStatus("idle");
          } else {
            setSrError("没有识别到对方的回复，请贴近麦克风再试一次");
            setSrStatus("error");
          }
          return;
        }

        // 走共用翻译逻辑
        await runTranslateFromRaw(rawToUse);
      };

      recog.onerror = (_e: any) => {
        // noop：交给 onend 统一处理状态
      };
      recog.onend = () => onEndOrErrOnce(!!finalText);

      recognitionRef.current = recog;
      // 请求麦克风权限 + 开始
      try {
        recog.start();
      } catch (e) {
        setSrError("无法启动麦克风，请检查浏览器权限");
        setSrStatus("error");
      }
    } catch (e: any) {
      setSrError(e?.message || "启动录音失败");
      setSrStatus("error");
    }
  };

  const stopReplyCapture = () => {
    stopRecogSafely();
  };

  // 底部大号麦克风按钮的「大统一入口」
  //  - 当前在 voice tab：录音 / 停录音
  //  - 当前在 manual tab：如果有字 → 直接翻译；没字 → 聚焦输入框
  const handleBigMic = () => {
    if (srTab === "manual") {
      if (srStatus === "translating") return;
      if (manualText.trim().length > 0) {
        void submitManual();
      } else {
        manualInputRef.current?.focus();
      }
    } else {
      if (srStatus === "listening") stopReplyCapture();
      else if (srStatus !== "translating") void startReplyCapture();
    }
  };

  const handlePlayToggle = () => {
    if (isSpeaking) {
      stop();
    } else if (phrase) {
      // 空翻译时用中文兜底朗读 + 中文语音口音（避免读出来像「把中文当日语发音」的怪现象）
      if (rawTarget) {
        // 如果含个人信息变量 → 朗读已经替换后的显示文本（保证酒店地址等真实信息读出来）
        const toSpeak = hasPInfoPlaceholder ? tgtDisplay : targetText;
        speak(toSpeak, targetLang);
      } else {
        speak(hasPInfoPlaceholder ? injectPersonalInfo(zhFallback, pInfo) : zhFallback, "zh");
      }
    }
  };

  // —— 全屏横屏模式：调用 RequestFullscreen + 监听退出 ——
  const enterLandscape = async () => {
    try {
      const el = landscapeRef.current || document.documentElement;
      const anyEl = el as any;
      if (anyEl.requestFullscreen) await anyEl.requestFullscreen();
      else if (anyEl.webkitRequestFullscreen) await anyEl.webkitRequestFullscreen();
      else if (anyEl.mozRequestFullScreen) await anyEl.mozRequestFullScreen();
      else if (anyEl.msRequestFullscreen) await anyEl.msRequestFullscreen();
    } catch {
      // Safari 某些环境、非 HTTPS 会失败 → 降级：只切 CSS 不切 API
    } finally {
      setLandscapeMode(true);
    }
  };
  const exitLandscape = async () => {
    try {
      const anyDoc = document as any;
      if (anyDoc.fullscreenElement || anyDoc.webkitFullscreenElement || anyDoc.mozFullScreenElement || anyDoc.msFullscreenElement) {
        if (anyDoc.exitFullscreen) await anyDoc.exitFullscreen();
        else if (anyDoc.webkitExitFullscreen) await anyDoc.webkitExitFullscreen();
        else if (anyDoc.mozCancelFullScreen) await anyDoc.mozCancelFullScreen();
        else if (anyDoc.msExitFullscreen) await anyDoc.msExitFullscreen();
      }
    } catch { /* ignore */ } finally {
      setLandscapeMode(false);
    }
  };
  // 监听「按 ESC / 系统退出全屏」：自动把内部状态同步为 false
  useEffect(() => {
    if (!landscapeMode) return;
    const onFs = () => {
      const anyDoc = document as any;
      const inFs = !!(anyDoc.fullscreenElement || anyDoc.webkitFullscreenElement || anyDoc.mozFullScreenElement || anyDoc.msFullscreenElement);
      if (!inFs) setLandscapeMode(false);
    };
    document.addEventListener("fullscreenchange", onFs);
    document.addEventListener("webkitfullscreenchange", onFs);
    document.addEventListener("mozfullscreenchange", onFs);
    document.addEventListener("MSFullscreenChange", onFs);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      document.removeEventListener("webkitfullscreenchange", onFs);
      document.removeEventListener("mozfullscreenchange", onFs);
      document.removeEventListener("MSFullscreenChange", onFs);
    };
  }, [landscapeMode]);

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
    <main className="relative min-h-screen w-full overflow-hidden bg-dark-900" ref={landscapeRef}>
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
          {hasPInfoPlaceholder && mounted && pInfoReady && (
            <Link
              href="/personal-info"
              className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full transition-all text-[11px] font-semibold ring-1 ${
                isAnyPInfoFilled(pInfo)
                  ? "bg-accent-blue/10 ring-accent-blue/30 text-accent-blue hover:bg-accent-blue/15"
                  : "bg-amber-400/10 ring-amber-300/40 text-amber-200 hover:bg-amber-400/15"
              }`}
            >
              {isAnyPInfoFilled(pInfo) ? "✓ 个人信息已填" : "⚠️ 去补充个人信息"}
            </Link>
          )}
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

        <div className="flex items-center gap-2">
          <button
            onClick={enterLandscape}
            className="flex items-center justify-center w-11 h-11 rounded-2xl glass hover:bg-white/10 active:scale-95 transition-all"
            aria-label="横屏展示模式（给司机/店员看）"
            title="横屏展示模式"
          >
            <ExpandLandscapeIcon size={20} className="text-white/85" />
          </button>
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
        </div>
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

      {/* 主体内容：大字 + 播放 + 当地人回答浮层 */}
      <section className="relative z-10 max-w-md mx-auto px-6 pt-6 pb-60 min-h-[calc(100vh-120px)] flex flex-col">
        {/* 当地人回答浮层（切到 manual tab / 非 idle / 有错误 → 始终显示；voice tab 只有 idle 时不显示，避免白占屏幕） */}
        {mounted && (srTab === "manual" || srStatus !== "idle" || !!srError) && (
          <div className="mb-5 fade-in scale-in z-30">
            <div className="relative rounded-[28px] p-4 glass-light border border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.45)] overflow-hidden">
              {/* 背景光晕 */}
              <div
                className="absolute inset-0 opacity-60 mix-blend-screen pointer-events-none"
                style={{
                  backgroundImage:
                    "radial-gradient(55% 55% at 15% 15%, rgba(56,189,248,0.22), transparent 60%), radial-gradient(55% 55% at 85% 85%, rgba(244,114,182,0.20), transparent 60%)",
                }}
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3 gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${
                        srStatus === "listening"
                          ? "bg-[#ef4444] animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.85)]"
                          : srStatus === "translating"
                          ? "bg-[#f59e0b] animate-pulse shadow-[0_0_12px_rgba(245,158,11,0.8)]"
                          : srStatus === "done"
                          ? "bg-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.7)]"
                          : srTab === "manual"
                          ? "bg-accent-blue shadow-[0_0_8px_rgba(59,130,246,0.7)]"
                          : "bg-white/40"
                      }`}
                    />
                    <span className="text-[12px] font-semibold text-white/90 leading-tight truncate">
                      {srStatus === "listening"
                        ? `正在听当地人说 · ${LANGUAGES[targetLang].nativeName}`
                        : srStatus === "translating"
                        ? "正在翻译成你的语言…"
                        : srStatus === "done"
                        ? "对方回答已翻译"
                        : srTab === "manual"
                        ? "手动输入对方回答"
                        : "对方回答"}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      stopRecogSafely();
                      setSrStatus("idle");
                      setSrRaw("");
                      setSrTranslated("");
                      setSrError("");
                    }}
                    className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 text-[16px] leading-none flex items-center justify-center flex-shrink-0"
                    aria-label="关闭"
                  >
                    ✕
                  </button>
                </div>

                {/* 两段 Tab：语音识别 / 手动输入 */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-black/25 border border-white/10 mb-3">
                  <button
                    onClick={() => {
                      if (!srSupported) return;
                      stopRecogSafely();
                      setSrTab("voice");
                    }}
                    className={`relative h-10 rounded-xl text-[12px] font-semibold transition-all inline-flex items-center justify-center gap-1.5 ${
                      srTab === "voice"
                        ? "bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] text-white shadow-[0_6px_20px_rgba(168,85,247,0.35)] ring-1 ring-white/20"
                        : "text-white/65 hover:text-white hover:bg-white/5"
                    } ${!srSupported ? "opacity-60 cursor-not-allowed" : ""}`}
                    disabled={!srSupported}
                    title={srSupported ? undefined : "当前浏览器不支持语音识别，建议使用手动输入"}
                  >
                    <span className="text-sm">🎙</span>
                    语音识别
                    {!srSupported && <span className="text-[10px] opacity-75">（不可用）</span>}
                  </button>
                  <button
                    onClick={() => {
                      stopRecogSafely();
                      setSrTab("manual");
                      setTimeout(() => manualInputRef.current?.focus(), 40);
                    }}
                    className={`relative h-10 rounded-xl text-[12px] font-semibold transition-all inline-flex items-center justify-center gap-1.5 ${
                      srTab === "manual"
                        ? "bg-gradient-to-br from-[#06B6D4] to-[#38BDF8] text-white shadow-[0_6px_20px_rgba(56,189,248,0.35)] ring-1 ring-white/20"
                        : "text-white/65 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span className="text-sm">✏️</span>
                    手动输入
                  </button>
                </div>

                {/* 不支持语音识别且用户在 voice tab 的提示（极少见的兜底，因为初始化会切到 manual） */}
                {srTab === "voice" && !srSupported && (
                  <div className="rounded-2xl bg-amber-400/10 border border-amber-300/40 px-3.5 py-2.5 text-[12px] text-amber-100 leading-relaxed mb-3 flex items-start gap-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-shrink-0">
                      <path d="M12 9v4M12 17h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
                    </svg>
                    <span className="flex-1">
                      你的手机浏览器不支持语音识别，建议切到「手动输入」，把对方说的话写进去再点翻译。
                    </span>
                    <button
                      onClick={() => {
                        setSrTab("manual");
                        setTimeout(() => manualInputRef.current?.focus(), 30);
                      }}
                      className="ml-1 shrink-0 h-7 rounded-lg bg-amber-300/15 border border-amber-300/40 px-2.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-300/25 active:scale-95 transition-all"
                    >
                      切换
                    </button>
                  </div>
                )}

                {/* =========== Tab：语音识别 =========== */}
                {srTab === "voice" && (
                  <>
                    {srStatus === "listening" && (
                      <div>
                        {/* 波形动画 */}
                        <div className="flex items-end justify-center gap-[5px] h-[52px] mb-3 px-2">
                          {Array.from({ length: 22 }).map((_, i) => (
                            <span
                              key={i}
                              className="w-[3px] rounded-full bg-gradient-to-t from-[#a855f7] via-[#ec4899] to-[#38bdf8]"
                              style={{
                                animation: "sndBar 0.9s ease-in-out infinite",
                                animationDelay: `${i * 45}ms`,
                                height: "20%",
                              }}
                            />
                          ))}
                        </div>
                        <div className="rounded-2xl bg-black/30 border border-white/10 px-3.5 py-2.5 text-[13px] text-white/85 leading-relaxed min-h-[46px]">
                          {srRaw || <span className="text-white/40">正在识别对方说话…（最长 9 秒，说完了可点下面大麦克风提前停止）</span>}
                        </div>
                      </div>
                    )}

                    {(srStatus === "idle" && !srError) && (
                      <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-3.5 py-3 text-[12px] text-white/60 leading-relaxed flex items-start gap-2">
                        <MicIcon size={16} className="mt-0.5 flex-shrink-0 text-accent-purple" strokeWidth={1.8} />
                        <span>
                          点下方中间的大号🎙麦克风，把手机递到对方嘴边，对方说完了再点一下停止就会自动翻译成「{LANGUAGES[sourceLang].flag} {LANGUAGES[sourceLang].nativeName}」。
                        </span>
                      </div>
                    )}
                  </>
                )}

                {/* =========== Tab：手动输入 =========== */}
                {srTab === "manual" && (
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5 px-0.5">
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-white/55">
                          <span className="text-[13px]">{LANGUAGES[targetLang].flag}</span>
                          对方说的话（{LANGUAGES[targetLang].nativeName}）
                        </div>
                        <span className="text-[10px] text-white/40">
                          {manualText.length > 0 ? `${manualText.length} 字 · 按 ⌘/Ctrl + Enter 翻译` : "按 ⌘/Ctrl + Enter 翻译"}
                        </span>
                      </div>
                      <textarea
                        ref={manualInputRef}
                        rows={3}
                        value={manualText}
                        onChange={(e) => setManualText(e.target.value)}
                        onKeyDown={(e) => {
                          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                            e.preventDefault();
                            void submitManual();
                          }
                        }}
                        placeholder={
                          targetLang === "ja"
                            ? "例：この道をまっすぐ行って、左に曲がってください。"
                            : targetLang === "en"
                            ? "e.g. Go straight down this street and then turn left."
                            : targetLang === "ko"
                            ? "예：이 길을 쭉 직진한 다음 왼쪽으로 도세요."
                            : "例：沿着这条路直走，然后左转就到了。（你现在目标语言是中文，通常这里写对方的外语）"
                        }
                        className="w-full rounded-2xl bg-black/30 border border-white/10 focus:border-accent-cyan/60 text-white placeholder:text-white/30 placeholder:font-normal outline-none transition-all text-[14px] leading-relaxed px-3.5 py-2.5 resize-none shadow-inner"
                        spellCheck={false}
                        autoCorrect="off"
                        autoCapitalize="off"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setManualText("");
                          setSrRaw("");
                          setSrTranslated("");
                          setSrError("");
                          setSrStatus("idle");
                        }}
                        disabled={srStatus === "translating"}
                        className="shrink-0 h-11 rounded-2xl bg-white/5 hover:bg-white/10 text-white/70 text-[12px] font-medium px-3.5 active:scale-95 disabled:opacity-50 transition-all"
                      >
                        清空
                      </button>
                      <button
                        onClick={() => void submitManual()}
                        disabled={srStatus === "translating" || !manualText.trim()}
                        className="flex-1 h-11 rounded-2xl bg-gradient-to-br from-[#06B6D4] via-[#38BDF8] to-[#8B5CF6] text-white text-[13px] font-semibold shadow-[0_10px_35px_rgba(56,189,248,0.35)] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center gap-2"
                      >
                        {srStatus === "translating" && srTab === "manual" ? (
                          <>
                            <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
                              <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                            </svg>
                            正在翻译…
                          </>
                        ) : (
                          <>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M7 10h14l-4-4M17 14H3l4 4" />
                            </svg>
                            翻译成「{LANGUAGES[sourceLang].flag} {LANGUAGES[sourceLang].nativeName}」
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* =========== 翻译结果：两种模式都共用同一套展示 =========== */}
                {(srStatus === "translating" || srStatus === "done") && srRaw && (
                  <div className="space-y-2.5 mt-3 pt-3 border-t border-white/5">
                    <div className="rounded-2xl bg-black/25 border border-white/10 px-3.5 py-2.5">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-white/40 mb-1.5 flex items-center gap-1.5">
                        <span>{LANGUAGES[targetLang].flag}</span>
                        对方说的 {LANGUAGES[targetLang].nativeName}
                      </div>
                      <p className="text-[14px] text-white/90 leading-relaxed break-words">
                        {srRaw}
                      </p>
                    </div>
                    {srStatus === "translating" && (
                      <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-[13px] text-white/55 inline-flex items-center gap-2">
                        <svg className="animate-spin h-3.5 w-3.5 text-accent-purple" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
                          <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                        </svg>
                        翻译成「{LANGUAGES[sourceLang].flag} {LANGUAGES[sourceLang].nativeName}」中…
                      </div>
                    )}
                    {srStatus === "done" && srTranslated && (
                      <div className="rounded-2xl bg-gradient-to-br from-accent-purple/15 via-[#ec4899]/10 to-accent-cyan/10 border border-accent-purple/25 px-3.5 py-3 shadow-inner">
                        <div className="text-[10px] uppercase tracking-[0.16em] text-accent-purple/80 mb-1.5 font-semibold flex items-center gap-1.5">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M7 10h14l-4-4M17 14H3l4 4" />
                          </svg>
                          已翻译 · {LANGUAGES[sourceLang].flag} {LANGUAGES[sourceLang].nativeName}
                        </div>
                        <p className="text-[17px] font-bold text-white leading-snug break-words drop-shadow-sm">
                          {srTranslated}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* =========== 错误条（带快捷切手动按钮） =========== */}
                {srStatus === "error" && srError && (
                  <div className="mt-3">
                    <div className="rounded-2xl bg-amber-400/10 border border-amber-300/40 px-3.5 py-2.5 text-[13px] text-amber-100 leading-relaxed">
                      {srError}
                    </div>
                    {srTab !== "manual" && (
                      <button
                        onClick={() => {
                          setSrTab("manual");
                          setTimeout(() => manualInputRef.current?.focus(), 40);
                          setSrError("");
                        }}
                        className="mt-2 w-full h-10 rounded-2xl bg-white/5 hover:bg-white/10 text-white/80 text-[12px] font-semibold active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 border border-white/10"
                      >
                        <span>✏️</span>
                        改用手动输入翻译
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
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
            {hasPInfoPlaceholder && (
              <span className="px-2 py-0.5 rounded-md bg-accent-blue/10 border border-accent-blue/30 text-[10px] text-accent-blue font-medium">
                含个人信息 · 已自动注入
              </span>
            )}
          </div>
          <p
            className={`text-xl md:text-2xl leading-relaxed break-words whitespace-pre-wrap ${
              sourceEmpty ? "text-white/60" : "text-white/50"
            }`}
          >
            {srcDisplay}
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

          <h2 className={`text-[40px] leading-[1.15] md:text-5xl font-bold tracking-tight break-words whitespace-pre-wrap drop-shadow-[0_2px_30px_rgba(0,0,0,0.35)] ${
            targetEmpty ? "text-white/85" : "text-white"
          }`}>
            {tgtDisplay}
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

      {/* 底部操作栏：左 收藏 / 中间 大号麦克风 录当地人回答 / 右 首页  */}
      <div className="fixed bottom-0 left-0 right-0 z-30 pb-[env(safe-area-inset-bottom,0px)]">
        {/* 录音中提示条（浮在工具栏上方） */}
        {srStatus === "listening" && (
          <div className="max-w-md mx-auto px-5 pb-2">
            <button
              onClick={stopReplyCapture}
              className="w-full h-11 rounded-2xl bg-gradient-to-r from-[#ef4444]/90 to-[#ec4899]/85 text-white text-[13px] font-semibold shadow-[0_10px_30px_rgba(239,68,68,0.35)] active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 border border-white/15"
            >
              <span className="h-2 w-2 rounded-full bg-white animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
              对方已说完？点这里停止录音并翻译
            </button>
          </div>
        )}

        <div className="max-w-md mx-auto px-5 pt-3 pb-5">
          <div className="glass-light rounded-3xl p-2 shadow-[0_8px_40px_rgba(0,0,0,0.5)] flex items-end gap-2 sm:gap-2.5">
            {/* 左：收藏 */}
            <button
              onClick={() => toggleFavorite(phrase.id)}
              className={`flex-1 h-16 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all active:scale-[0.97] px-2 ${
                fav
                  ? "bg-accent-yellow/15 text-accent-yellow ring-1 ring-accent-yellow/30"
                  : "bg-white/5 text-white/80 hover:bg-white/10"
              }`}
            >
              <StarIcon size={22} filled={fav} className="flex-shrink-0" />
              <span className="text-[11px] sm:text-xs font-medium leading-none">
                {fav ? "已收藏" : "收藏"}
              </span>
            </button>

            {/* 中间：大号麦克风 —— 录当地人回答 → 翻译到我的语言 */}
            {(() => {
              const listening = srStatus === "listening";
              const working = srStatus === "listening" || srStatus === "translating";
              return (
                <button
                  onClick={() => {
                    if (listening) stopReplyCapture();
                    else if (srStatus !== "translating") startReplyCapture();
                  }}
                  disabled={srStatus === "translating"}
                  className={`relative shrink-0 -mt-4 rounded-[28px] transition-all duration-300 active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-1 ${
                    listening
                      ? "h-[88px] w-[92px] bg-gradient-to-br from-[#ef4444] via-[#f43f5e] to-[#ec4899] text-white shadow-[0_18px_60px_rgba(239,68,68,0.55)] ring-2 ring-white/25"
                      : "h-[76px] w-[82px] bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] text-white shadow-[0_16px_55px_rgba(168,85,247,0.55)] ring-1 ring-white/25"
                  }`}
                  aria-label={
                    listening ? "停止录音并翻译" : srStatus === "translating" ? "翻译中…" : "录制当地人回答"
                  }
                >
                  {/* 录音中的呼吸光圈 */}
                  {listening && (
                    <>
                      <span className="absolute inset-0 rounded-[28px] border border-white/30 ripple pointer-events-none" />
                      <span
                        className="absolute inset-0 rounded-[28px] border border-white/20 ripple pointer-events-none"
                        style={{ animationDelay: "0.35s" }}
                      />
                    </>
                  )}
                  <div className="absolute inset-0 rounded-[28px] bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
                  <div className="relative z-10 flex flex-col items-center justify-center gap-1">
                    {srStatus === "translating" ? (
                      <svg className="animate-spin h-7 w-7 text-white" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="4" />
                        <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                      </svg>
                    ) : listening ? (
                      <div className="w-9 h-9 rounded-[14px] bg-white/15 ring-1 ring-white/30 backdrop-blur flex items-center justify-center">
                        <div className="w-4 h-5 rounded-sm bg-white shadow-[0_0_12px_rgba(255,255,255,0.85)]" />
                      </div>
                    ) : (
                      <MicIcon size={34} className="relative text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]" strokeWidth={1.8} />
                    )}
                    <span className="text-[10px] font-semibold leading-none tracking-tight drop-shadow-sm">
                      {srStatus === "translating"
                        ? "翻译中"
                        : listening
                        ? "录音中 · 轻点停"
                        : srStatus === "done"
                        ? "再录一次"
                        : "录对方回答"}
                    </span>
                  </div>
                </button>
              );
            })()}

            {/* 右：首页 */}
            <Link
              href="/"
              className="flex-1 h-16 rounded-2xl bg-white/5 hover:bg-white/10 text-white/85 flex flex-col items-center justify-center gap-1 transition-all active:scale-[0.97] px-2"
            >
              <svg
                width="22"
                height="22"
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
              <span className="text-[11px] sm:text-xs font-medium leading-none">
                首页
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* ============ 横屏全屏播放 Overlay：上小字原文 + 超大号翻译 + 底部极简播放栏 ============ */}
      {landscapeMode && (
        <div className="fixed inset-0 z-[80] bg-black flex items-center justify-center">
          {/* 横屏模式层：使用 90° 旋转来实现强制横屏（手机原生旋转也兼容） */}
          <div className="w-screen h-screen flex items-center justify-center">
            <div
              id="tt-landscape-inner"
              className="flex flex-col bg-gradient-to-br from-[#0b0d1a] via-[#121028] to-[#140b1f] relative overflow-hidden"
              style={{
                width: "100vh",
                height: "100vw",
                /* 手机竖屏强制：旋转 90° 让画面变成横屏展示 */
                transform: "rotate(90deg)",
                transformOrigin: "center center",
              }}
            >
              {/* 装饰光晕 */}
              <div
                className={`absolute inset-0 opacity-60 mix-blend-screen pointer-events-none`}
                style={{
                  backgroundImage:
                    `radial-gradient(60% 50% at 85% 15%, ${
                      grad === "rose-gold" ? "rgba(244,114,182,0.45)" :
                      grad === "mint-ocean" ? "rgba(45,212,191,0.45)" :
                      grad === "amber-champagne" ? "rgba(245,158,11,0.45)" :
                      grad === "berry-rush" ? "rgba(225,29,72,0.45)" :
                      grad === "aurora-blue" ? "rgba(56,189,248,0.45)" :
                      grad === "teal-lagoon" ? "rgba(13,148,136,0.45)" :
                      grad === "midnight-violet" ? "rgba(139,92,246,0.45)" :
                      grad === "obsidian-gold" ? "rgba(234,179,8,0.4)" :
                      "rgba(139,92,246,0.45)"
                    }, transparent 60%),
                    radial-gradient(60% 50% at 15% 85%, rgba(99,102,241,0.35), transparent 60%)`,
                }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25),rgba(0,0,0,0.08)_40%,rgba(0,0,0,0.4))] pointer-events-none" />

              {/* 右上角：退出 + 切换语言 + 收藏 三合一极简按钮栏 */}
              <div className="relative z-10 flex items-center justify-between px-6 pt-5 pb-2">
                <div className="flex items-center gap-2 min-w-0 max-w-[45%]">
                  <span className="px-2.5 py-1 rounded-full bg-white/8 ring-1 ring-white/15 text-[12px] text-white/70">
                    {LANGUAGES[sourceLang].flag} {LANGUAGES[sourceLang].nativeName}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-accent-purple/15 ring-1 ring-accent-purple/30 text-[12px] text-accent-purple font-medium">
                    {LANGUAGES[targetLang].flag} {LANGUAGES[targetLang].nativeName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowLangPicker(true)}
                    className="w-10 h-10 rounded-full bg-white/8 hover:bg-white/14 ring-1 ring-white/15 text-white/90 inline-flex items-center justify-center active:scale-95 transition-all"
                    aria-label="切换目标语言"
                    title="切换目标语言"
                  >
                    <GlobeIcon size={18} />
                  </button>
                  <button
                    onClick={() => toggleFavorite(phrase.id)}
                    className={`w-10 h-10 rounded-full ring-1 inline-flex items-center justify-center active:scale-95 transition-all ${
                      fav
                        ? "bg-accent-yellow/15 ring-accent-yellow/40 text-accent-yellow"
                        : "bg-white/8 hover:bg-white/14 ring-white/15 text-white/85"
                    }`}
                    aria-label={fav ? "取消收藏" : "收藏"}
                    title={fav ? "取消收藏" : "收藏"}
                  >
                    <StarIcon size={18} filled={fav} />
                  </button>
                  <button
                    onClick={exitLandscape}
                    className="w-10 h-10 rounded-full bg-white/8 hover:bg-white/14 ring-1 ring-white/15 text-white/90 inline-flex items-center justify-center active:scale-95 transition-all"
                    aria-label="退出横屏模式"
                    title="退出横屏模式"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h6M4 4v6M20 20h-6M20 20v-6M20 4h-6M20 4v6M4 20h6M4 20v-6" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* 主体：上小字原文 + 超大号翻译 */}
              <div className="relative z-10 flex-1 flex flex-col justify-center px-[4vw] min-h-0">
                {/* 原文（小字号） */}
                <div className="mb-4 max-w-[92%]">
                  <p
                    className={`text-[16px] sm:text-[18px] leading-[1.55] text-white/55 break-words whitespace-pre-wrap ${
                      sourceEmpty ? "opacity-80" : ""
                    }`}
                  >
                    {srcDisplay}
                  </p>
                </div>
                {/* 翻译（超大号：根据内容长度自适应 —— 短字更大） */}
                <div className="relative max-w-[96%]">
                  {(() => {
                    const len = tgtDisplay.length;
                    const size =
                      len <= 6 ? "clamp(64px, 12vw, 160px)" :
                      len <= 14 ? "clamp(52px, 10vw, 132px)" :
                      len <= 28 ? "clamp(40px, 8vw, 104px)" :
                      len <= 56 ? "clamp(30px, 6vw, 82px)" :
                      "clamp(22px, 4.6vw, 64px)";
                    return (
                      <h1
                        className={`font-black tracking-tight leading-[1.12] break-words whitespace-pre-wrap text-white ${
                          targetEmpty ? "opacity-90" : ""
                        }`}
                        style={{
                          fontSize: size,
                          textShadow: "0 6px 60px rgba(0,0,0,0.55)",
                        }}
                      >
                        {tgtDisplay}
                      </h1>
                    );
                  })()}
                  {targetEmpty && (
                    <p className="mt-3 text-[12px] text-white/45 leading-relaxed">
                      尚未翻译 {LANGUAGES[targetLang].nativeName}，当前以中文暂代。
                    </p>
                  )}
                </div>
              </div>

              {/* 底部：播放按钮 + 再次播放 + 切换源/目标 */}
              <div className="relative z-10 px-[4vw] pb-6 pt-3">
                <div className="flex items-center justify-between gap-4">
                  {/* 切换：交换源/目标（把翻译当原文） */}
                  <button
                    onClick={swapLangs}
                    className="w-14 h-14 rounded-full bg-white/8 ring-1 ring-white/18 hover:bg-white/14 text-white/90 inline-flex items-center justify-center active:scale-95 transition-all"
                    aria-label="交换原文和翻译语言"
                    title="交换原文 / 翻译"
                  >
                    <SwapIcon size={22} />
                  </button>

                  {/* 主按钮：再次播放 / 停止 */}
                  <button
                    onClick={handlePlayToggle}
                    className={`group relative flex-1 h-[84px] rounded-[28px] inline-flex items-center justify-center gap-3 active:scale-[0.99] transition-all overflow-hidden ${
                      isSpeaking
                        ? "bg-white/10 ring-2 ring-white/30"
                        : "bg-gradient-to-br from-[#7C3AED] via-[#A855F7] to-[#EC4899] shadow-[0_18px_60px_rgba(168,85,247,0.55)] ring-1 ring-white/20"
                    }`}
                  >
                    {isSpeaking && (
                      <span className="absolute inset-0 bg-gradient-to-br from-white/10 via-white/0 to-white/10" />
                    )}
                    <div className="relative z-10 w-11 h-11 rounded-full bg-white/15 ring-1 ring-white/25 flex items-center justify-center">
                      {isSpeaking ? (
                        <StopIcon size={22} className="text-white" />
                      ) : (
                        <PlayIcon size={26} className="text-white ml-1" />
                      )}
                    </div>
                    <span className="relative z-10 text-[20px] font-bold text-white tracking-wide">
                      {isSpeaking ? "播放中 · 点击停止" : "再次播放语音"}
                    </span>
                    {isSpeaking && (
                      <span className="relative z-10 ml-2 inline-flex items-center gap-1 text-[14px] text-white/80 font-medium">
                        <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)] animate-pulse" />
                        LIVE
                      </span>
                    )}
                  </button>

                  {/* 右侧：提示点 */}
                  <button
                    onClick={handlePlayToggle}
                    className="w-14 h-14 rounded-full bg-white/8 ring-1 ring-white/18 hover:bg-white/14 text-white/90 inline-flex items-center justify-center active:scale-95 transition-all"
                    aria-label="重新播放"
                    title="重新播放"
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12a9 9 0 1 1-3.3-6.9" />
                      <path d="M21 3v6h-6" />
                    </svg>
                  </button>
                </div>

                {/* 底部辅助提示 */}
                <div className="mt-3 text-center text-[11px] text-white/40">
                  展示模式 · 给司机 / 店员 / 工作人员看 · 按 ESC 或右上角 ✕ 退出
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
