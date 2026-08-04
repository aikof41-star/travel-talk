"use client";

import Link from "next/link";
import { useApp, LANGUAGES } from "@/context/AppContext";
import { StarIcon } from "./Icons";
import { useTTS } from "@/hooks/useTTS";
import { useEffect } from "react";
import type { Phrase } from "@/types";

interface PhraseListItemProps {
  phrase: Phrase;
  index?: number;
}

export function PhraseListItem({ phrase, index = 0 }: PhraseListItemProps) {
  const { sourceLang, targetLang, toggleFavorite, isFavorite, addHistory } =
    useApp();
  const { speak, isSpeaking } = useTTS();
  const fav = isFavorite(phrase.id);
  const sourceText = phrase.translations[sourceLang];
  const targetText = phrase.translations[targetLang];

  const quickSpeak = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    speak(targetText, targetLang);
  };

  // 进入展示页时记录历史（由跳转前触发）
  const href = `/phrase/${phrase.id}`;

  return (
    <Link
      href={href}
      onClick={() => addHistory(phrase.id, targetLang)}
      className="group w-full block fade-in"
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <div className="relative w-full glass rounded-2xl p-4 transition-all duration-300 active:scale-[0.98] hover:bg-white/[0.07]">
        {/* 顶部条 */}
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-white/50 flex-wrap min-w-0">
            <span className="px-1.5 py-0.5 rounded-md bg-white/5 border border-white/10 whitespace-nowrap flex-shrink-0">
              {LANGUAGES[sourceLang].flag} {LANGUAGES[sourceLang].nativeName}
            </span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-50 flex-shrink-0"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
            <span className="px-1.5 py-0.5 rounded-md bg-white/5 border border-white/10 whitespace-nowrap flex-shrink-0">
              {LANGUAGES[targetLang].flag} {LANGUAGES[targetLang].nativeName}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(phrase.id);
            }}
            className={`flex items-center justify-center w-9 h-9 rounded-xl transition-all active:scale-90 flex-shrink-0 ${
              fav
                ? "bg-accent-yellow/15 text-accent-yellow ring-1 ring-accent-yellow/30"
                : "bg-white/5 text-white/60 hover:text-white hover:bg-white/10"
            }`}
            aria-label={fav ? "取消收藏" : "收藏"}
          >
            <StarIcon size={18} filled={fav} />
          </button>
        </div>

        {/* 文本区 */}
        <div className="mt-3 space-y-2.5">
          <p className="text-base text-white/80 leading-relaxed break-words">
            {sourceText}
          </p>
          <div className="flex items-start justify-between gap-3">
            <p className="text-lg font-semibold text-white leading-relaxed flex-1 break-words">
              {targetText}
            </p>
            <button
              onClick={quickSpeak}
              className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
                isSpeaking
                  ? "bg-accent-purple/25 text-accent-purple ring-1 ring-accent-purple/40"
                  : "bg-white/10 text-white/90 hover:bg-white/15"
              }`}
              aria-label="播放语音"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
