"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import type { LanguageCode, HistoryItem, Phrase, Translation } from "@/types";
import {
  LANGUAGES,
  DEFAULT_SOURCE_LANG,
  DEFAULT_TARGET_LANG,
  LANGUAGE_LIST,
} from "@/data/languages";
import { PHRASES as BUILT_IN_PHRASES } from "@/data/phrases";

// 每种语言用户选中的语音名（可为 null = 自动优选女声）
export type VoicePrefs = Partial<Record<LanguageCode, string | null>>;

interface AppContextValue {
  // 语言
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  setSourceLang: (l: LanguageCode) => void;
  setTargetLang: (l: LanguageCode) => void;
  swapLangs: () => void;
  languages: typeof LANGUAGE_LIST;

  // 收藏
  favorites: string[];
  toggleFavorite: (phraseId: string) => void;
  isFavorite: (phraseId: string) => boolean;

  // 历史记录
  history: HistoryItem[];
  addHistory: (phraseId: string, targetLang: LanguageCode) => void;
  clearHistory: () => void;

  // TTS 语音偏好（每种语言一个语音名，null 表示自动选择高质量女声）
  voicePrefs: VoicePrefs;
  setVoicePref: (lang: LanguageCode, name: string | null) => void;
  // TTS 语速（0.5 - 1.5）
  ttsRate: number;
  setTtsRate: (v: number) => void;
  // TTS 音调（0.5 - 1.8），女声偏好时可略提高
  ttsPitch: number;
  setTtsPitch: (v: number) => void;

