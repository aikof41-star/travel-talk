"use client";

import Link from "next/link";
import type { ReactNode, MouseEvent } from "react";
import type { CardGradient, CardSize } from "@/types";

// 渐变配置 —— 限量高级珠宝色系
// 灵感：玫瑰金、薄荷海、紫水晶、莓果粉、琥珀金、极光蓝、黑金、午夜紫罗兰、青礁湖
const GRADIENTS: Record<CardGradient, string> = {
  // —— 经典通用 ——
  "purple-pink":
    "bg-gradient-to-br from-[#7C3AED] via-[#A855F7] to-[#EC4899]",
  blue: "bg-gradient-to-br from-[#2563EB] via-[#3B82F6] to-[#60A5FA]",
  "orange-yellow":
    "bg-gradient-to-br from-[#D97706] via-[#F59E0B] to-[#FBBF24]",
  green:
    "bg-gradient-to-br from-[#16A34A] via-[#22C55E] to-[#4ADE80]",
  purple:
    "bg-gradient-to-br from-[#6D28D9] via-[#8B5CF6] to-[#A78BFA]",
  "red-orange":
    "bg-gradient-to-br from-[#DC2626] via-[#F97316] to-[#FB923C]",
  dark: "bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E293B]",
  "purple-dark":
    "bg-gradient-to-br from-[#3B0764] via-[#4C1D95] to-[#1E1B4B]",
  "cyan-dark":
    "bg-gradient-to-br from-[#083344] via-[#0E7490] to-[#155E75]",
  // —— 限量高级珠宝色 ——
  // 玫瑰金香槟（交通）：柔粉+铜金+奶油橘，日落贵妇感
  "rose-gold":
    "bg-gradient-to-br from-[#F472B6] via-[#FB7185] to-[#F59E0B]",
  // 薄荷海（餐厅）：玉石绿+蒂芙尼蓝+深海青，夏日限定
  "mint-ocean":
    "bg-gradient-to-br from-[#14B8A6] via-[#2DD4BF] to-[#0EA5E9]",
  // 琥珀金（酒店）：琥珀+蜂蜜+焦糖金，五星酒店既视感
  "amber-champagne":
    "bg-gradient-to-br from-[#F59E0B] via-[#EAB308] to-[#F97316]",
  // 紫水晶（购物）：薰衣草+深紫+皇家蓝，贵气珠宝盒
  amethyst:
    "bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#6366F1]",
  // 莓果红（紧急）：覆盆子+红莓+桃红，醒目但不刺眼
  "berry-rush":
    "bg-gradient-to-br from-[#E11D48] via-[#F43F5E] to-[#F472B6]",
  // 极光蓝（日常）：北极青+冰川蓝+紫色光晕，北欧限量
  "aurora-blue":
    "bg-gradient-to-br from-[#06B6D4] via-[#38BDF8] to-[#8B5CF6]",
  // 黑金黑曜石（收藏）：深空黑+金箔点缀+宝石蓝光，旗舰款
  "obsidian-gold":
    "bg-gradient-to-br from-[#0F172A] via-[#1e293b] to-[#422006]",
  // 午夜紫罗兰（语言切换）：深紫+夜蓝+星辰，限量礼盒感
  "midnight-violet":
    "bg-gradient-to-br from-[#312E81] via-[#4C1D95] to-[#0F172A]",
  // 青礁湖（历史记录）：松石蓝+碧绿+海青，海岛限定
  "teal-lagoon":
    "bg-gradient-to-br from-[#0D9488] via-[#0891B2] to-[#164E63]",
};

// 尺寸对应的 tailwind 类。
// col-span-x 基于 3 列 grid；若在 2 列容器内使用需在父级覆盖。
// 高度使用 min-h（内容驱动自适应）而非固定 h + overflow-hidden，避免中文/长标题在小屏手机被裁切。
const SIZES: Record<CardSize, { cols: string; rows: string }> = {
  // 跨 2 列（3列网格中约 2/3 宽），最小 164px，副标题两行也装得下
  xl: { cols: "col-span-2", rows: "min-h-[164px]" },
  // 跨 2 列（3列网格中约 2/3 宽），最小 128px
  lg: { cols: "col-span-2", rows: "min-h-[128px]" },
  // 跨 1 列，最小 164px
  md: { cols: "col-span-1", rows: "min-h-[164px]" },
  // 跨 1 列，最小 128px
  sm: { cols: "col-span-1", rows: "min-h-[128px]" },
  // 跨 3 列（全宽），最小 112px，装下主/副标题加图标
  wide: { cols: "col-span-3", rows: "min-h-[112px]" },
};

interface DashboardCardProps {
  href: string;
  icon: ReactNode;
  title: string;
  subtitle?: string;
  gradient: CardGradient;
  size: CardSize;
  shadowClass?: string;
  badge?: string;
  onClick?: (e: MouseEvent) => void;
  showArrow?: boolean;
}

export function DashboardCard({
  href,
  icon,
  title,
  subtitle,
  gradient,
  size,
  shadowClass = "shadow-glow-sm",
  badge,
  onClick,
  showArrow = false,
}: DashboardCardProps) {
  const sizeCls = SIZES[size];
  const gradientCls = GRADIENTS[gradient];

  const content = (
    <div
      className={`group relative w-full h-full rounded-3xl ${sizeCls.rows} ${gradientCls} ${shadowClass} transition-all duration-300 active:scale-[0.97]`}
    >
      {/* 内阴影 + 光泽层 */}
      <div className="absolute inset-0 rounded-3xl ring-1 ring-white/20 pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent rounded-t-3xl pointer-events-none" />

      {/* 背景光斑 */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />

      {/* 内容 */}
      <div className="relative z-10 h-full w-full p-4 sm:p-5 flex flex-col justify-between gap-3 text-white">
        <div className="flex items-start justify-between gap-2">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 backdrop-blur-sm ring-1 ring-white/25 flex items-center justify-center text-white shadow-inner flex-shrink-0">
            {icon}
          </div>
          {badge && (
            <div className="px-2.5 py-1 rounded-full bg-white/20 text-xs font-medium backdrop-blur-sm ring-1 ring-white/25 flex-shrink-0 whitespace-nowrap">
              {badge}
            </div>
          )}
        </div>
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-lg sm:text-xl font-semibold leading-tight break-words drop-shadow-sm">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-[13px] sm:text-sm text-white/85 leading-snug break-words line-clamp-2">
                {subtitle}
              </p>
            )}
          </div>
          {showArrow && (
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white/15 ring-1 ring-white/25 flex items-center justify-center opacity-90 group-hover:translate-x-0.5 transition-transform">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return onClick ? (
    <button
      onClick={onClick}
      className={`${sizeCls.cols} w-full h-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-3xl flex`}
    >
      <div className="w-full">{content}</div>
    </button>
  ) : (
    <Link
      href={href}
      className={`${sizeCls.cols} w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-3xl flex`}
    >
      <div className="w-full">{content}</div>
    </Link>
  );
}
