"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageCode } from "@/types";
import { LANGUAGES } from "@/data/languages";
import { pickBestVoice, getVoicesSafe } from "@/lib/ttsVoices";
import { useApp } from "@/context/AppContext";

/**
 * TTS Hook - 使用浏览器 Web Speech API 播放语音
 *
 * 特点：
 *  - 优先选择高质量女声 / 神经网络语音 / 云端增强语音
 *  - 支持用户为每种语言自定义语音名（从 AppContext 读取）
 *  - 支持自定义语速 & 音调（全局偏好）
 */
export function useTTS() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const { voicePrefs, ttsRate, ttsPitch } = useApp();

  useEffect(() => {
    setIsSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  const speak = useCallback(
    (text: string, langCode: LanguageCode) => {
      if (!isSupported || !text) return;

      try {
        window.speechSynthesis.cancel();

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = LANGUAGES[langCode].speechLang;
        // 更自然的语速 & 音调（用户可调）
        utter.rate = ttsRate;
        utter.pitch = ttsPitch;
        utter.volume = 1;

        // 选择最佳女声 / 用户偏好语音
        const voices = getVoicesSafe();
        const preferred = voicePrefs?.[langCode] ?? null;
        const chosen = pickBestVoice(voices, langCode, preferred);
        if (chosen) {
          utter.voice = chosen;
        }

        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);

        currentUtteranceRef.current = utter;
        window.speechSynthesis.speak(utter);
      } catch (e) {
        console.error("TTS error:", e);
        setIsSpeaking(false);
      }
    },
    [isSupported, ttsRate, ttsPitch, voicePrefs]
  );

  const stop = useCallback(() => {
    if (!isSupported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    setIsSpeaking(false);
  }, [isSupported]);

  return { speak, stop, isSpeaking, isSupported };
}