  // —— 自定义短语（我的常用语核心能力）——
  customPhrases: Phrase[];
  /** 合并后的全量短语：内置 + 用户自定义 */
  allPhrases: Phrase[];
  /**
   * 添加自定义常用句。
   * 只需给翻译表，系统会自动分配 id；
   * 允许只填部分语言，缺失语言会回退为中文。
   */
  addCustomPhrase: (translations: Partial<Translation> & { zh: string }) => Phrase;
  /** 更新用户自定义句（只允许更新自定义） */
  updateCustomPhrase: (
    customId: string,
    translations: Partial<Translation> & { zh: string }
  ) => boolean;
  /** 删除用户自定义句（只允许删除自定义） */
  removeCustomPhrase: (customId: string) => void;
  /** 为收藏的内置短语增加「自定义标签名」（原需求"收藏支持编辑名称"） */
  setFavoriteLabel: (phraseId: string, label: string | null) => void;
  /** 获取收藏自定义标签名（若无则返回 null） */
  getFavoriteLabel: (phraseId: string) => string | null;
  /** id → Phrase（先查自定义再查内置） */
  getPhraseAny: (id: string) => Phrase | undefined;
  /** 只返回「我的常用语」：用户收藏的 + 所有自定义常用句（不重复） */
  myPhrases: Phrase[];
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const STORAGE_PREFIX = "travel-talk:";
const KEY_FAVORITES = STORAGE_PREFIX + "favorites";
const KEY_HISTORY = STORAGE_PREFIX + "history";
const KEY_SRC_LANG = STORAGE_PREFIX + "sourceLang";
const KEY_TGT_LANG = STORAGE_PREFIX + "targetLang";
const KEY_VOICE_PREFS = STORAGE_PREFIX + "voicePrefs";
const KEY_TTS_RATE = STORAGE_PREFIX + "ttsRate";
const KEY_TTS_PITCH = STORAGE_PREFIX + "ttsPitch";
const KEY_CUSTOM_PHRASES = STORAGE_PREFIX + "customPhrases";
const KEY_FAVORITE_LABELS = STORAGE_PREFIX + "favoriteLabels";
const HISTORY_MAX = 50;

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

// 给自定义短语分配「限量色系循环」，每次新增挑下一个
const CUSTOM_GRADIENT_POOL: Array<{
  gradient: Phrase["gradient"];
  shadowClass: string;
}> = [
  { gradient: "rose-gold", shadowClass: "shadow-glow-rose" },
  { gradient: "mint-ocean", shadowClass: "shadow-glow-mint" },
  { gradient: "amber-champagne", shadowClass: "shadow-glow-amber" },
  { gradient: "amethyst", shadowClass: "shadow-glow" },
  { gradient: "berry-rush", shadowClass: "shadow-glow-berry" },
  { gradient: "aurora-blue", shadowClass: "shadow-glow-cyan" },
  { gradient: "midnight-violet", shadowClass: "shadow-glow" },
  { gradient: "teal-lagoon", shadowClass: "shadow-glow-cyan" },
];

export function AppProvider({ children }: { children: ReactNode }) {
  // 语言
  const [sourceLang, setSourceLangState] =
    useState<LanguageCode>(DEFAULT_SOURCE_LANG);
  const [targetLang, setTargetLangState] =
    useState<LanguageCode>(DEFAULT_TARGET_LANG);

  // 收藏
  const [favorites, setFavorites] = useState<string[]>([]);
  // 收藏自定义标签名（短语 id → 用户自定义短名称）
  const [favoriteLabels, setFavoriteLabels] = useState<Record<string, string>>({});

  // 历史
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // TTS 偏好
  const [voicePrefs, setVoicePrefs] = useState<VoicePrefs>({});
  const [ttsRate, setTtsRateState] = useState<number>(0.92); // 略慢一点更自然
  const [ttsPitch, setTtsPitchState] = useState<number>(1.05); // 略高更像女声

  // 自定义短语
  const [customPhrases, setCustomPhrases] = useState<Phrase[]>([]);

  // 初始读取本地存储
  useEffect(() => {
    setSourceLangState(readLS<LanguageCode>(KEY_SRC_LANG, DEFAULT_SOURCE_LANG));
    setTargetLangState(readLS<LanguageCode>(KEY_TGT_LANG, DEFAULT_TARGET_LANG));
    setFavorites(readLS<string[]>(KEY_FAVORITES, []));
    setFavoriteLabels(readLS<Record<string, string>>(KEY_FAVORITE_LABELS, {}));
    setHistory(readLS<HistoryItem[]>(KEY_HISTORY, []));
    setVoicePrefs(readLS<VoicePrefs>(KEY_VOICE_PREFS, {}));
    setTtsRateState(
      clamp(Number(readLS<number | null>(KEY_TTS_RATE, null) ?? 0.92), 0.5, 1.5)
    );
    setTtsPitchState(
      clamp(Number(readLS<number | null>(KEY_TTS_PITCH, null) ?? 1.05), 0.5, 1.8)
    );
    // 数据迁移：之前版本会把「未填写的 en/ja/ko」兜底成中文，
    // 现在改策略为留空并在 UI 上明确提示。如果非中文字段与中文完全一致，
    // 且不是明显的"其实真的译文就和中文一样"的常见短词（字数>2 且明显不是外语），
    // 则清空这些字段当作未填写 —— 保守起见，只要非中文字段 == zh 就清空，
    // 以避免详情页上出现「上方小字是中文、下方大字也是中文」的假象。
    const raw = readLS<Phrase[]>(KEY_CUSTOM_PHRASES, []);
    const migrated: Phrase[] = raw.map((p) => {
      if (p.builtIn) return p;
      const zh = p.translations?.zh ?? "";
      const t = { ...p.translations };
      let changed = false;
      (["en", "ja", "ko"] as const).forEach((lang) => {
        if (zh && t[lang] === zh) {
          t[lang] = "";
          changed = true;
        }
      });
      return changed ? { ...p, translations: t } : p;
    });
    if (migrated.some((p, i) => p !== raw[i])) {
      writeLS<Phrase[]>(KEY_CUSTOM_PHRASES, migrated);
    }
    setCustomPhrases(migrated);
  }, []);

  const setSourceLang = useCallback((l: LanguageCode) => {
    setSourceLangState(l);
    writeLS(KEY_SRC_LANG, l);
  }, []);

  const setTargetLang = useCallback((l: LanguageCode) => {
    setTargetLangState(l);
    writeLS(KEY_TGT_LANG, l);
  }, []);

  const swapLangs = useCallback(() => {
    setSourceLangState((prev) => {
      const next = targetLang;
      writeLS(KEY_SRC_LANG, next);
      return next;
    });
    setTargetLangState((prev) => {
      const next = sourceLang;
      writeLS(KEY_TGT_LANG, next);
      return next;
    });
  }, [sourceLang, targetLang]);

  const isFavorite = useCallback(
    (phraseId: string) => favorites.includes(phraseId),
    [favorites]
  );

  const toggleFavorite = useCallback((phraseId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(phraseId);
      const next = exists
        ? prev.filter((id) => id !== phraseId)
        : [phraseId, ...prev];
      writeLS(KEY_FAVORITES, next);
      return next;
    });
  }, []);

  const addHistory = useCallback(
    (phraseId: string, targetLang: LanguageCode) => {
      setHistory((prev) => {
        const filtered = prev.filter(
          (x) => !(x.phraseId === phraseId && x.targetLang === targetLang)
        );
        const next: HistoryItem[] = [
          { phraseId, targetLang, timestamp: Date.now() },
          ...filtered,
        ].slice(0, HISTORY_MAX);
        writeLS(KEY_HISTORY, next);
        return next;
      });
    },
    []
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    writeLS<HistoryItem[]>(KEY_HISTORY, []);
  }, []);

  const setVoicePref = useCallback(
    (lang: LanguageCode, name: string | null) => {
      setVoicePrefs((prev) => {
        const next: VoicePrefs = { ...prev, [lang]: name };
        writeLS(KEY_VOICE_PREFS, next);
        return next;
      });
    },
    []
  );

  const setTtsRate = useCallback((v: number) => {
    const n = clamp(v, 0.5, 1.5);
    setTtsRateState(n);
    writeLS(KEY_TTS_RATE, n);
  }, []);

  const setTtsPitch = useCallback((v: number) => {
    const n = clamp(v, 0.5, 1.8);
    setTtsPitchState(n);
    writeLS(KEY_TTS_PITCH, n);
  }, []);

  // —— 自定义短语 CRUD ——
  const allPhrases = useMemo<Phrase[]>(
    () => [...customPhrases, ...BUILT_IN_PHRASES],
    [customPhrases]
  );

  const getPhraseAny = useCallback(
    (id: string) => allPhrases.find((p) => p.id === id),
    [allPhrases]
  );

  const addCustomPhrase = useCallback(
    (translationsIn: Partial<Translation> & { zh: string }): Phrase => {
      const zh = translationsIn.zh.trim();
      // 未填写的语言保持空字符串，不再强制用中文兜底 ——
      // 避免详情页切换到该语言时「上下都是中文」的错觉。
      // 详情页/TTS 会对空字符串做友好提示（用 zh 作为临时展示并说明）。
      const pickOr = (val: string | undefined): string => {
        const v = (val || "").trim();
        return v;
      };
      const translations: Translation = {
        zh,
        en: pickOr(translationsIn.en),
        ja: pickOr(translationsIn.ja),
        ko: pickOr(translationsIn.ko),
      };
      const pick =
        CUSTOM_GRADIENT_POOL[customPhrases.length % CUSTOM_GRADIENT_POOL.length];
      const id = `custom-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const newPhrase: Phrase = {
        id,
        categorySlug: "daily",
        builtIn: false,
        translations,
        gradient: pick.gradient,
        shadowClass: pick.shadowClass,
      };
      setCustomPhrases((prev) => {
        const next = [newPhrase, ...prev];
        writeLS<Phrase[]>(KEY_CUSTOM_PHRASES, next);
        return next;
      });
      return newPhrase;
    },
    [customPhrases.length]
  );

  const removeCustomPhrase = useCallback((customId: string) => {
    setCustomPhrases((prev) => {
      const next = prev.filter((p) => p.id !== customId);
      writeLS<Phrase[]>(KEY_CUSTOM_PHRASES, next);
      return next;
    });
    // 清理收藏/历史里对该 id 的引用
    setFavorites((prev) => {
      const n = prev.filter((x) => x !== customId);
      writeLS(KEY_FAVORITES, n);
      return n;
    });
    setFavoriteLabels((prev) => {
      if (!prev[customId]) return prev;
      const { [customId]: _drop, ...rest } = prev;
      writeLS(KEY_FAVORITE_LABELS, rest);
      return rest;
    });
    setHistory((prev) => {
      const n = prev.filter((x) => x.phraseId !== customId);
      writeLS<HistoryItem[]>(KEY_HISTORY, n);
      return n;
    });
  }, []);

  const updateCustomPhrase = useCallback(
    (
      customId: string,
      translationsIn: Partial<Translation> & { zh: string }
    ): boolean => {
      const zh = translationsIn.zh.trim();
      if (!zh) return false;
      const pickOr = (val: string | undefined): string => (val || "").trim();
      const translations: Translation = {
        zh,
        en: pickOr(translationsIn.en),
        ja: pickOr(translationsIn.ja),
        ko: pickOr(translationsIn.ko),
      };
      let updated = false;
      setCustomPhrases((prev) => {
        const idx = prev.findIndex((p) => p.id === customId);
        if (idx === -1) return prev;
        const original = prev[idx];
        if (!original || original.builtIn) return prev;
        const next = [...prev];
        next[idx] = {
          ...original,
          translations,
        };
        writeLS<Phrase[]>(KEY_CUSTOM_PHRASES, next);
        updated = true;
        return next;
      });
      return updated;
    },
    []
  );

  const setFavoriteLabel = useCallback(
    (phraseId: string, label: string | null) => {
      setFavoriteLabels((prev) => {
        const next: Record<string, string> = { ...prev };
        if (label == null || label.trim() === "") {
          delete next[phraseId];
        } else {
          next[phraseId] = label.trim();
        }
        writeLS(KEY_FAVORITE_LABELS, next);
        return next;
      });
    },
    []
  );

  const getFavoriteLabel = useCallback(
    (phraseId: string): string | null => {
      const v = favoriteLabels[phraseId];
      return v && v.trim() ? v.trim() : null;
    },
    [favoriteLabels]
  );

  // 我的常用语：所有自定义 + 已收藏的内置（去重、自定义在最前）
  const myPhrases = useMemo<Phrase[]>(() => {
    const favBuiltIn = BUILT_IN_PHRASES.filter((p) => favorites.includes(p.id));
    const seen = new Set<string>();
    const result: Phrase[] = [];
    for (const p of [...customPhrases, ...favBuiltIn]) {
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      result.push(p);
    }
    return result;
  }, [customPhrases, favorites]);

  const value: AppContextValue = {
    sourceLang,
    targetLang,
    setSourceLang,
    setTargetLang,
    swapLangs,
    languages: LANGUAGE_LIST,
    favorites,
    toggleFavorite,
    isFavorite,
    history,
    addHistory,
    clearHistory,
    voicePrefs,
    setVoicePref,
    ttsRate,
    setTtsRate,
    ttsPitch,
    setTtsPitch,
    customPhrases,
    allPhrases,
    addCustomPhrase,
    updateCustomPhrase,
    removeCustomPhrase,
    setFavoriteLabel,
    getFavoriteLabel,
    getPhraseAny,
    myPhrases,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}

export { LANGUAGES };
