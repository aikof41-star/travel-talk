"use client";

import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { useApp, LANGUAGES } from "@/context/AppContext";
import { PHRASES } from "@/data/phrases";
import { CATEGORIES } from "@/data/categories";
import {
  GlobeIcon,
  StarIcon,
  HistoryIcon,
  SettingsIcon,
  ChevronRightIcon,
  TrashIcon,
  ShieldIcon,
} from "@/components/Icons";
import { VoiceSettings } from "@/components/VoiceSettings";
import { isAnyPInfoFilled, usePersonalInfo } from "@/context/personalInfo";

export default function SettingsPage() {
  const { sourceLang, targetLang, favorites, history, clearHistory } = useApp();
  const { info: pInfo, ready: pReady } = usePersonalInfo();
  const pinfoDone = pReady && isAnyPInfoFilled(pInfo);
  const pinfoCount = pReady
    ? (Object.values(pInfo || {}).filter((v) => typeof v === "string" && v.trim() !== "").length)
    : 0;

  const stats = [
    { label: "内置短句", value: PHRASES.length },
    { label: "分类数量", value: CATEGORIES.length },
    { label: "我的收藏", value: favorites.length },
    { label: "使用记录", value: history.length },
  ];

  const SettingRow = ({
    icon,
    title,
    subtitle,
    right,
    onClick,
    danger,
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    right?: React.ReactNode;
    onClick?: () => void;
    danger?: boolean;
  }) => {
    const content = (
      <div
        className={`flex items-center gap-4 p-4 transition-all ${
          onClick ? "active:scale-[0.98] hover:bg-white/[0.07] cursor-pointer" : ""
        }`}
      >
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 ring-1 ${
            danger
              ? "bg-accent-red/10 ring-accent-red/25 text-accent-red"
              : "bg-white/5 ring-white/10 text-white/80"
          }`}
        >
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div
            className={`text-[15px] font-medium leading-tight ${
              danger ? "text-accent-red" : "text-white"
            }`}
          >
            {title}
          </div>
          {subtitle && (
            <div className="text-xs text-white/45 mt-1 leading-snug">
              {subtitle}
            </div>
          )}
        </div>
        {right}
      </div>
    );

    return onClick ? (
      <div onClick={onClick}>{content}</div>
    ) : (
      content
    );
  };

  return (
    <main className="min-h-screen w-full">
      <PageHeader title="设置" subtitle="关于 Travel Talk" />

      <div className="max-w-md mx-auto px-5 pt-4 pb-32 space-y-5">
        {/* 顶部统计卡片 */}
        <section className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-br from-accent-purple/15 via-accent-blue/10 to-transparent ring-1 ring-white/10 backdrop-blur-xl fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-blue shadow-glow flex items-center justify-center ring-1 ring-white/20">
              <span className="text-xl text-white font-bold">TT</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white leading-tight">
                Travel Talk
              </h2>
              <p className="text-xs text-white/55 mt-0.5">
                MVP · v0.1.0
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl bg-white/5 ring-1 ring-white/10 p-3 text-center"
              >
                <p className="text-2xl font-bold text-white leading-none">
                  {s.value}
                </p>
                <p className="mt-2 text-[11px] text-white/50">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 偏好设置 */}
        <section className="glass rounded-2xl overflow-hidden fade-in" style={{ animationDelay: "50ms" }}>
          <div className="px-4 pt-4 pb-2 text-[11px] text-white/40 tracking-wider uppercase">
            偏好
          </div>
          <Link href="/languages" className="block border-t border-white/5">
            <SettingRow
              icon={<GlobeIcon size={20} />}
              title="语言设置"
              subtitle={`${LANGUAGES[sourceLang].nativeName} → ${LANGUAGES[targetLang].nativeName}`}
              right={
                <ChevronRightIcon size={18} className="text-white/30" />
              }
            />
          </Link>
          <Link href="/favorites" className="block border-t border-white/5">
            <SettingRow
              icon={<StarIcon size={20} filled={favorites.length > 0} />}
              title="我的收藏"
              subtitle={
                favorites.length > 0
                  ? `已收藏 ${favorites.length} 句`
                  : "暂无收藏"
              }
              right={
                <ChevronRightIcon size={18} className="text-white/30" />
              }
            />
          </Link>
          <Link href="/history" className="block border-t border-white/5">
            <SettingRow
              icon={<HistoryIcon size={20} />}
              title="历史记录"
              subtitle={
                history.length > 0
                  ? `最近使用 ${history.length} 条`
                  : "暂无记录"
              }
              right={
                <ChevronRightIcon size={18} className="text-white/30" />
              }
            />
          </Link>
          <Link href="/personal-info" className="block border-t border-white/5">
            <SettingRow
              icon={<ShieldIcon size={20} />}
              title="个人固定信息 Personal Info"
              subtitle={
                pReady
                  ? pinfoDone
                    ? `已填 ${pinfoCount}/7 项 · 酒店地址、护照、电话…`
                    : "未填写 · 点击去补充（数据只存本机）"
                  : "加载中…"
              }
              right={
                <div className="flex items-center gap-2">
                  {pReady && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        pinfoDone
                          ? "bg-accent-blue/10 ring-1 ring-accent-blue/30 text-accent-blue"
                          : "bg-amber-400/10 ring-1 ring-amber-300/40 text-amber-200"
                      }`}
                    >
                      {pinfoDone ? "✓ 已填" : "⚠️ 待补充"}
                    </span>
                  )}
                  <ChevronRightIcon size={18} className="text-white/30" />
                </div>
              }
            />
          </Link>
        </section>

        {/* 语音与朗读设置 */}
        <section className="fade-in" style={{ animationDelay: "90ms" }}>
          <div className="px-1 mb-3 text-[11px] text-white/40 tracking-wider uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent-purple animate-pulse" />
            朗读音色 · 女声优先 · 可逐个试听
          </div>
          <VoiceSettings />
        </section>

        {/* 数据管理 */}
        <section className="glass rounded-2xl overflow-hidden fade-in" style={{ animationDelay: "200ms" }}>
          <div className="px-4 pt-4 pb-2 text-[11px] text-white/40 tracking-wider uppercase">
            数据管理
          </div>
          <SettingRow
            icon={<TrashIcon size={20} />}
            title="清空历史记录"
            subtitle={
              history.length > 0
                ? `将删除 ${history.length} 条使用记录`
                : "历史记录已空"
            }
            danger={history.length > 0}
            onClick={() => {
              if (history.length === 0) return;
              if (confirm("确定清空所有历史记录吗？此操作不可撤销。")) {
                clearHistory();
              }
            }}
          />
        </section>

        {/* 关于 */}
        <section className="glass rounded-2xl overflow-hidden fade-in" style={{ animationDelay: "150ms" }}>
          <div className="px-4 pt-4 pb-2 text-[11px] text-white/40 tracking-wider uppercase">
            关于
          </div>
          <SettingRow
            icon={<SettingsIcon size={20} />}
            title="产品说明"
            subtitle="Travel Talk 是为旅行者设计的快捷沟通工具。点击预设短句即可全屏展示翻译并自动播放语音，无需输入文字。"
          />
        </section>

        {/* 版权 */}
        <p className="text-center text-xs text-white/30 py-4 leading-relaxed">
          Made with ♥ for travelers
          <br />
          © 2025 Travel Talk MVP
        </p>
      </div>
    </main>
  );
}
