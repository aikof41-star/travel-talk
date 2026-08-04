import type { Language, LanguageCode } from "@/types";

export const LANGUAGES: Record<LanguageCode, Language> = {
  zh: {
    code: "zh",
    name: "Chinese",
    nativeName: "中文",
    flag: "🇨🇳",
    speechLang: "zh-CN",
  },
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    flag: "🇺🇸",
    speechLang: "en-US",
  },
  ja: {
    code: "ja",
    name: "Japanese",
    nativeName: "日本語",
    flag: "🇯🇵",
    speechLang: "ja-JP",
  },
  ko: {
    code: "ko",
    name: "Korean",
    nativeName: "한국어",
    flag: "🇰🇷",
    speechLang: "ko-KR",
  },
};

export const LANGUAGE_LIST: LanguageCode[] = ["zh", "en", "ja", "ko"];

// 默认源语言和目标语言
export const DEFAULT_SOURCE_LANG: LanguageCode = "zh";
export const DEFAULT_TARGET_LANG: LanguageCode = "en";
