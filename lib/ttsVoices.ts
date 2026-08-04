"use client";

import type { LanguageCode } from "@/types";
import { LANGUAGES } from "@/data/languages";

export interface TTSVoiceInfo {
  name: string;
  lang: string;
  voiceURI: string;
  localService: boolean;
  default: boolean;
}

/**
 * 判断语音是否是"高质量 / 自然 / 女生"优先的。
 * 分值越高越优先（-1 = 尽量避免）。
 */
export function scoreVoice(v: SpeechSynthesisVoice, langCode: LanguageCode): number {
  const name = v.name || "";
  const nameL = name.toLowerCase();
  const isRemote = !v.localService;

  let score = 0;

  // 远程语音（一般是 Google / Azure 云端高质量）更自然
  if (isRemote) score += 6;

  // === 女生 / 高质量 关键词（加分） ===
  const FEMALE_HIGH_QUALITY = [
    "tingting", // macOS 中文女声 Tingting（高质量）
    "sinji",     // macOS 粤语/普通话女声 Sinji
    "mei-jia",   // macOS 中文女声
    "samantha",  // macOS/iOS 英文女声 Samantha
    "victoria",  // macOS 英文女声
    "karen",     // macOS 英文女声
    "allison",   // macOS 英文女声
    "ava",       // iOS 英文女声
    "serena",    // macOS 日文女声 Serena
    "kyoko",     // 日文女声 Kyoko（经典女声）
    "yuna",      // 日文女声
    "yuki",      // 日文女声（常见女声）
    "mizuki",    // Windows 日文女声
    "nara",      // macOS 韩文女声 Nara
    "yuna_korean", // 韩文女声
    "miyoung",   // 韩文女声
    "heami",     // 韩文女声
    "female",    // 显式 female 标签
    "woman",     // 显式 woman 标签
    "enhanced",  // macOS "Enhanced" 高质量合成
    "premium",   // 高质量 premium 语音
    "neural",    // 神经网络合成
    "natural",   // 自然语音
    "wavenet",   // Google WaveNet（高质量）
    "studio",    // Studio 级语音
    "zh-hk",     // （如果目标是 zh）有时会被错误匹配，放在后面兜底
  ];
  for (const k of FEMALE_HIGH_QUALITY) {
    if (nameL.includes(k)) {
      score += 10;
      break;
    }
  }

  // === 低质量 / 男生 / 机器人声（减分） ===
  const LOW_QUALITY = [
    "daniel",    // macOS 英文男声
    "alex",      // 英文男声
    "fred",      // 英文男声
    "toms",      // 韩文男声 Tom
    "jun",       // 日文男声
    "otoya",     // 日文男声
    "kangkang",  // 中文男声 Kangkang
    "xiaoxiao",  // 中文 Xiaoxiao - 有些设备质量一般（相对于 Tingting）
    "hans",      // 德语男声
    "markus",    // 男声
    "male",      // 显式 male 标签
    "man",       // 显式 man 标签
    "robot",     // 机器人声
    "mono",      // 单声道/低质量
    "compact",   // 紧凑/低质量版本
  ];
  for (const k of LOW_QUALITY) {
    if (nameL.includes(k)) {
      score -= 5;
      break;
    }
  }

  // 语言完美匹配加分
  const targetLang = LANGUAGES[langCode].speechLang;
  if (v.lang === targetLang) score += 4;
  else if (v.lang && v.lang.toLowerCase().startsWith(langCode)) score += 2;
  else score -= 20; // 语言不匹配的坚决不用

  // default 略微加分（避免奇怪的语音）
  if (v.default) score += 1;

  return score;
}

/**
 * 按语言筛选可用语音，按优先级从高到低排序。
 */
export function listVoicesByLang(
  voices: SpeechSynthesisVoice[],
  langCode: LanguageCode
): TTSVoiceInfo[] {
  const targetLang = LANGUAGES[langCode].speechLang;
  return voices
    .filter(
      (v) =>
        v.lang === targetLang ||
        (v.lang && v.lang.toLowerCase().startsWith(langCode))
    )
    .map((v) => ({
      ...v,
      _score: scoreVoice(v, langCode),
    }))
    .sort((a: any, b: any) => b._score - a._score)
    .map(({ _score, ...rest }) => rest);
}

/**
 * 为给定语言选择"最自然女声"。
 * 若已指定用户偏好 voiceName，则优先使用。
 */
export function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  langCode: LanguageCode,
  preferredName?: string | null
): SpeechSynthesisVoice | null {
  const list = listVoicesByLang(voices, langCode);
  if (list.length === 0) return null;

  // 1. 优先用户指定的语音名（匹配全名或 voiceURI）
  if (preferredName) {
    const byName = voices.find(
      (v) =>
        v.name === preferredName ||
        (v.voiceURI && v.voiceURI === preferredName)
    );
    if (
      byName &&
      (byName.lang === LANGUAGES[langCode].speechLang ||
        (byName.lang && byName.lang.toLowerCase().startsWith(langCode)))
    ) {
      return byName;
    }
  }

  // 2. 返回按分数最高的（最自然女声优先）
  const top = list[0];
  return (
    voices.find(
      (v) =>
        (v.name === top.name ||
          (v.voiceURI && v.voiceURI === top.voiceURI)) &&
        (v.lang === top.lang ||
          (v.lang && v.lang.toLowerCase().startsWith(langCode)))
    ) || null
  );
}

// 稳定的 SpeechSynthesis 读取（兼容 Safari 首次加载为空的情况）
export function getVoicesSafe(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined") return [];
  if (!("speechSynthesis" in window)) return [];
  try {
    return window.speechSynthesis.getVoices() || [];
  } catch {
    return [];
  }
}
