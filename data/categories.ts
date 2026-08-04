import type { Category, QuickAction } from "@/types";

// 限量高级配色：莫兰迪霓虹 × 珠宝色 × 玻璃拟态
// 灵感：玫瑰金香槟、紫水晶、薄荷海、莓果粉、琥珀金、极光蓝
export const CATEGORIES: Category[] = [
  {
    slug: "transport",
    icon: "taxi",
    title: "交通出行",
    subtitle: "打车 · 问路 · 公交",
    gradient: "rose-gold",
    shadowClass: "shadow-glow-rose",
    size: "xl",
  },
  {
    slug: "restaurant",
    icon: "restaurant",
    title: "餐厅用餐",
    subtitle: "点餐 · 过敏 · 打包",
    gradient: "mint-ocean",
    shadowClass: "shadow-glow-mint",
    size: "md",
  },
  {
    slug: "hotel",
    icon: "hotel",
    title: "酒店住宿",
    subtitle: "入住 · 设施 · 服务",
    gradient: "amber-champagne",
    shadowClass: "shadow-glow-amber",
    size: "sm",
  },
  {
    slug: "shopping",
    icon: "shopping",
    title: "购物付款",
    subtitle: "价格 · 试穿 · 退税",
    gradient: "amethyst",
    shadowClass: "shadow-glow",
    size: "lg",
  },
  {
    slug: "emergency",
    icon: "emergency",
    title: "紧急求助",
    subtitle: "求助 · 报警 · 医疗",
    gradient: "berry-rush",
    shadowClass: "shadow-glow-berry",
    size: "lg",
  },
  {
    slug: "daily",
    icon: "heart",
    title: "日常交流",
    subtitle: "问候 · 帮助 · 其他",
    gradient: "aurora-blue",
    shadowClass: "shadow-glow-cyan",
    size: "md",
  },
];

export const QUICK_ACTIONS: QuickAction[] = [
  {
    key: "favorites",
    icon: "star",
    title: "我的常用语",
    subtitle: "收藏 + 你自定义的常用句",
    gradient: "obsidian-gold",
    shadowClass: "shadow-glow-gold",
    size: "wide",
  },
  {
    key: "languages",
    icon: "globe",
    title: "切换语言",
    subtitle: "当前：中文 → 英文",
    gradient: "midnight-violet",
    shadowClass: "shadow-glow",
    size: "sm",
  },
  {
    key: "history",
    icon: "history",
    title: "历史记录",
    subtitle: "查看最近使用",
    gradient: "teal-lagoon",
    shadowClass: "shadow-glow-cyan",
    size: "sm",
  },
];
