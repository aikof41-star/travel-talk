// 语言代码
export type LanguageCode = "zh" | "en" | "ja" | "ko";

// 语言信息
export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag: string;
  // Web Speech API 的 lang 属性值
  speechLang: string;
}

// 分类 slug
export type CategorySlug =
  | "transport"
  | "restaurant"
  | "hotel"
  | "shopping"
  | "emergency"
  | "daily";

// 卡片尺寸类型
export type CardSize = "xl" | "lg" | "md" | "sm" | "wide";

// 卡片渐变主题（限量高级珠宝色系列）
export type CardGradient =
  | "purple-pink"
  | "blue"
  | "orange-yellow"
  | "green"
  | "purple"
  | "red-orange"
  | "dark"
  | "purple-dark"
  | "cyan-dark"
  // —— 限量珠宝色 ——
  | "rose-gold"       // 玫瑰金香槟
  | "mint-ocean"      // 薄荷海
  | "amber-champagne" // 琥珀金
  | "amethyst"        // 紫水晶
  | "berry-rush"      // 莓果粉
  | "aurora-blue"     // 极光蓝
  | "obsidian-gold"   // 黑金黑曜石
  | "midnight-violet" // 午夜紫罗兰
  | "teal-lagoon";    // 青礁湖

// 分类信息
export interface Category {
  slug: CategorySlug;
  icon: string; // emoji 或自定义标识，这里用图标组件 key
  title: string;
  subtitle: string;
  gradient: CardGradient;
  shadowClass: string; // 对应 tailwind shadow-glow-xxx
  size: CardSize; // 卡片尺寸
  count?: number; // 短语数量
}

// 多语言翻译文本
export type Translation = Record<LanguageCode, string>;

// 短句
export interface Phrase {
  id: string;
  categorySlug: CategorySlug;
  translations: Translation;
  // 是否系统内置（不可删除）
  builtIn?: boolean;
  // 限量色系：主要给自定义卡片和详情页大背景使用，内置卡也可以按需覆盖
  gradient?: CardGradient;
  shadowClass?: string;
}

// 历史记录项
export interface HistoryItem {
  phraseId: string;
  timestamp: number;
  targetLang: LanguageCode;
}

// 功能模块（非分类，如收藏、语言切换等）
export interface QuickAction {
  key: "favorites" | "languages" | "history" | "settings";
  icon: string;
  title: string;
  subtitle: string;
  gradient: CardGradient;
  shadowClass: string;
  size: CardSize;
  badge?: string; // 角标内容，如收藏数量
}
