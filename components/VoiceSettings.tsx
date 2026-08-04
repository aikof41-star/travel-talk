"use client";

import { useEffect, useMemo, useState } from "react";
import { useApp, LANGUAGES } from "@/context/AppContext";
import type { LanguageCode } from "@/types";
import {
  listVoicesByLang,
  pickBestVoice,
  getVoicesSafe,
  type TTSVoiceInfo,
} from "@/lib/ttsVoices";
import { PlayIcon, StopIcon } from "./Icons";

const PREVIEW_SENTENCES: Record<LanguageCode, string> = {
  zh: "您好，祝您旅途愉快，有什么可以帮您？",
  en: "Hello, welcome and enjoy your trip! How can I help you?",
  ja: "こんにちは、ようこそ。良い旅を！何かお手伝いできますか？",
  ko: "안녕하세요, 여행을 즐기세요! 무엇을 도와드릴까요?",
};

export function VoiceSettings() {
  const {
    languages,
    voicePrefs,
    setVoicePref,
    ttsRate,
    setTtsRate,
    ttsPitch,
    setTtsPitch,
  } = useApp();

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speakingLang, setSpeakingLang] = useState<LanguageCode | null>(null);

  // 加载系统语音（Safari 是异步的，要监听事件）
  useEffect(() => {
    let alive = true;
    const load = () => {
      if (!alive) return;
      const list = getVoicesSafe();
      setVoices(list);
    };
    load();
    if (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof (window as any).speechSynthesis?.addEventListener === "function"
    ) {
      (window as any).speechSynthesis.addEventListener(
        "voiceschanged",
        load
      );
      return () => {
        alive = false;
        try {
          (window as any).speechSynthesis.removeEventListener(
            "voiceschanged",
            load
          );
        } catch {
          /* ignore */
        }
      };
    }
    return () => {
      alive = false;
    };
  }, []);

  const byLangList = useMemo(
    () =>
      languages.reduce((acc, code) => {
        acc[code] = listVoicesByLang(voices, code) as TTSVoiceInfo[];
        return acc;
      }, {} as Record<LanguageCode, TTSVoiceInfo[]>),
    [languages, voices]
  );

  const autoBest = useMemo(
    () =>
      languages.reduce((acc, code) => {
        acc[code] = pickBestVoice(voices, code);
        return acc;
      }, {} as Record<LanguageCode, SpeechSynthesisVoice | null>),
    [languages, voices]
  );

  const playPreview = (lang: LanguageCode, voiceName?: string) => {
    if (typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(PREVIEW_SENTENCES[lang]);
      u.lang = LANGUAGES[lang].speechLang;
      u.rate = ttsRate;
      u.pitch = ttsPitch;
      const pick = pickBestVoice(voices, lang, voiceName ?? voicePrefs[lang]);
      if (pick) u.voice = pick;
      setSpeakingLang(lang);
      u.onend = () => setSpeakingLang((l) => (l === lang ? null : l));
      u.onerror = () => setSpeakingLang((l) => (l === lang ? null : l));
      window.speechSynthesis.speak(u);
    } catch {
      setSpeakingLang(null);
    }
  };

  const stopAll = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
    setSpeakingLang(null);
  };

  return (
    <div className="space-y-6">
      {/* 语速 / 音调 */}
      <div className="glass rounded-2xl p-4 space-y-5">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[14px] font-medium text-white">
              语速
            </label>
            <span className="text-xs text-white/60 tabular-nums">
              {ttsRate.toFixed(2)}×
            </span>
          </div>
          <input
            type="range"
            min={0.6}
            max={1.4}
            step={0.02}
            value={ttsRate}
            onChange={(e) => setTtsRate(Number(e.target.value))}
            className="w-full h-2 rounded-full bg-white/10 accent-accent-purple cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-white/40 mt-1">
            <span>慢（自然）</span>
            <span>快</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[14px] font-medium text-white">
              音调
            </label>
            <span className="text-xs text-white/60 tabular-nums">
              {ttsPitch.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={0.8}
            max={1.6}
            step={0.02}
            value={ttsPitch}
            onChange={(e) => setTtsPitch(Number(e.target.value))}
            className="w-full h-2 rounded-full bg-white/10 accent-accent-purple cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-white/40 mt-1">
            <span>低沉</span>
            <span>柔和女声（默认）</span>
            <span>高</span>
          </div>
        </div>

        <button
          onClick={speakingLang ? stopAll : () => playPreview("zh")}
          className="w-full h-11 rounded-xl bg-gradient-to-r from-accent-purple/90 to-accent-blue/90 text-white text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-glow"
        >
          {speakingLang ? (
            <>
              <StopIcon size={18} />
              停止试听
            </>
          ) : (
            <>
              <PlayIcon size={18} />
              试听当前参数（中文示例）
            </>
          )}
        </button>
      </div>

      {/* 各语言音色选择 */}
      {languages.map((code) => {
        const list = byLangList[code] || [];
        const selected = voicePrefs[code] ?? undefined;
        const autoVoice = autoBest[code];
        const total = list.length;

        return (
          <div key={code} className="glass rounded-2xl overflow-hidden">
            <div className="px-4 pt-4 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">{LANGUAGES[code].flag}</span>
                <div>
                  <div className="text-[15px] font-semibold text-white leading-tight">
                    {LANGUAGES[code].nativeName} 音色
                  </div>
                  <div className="text-[11px] text-white/45 mt-0.5">
                    共 {total} 个可用语音 · 默认自动选择女生高质量
                  </div>
                </div>
              </div>
            </div>

            {/* 自动（推荐女声）*/}
            <div className="px-4 pb-2">
              <button
                onClick={() => {
                  setVoicePref(code, null);
                  setTimeout(() => playPreview(code), 30);
                }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all active:scale-[0.98] ${
                  !selected
                    ? "bg-accent-purple/15 ring-2 ring-accent-purple/40"
                    : "bg-white/5 hover:bg-white/[0.08]"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    !selected
                      ? "bg-accent-purple/25 text-white"
                      : "bg-white/5 text-white/70"
                  }`}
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
                    <path d="M12 3a7 7 0 0 0-7 7c0 5 7 11 7 11s7-6 7-11a7 7 0 0 0-7-7Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <div className="text-[14px] font-medium text-white leading-tight">
                    自动（推荐 · 女声）
                  </div>
                  <div className="text-[11px] text-white/50 mt-0.5 truncate">
                    {autoVoice
                      ? `系统将使用：${autoVoice.name}${
                          !autoVoice.localService ? " · 云端高质量" : ""
                        }`
                      : "根据你的设备自动挑选最自然的女声"}
                  </div>
                </div>
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    if (speakingLang === code) stopAll();
                    else {
                      setVoicePref(code, null);
                      setTimeout(() => playPreview(code), 20);
                    }
                  }}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                    speakingLang === code
                      ? "bg-accent-purple/25 text-accent-purple"
                      : "bg-white/5 text-white/70 hover:bg-white/10"
                  }`}
                  aria-label="试听"
                >
                  {speakingLang === code ? (
                    <StopIcon size={16} />
                  ) : (
                    <PlayIcon size={16} />
                  )}
                </div>
              </button>
            </div>

            {/* 语音列表 */}
            {total > 0 && (
              <div className="px-4 pb-4 space-y-1.5 max-h-[360px] overflow-y-auto no-scrollbar">
                {list.map((v) => {
                  const isActive = selected === v.name;
                  return (
                    <button
                      key={v.name}
                      onClick={() => {
                        setVoicePref(code, v.name);
                        setTimeout(() => playPreview(code, v.name), 30);
                      }}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all active:scale-[0.98] ${
                        isActive
                          ? "bg-accent-blue/15 ring-2 ring-accent-blue/40"
                          : "bg-white/5 hover:bg-white/[0.08]"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-lg ${
                          isActive
                            ? "bg-accent-blue/25 text-white"
                            : "bg-white/5 text-white/80"
                        }`}
                      >
                        {LANGUAGES[code].flag}
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <div className="text-[14px] font-medium text-white leading-tight truncate">
                          {v.name}
                        </div>
                        <div className="text-[11px] text-white/50 mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <span className="px-1.5 py-0.5 rounded bg-white/5 text-[10px]">
                            {v.localService ? "本地" : "云端（更自然）"}
                          </span>
                          {v.default && (
                            <span className="px-1.5 py-0.5 rounded bg-white/5 text-[10px]">
                              默认
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          if (speakingLang === code && isActive) stopAll();
                          else {
                            setVoicePref(code, v.name);
                            setTimeout(() => playPreview(code, v.name), 20);
                          }
                        }}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                          speakingLang === code && isActive
                            ? "bg-accent-blue/25 text-accent-blue"
                            : "bg-white/5 text-white/70 hover:bg-white/10"
                        }`}
                        aria-label="试听"
                      >
                        {speakingLang === code && isActive ? (
                          <StopIcon size={16} />
                        ) : (
                          <PlayIcon size={16} />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {total === 0 && (
              <div className="px-4 pb-4">
                <div className="p-3 rounded-xl bg-white/5 text-center text-xs text-white/50 leading-relaxed">
                  当前浏览器未提供{LANGUAGES[code].nativeName}语音。
                  <br />
                  请尝试使用 Safari / Chrome 并安装系统语音包以获得最佳效果。
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
