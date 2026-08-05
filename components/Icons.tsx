import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

const baseProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

// 交通出行 - 出租车
export function TaxiIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M5 17h14M6 17l-2-4 2-5a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 5-2 4" />
      <path d="M7 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
      <path d="M9 7h6" />
    </svg>
  );
}

// 餐厅用餐 - 刀叉
export function RestaurantIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M6 3v7a3 3 0 0 0 3 3v8" />
      <path d="M12 3v18" />
      <path d="M15 11c0-3 3-4 3-8 0 0-3 0-3 3v5Zm0 0 3 10" />
      <path d="M6 3c0 3 0 4 3 4" />
    </svg>
  );
}

// 酒店住宿
export function HotelIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M3 21V10l9-6 9 6v11" />
      <path d="M3 21h18" />
      <path d="M8 21v-4h8v4" />
      <path d="M9 12h.01M15 12h.01M9 9h.01M15 9h.01" />
    </svg>
  );
}

// 购物付款
export function ShoppingIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <rect x="5" y="6" width="14" height="15" rx="2" />
      <path d="M9 6V5a3 3 0 0 1 6 0v1" />
      <path d="M9 12h6" />
    </svg>
  );
}

// 紧急求助 - 医疗箱
export function EmergencyIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <rect x="4" y="7" width="16" height="14" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M12 12v6M9 15h6" />
    </svg>
  );
}

// 日常交流 - 爱心
export function HeartIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  );
}

// 我的收藏 - 星星
export function StarIcon({
  size = 28,
  filled = false,
  ...rest
}: IconProps & { filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      {...baseProps}
      fill={filled ? "currentColor" : "none"}
      {...rest}
    >
      <path d="M12 3.5l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6L3.2 9.9l6.1-.9L12 3.5Z" />
    </svg>
  );
}

// 语言切换 - 地球
export function GlobeIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

// 历史记录
export function HistoryIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

// 设置
export function SettingsIcon({ size = 24, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  );
}

// 返回箭头
export function BackIcon({ size = 24, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

// 右箭头
export function ChevronRightIcon({ size = 24, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

// 播放按钮
export function PlayIcon({ size = 40, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
      <path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

// 停止按钮
export function StopIcon({ size = 32, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

// 交换图标（语言对调）
export function SwapIcon({ size = 20, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M7 10h14l-4-4M17 14H3l4 4" />
    </svg>
  );
}

// 清空图标
export function TrashIcon({ size = 20, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

// 扫描
export function ScanIcon({ size = 24, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M3 7V4h3M17 4h3v3M21 17v3h-3M7 21H4v-3" />
      <path d="M3 12h18" />
    </svg>
  );
}

// 编辑笔
export function PencilEditIcon({ size = 20, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
    </svg>
  );
}

// 盾牌（个人信息本地安全标识）
export function ShieldIcon({ size = 22, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-4Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

// 横屏/全屏扩展
export function ExpandLandscapeIcon({ size = 22, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...rest}>
      <path d="M3 8V5a2 2 0 0 1 2-2h3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M21 16v3a2 2 0 0 1-2 2h-3" />
      <path d="M15 9h3v3M9 15H6v-3" />
    </svg>
  );
}

// 旋转设备（提示切横屏）
export function RotateDeviceIcon({ size = 22, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...rest}>
      <path d="M14.5 3h-5A2.5 2.5 0 0 0 7 5.5V7" />
      <path d="M17 21v-1.5A2.5 2.5 0 0 0 14.5 17h-5A2.5 2.5 0 0 0 7 19.5V21" />
      <path d="M7 10V5.5A2.5 2.5 0 0 1 9.5 3h1v0" />
      <path d="M7 14v4.5A2.5 2.5 0 0 0 9.5 21h1v0" />
      <path d="M21 12a9 9 0 0 0-2.34-5.94" />
      <path d="M18.66 17.94A9 9 0 0 1 12 21" />
      <path d="M22 7v5h-5" />
    </svg>
  );
}

// 麦克风
export function MicIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <rect x="9" y="3" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

// 声波波形
export function WaveIcon({ size = 24, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M6 12v0M10 9v6M14 7v10M18 10v4" />
    </svg>
  );
}

// 加号（添加自定义按钮用）
export function PlusIcon({ size = 28, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} {...baseProps} {...rest}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

// 主图标映射
export type IconKey =
  | "taxi"
  | "restaurant"
  | "hotel"
  | "shopping"
  | "emergency"
  | "heart"
  | "star"
  | "globe"
  | "history"
  | "settings";

export function IconByKey({
  name,
  size = 32,
  ...rest
}: { name: IconKey } & IconProps) {
  const p = { size, ...rest };
  switch (name) {
    case "taxi":
      return <TaxiIcon {...p} />;
    case "restaurant":
      return <RestaurantIcon {...p} />;
    case "hotel":
      return <HotelIcon {...p} />;
    case "shopping":
      return <ShoppingIcon {...p} />;
    case "emergency":
      return <EmergencyIcon {...p} />;
    case "heart":
      return <HeartIcon {...p} />;
    case "star":
      return <StarIcon {...p} />;
    case "globe":
      return <GlobeIcon {...p} />;
    case "history":
      return <HistoryIcon {...p} />;
    case "settings":
      return <SettingsIcon {...p} />;
  }
}
