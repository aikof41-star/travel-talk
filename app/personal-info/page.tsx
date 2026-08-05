"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  PERSONAL_INFO_META,
  usePersonalInfo,
  type PersonalInfoKey,
} from "@/context/personalInfo";
import { ChevronRightIcon, ShieldIcon } from "@/components/Icons";

const GROUP_ORDER: Array<"交通/住宿" | "身份证明" | "紧急联络"> = [
  "交通/住宿",
  "身份证明",
  "紧急联络",
];

export default function PersonalInfoPage() {
  const { info, setField, ready } = usePersonalInfo();
  const router = useRouter();

  // 统计已填多少项，顶部做进度条
  const { filled, total, pct } = useMemo(() => {
    const totalN = PERSONAL_INFO_META.length;
    const filledN = PERSONAL_INFO_META.filter((m) => (info[m.key] || "").trim().length > 0).length;
    return {
      filled: filledN,
      total: totalN,
      pct: Math.round((filledN / totalN) * 100),
    };
  }, [info]);

  useEffect(() => {
    // 防止切页水合闪烁
  }, []);

  const grouped = useMemo(() => {
    const g: Record<string, typeof PERSONAL_INFO_META> = {};
    for (const m of PERSONAL_INFO_META) {
      if (!g[m.category]) g[m.category] = [];
      g[m.category].push(m);
    }
    return g;
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-dark-900">
      {/* 背景极光（和首页保持一致的毛玻璃氛围） */}
      <div className="pointer-events-none fixed inset-0 -z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#0B1220_0%,_#05070E_55%,_#020308_100%)]" />
        <div
          className="absolute -top-32 -left-24 w-[140%] h-[520px] opacity-60 blur-3xl mix-blend-screen animate-aurora-slow"
          style={{
            backgroundImage:
              "radial-gradient(38% 60% at 20% 45%, rgba(99,102,241,0.55), transparent 60%), radial-gradient(30% 55% at 55% 30%, rgba(236,72,153,0.45), transparent 62%), radial-gradient(32% 60% at 85% 55%, rgba(34,211,238,0.40), transparent 62%)",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_45%,_rgba(0,0,0,0.55)_100%)]" />
      </div>

      <div className="relative z-10 max-w-md mx-auto px-5 pt-6 pb-28">
        {/* 顶部：返回 + 标题 */}
        <header className="flex items-center justify-between mb-5 fade-in">
          <button
            onClick={() => router.back()}
            className="h-10 w-10 rounded-2xl bg-white/5 hover:bg-white/10 ring-1 ring-white/10 inline-flex items-center justify-center text-white/80 active:scale-95 transition-all"
            aria-label="返回"
          >
            <ChevronRightIcon size={20} className="rotate-180 -ml-0.5" />
          </button>
          <div className="flex flex-col items-center">
            <span className="text-[10px] tracking-[0.22em] text-white/40">
              PERSONAL INFO · 安全本地保存
            </span>
          </div>
          <Link
            href="/"
            className="h-10 w-10 rounded-2xl bg-white/5 hover:bg-white/10 ring-1 ring-white/10 inline-flex items-center justify-center text-white/80 active:scale-95 transition-all"
            aria-label="首页"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11l9-8 9 8" />
              <path d="M5 10v10h14V10" />
            </svg>
          </Link>
        </header>

        <div className="fade-in" style={{ animationDelay: "40ms" }}>
          <div className="flex items-start gap-3 mb-1">
            <div className="mt-0.5 h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-cyan-400 inline-flex items-center justify-center shadow-[0_12px_35px_rgba(168,85,247,0.45)] ring-1 ring-white/20">
              <ShieldIcon size={20} className="text-white" strokeWidth={1.9} />
            </div>
            <div className="min-w-0 flex-1">
              <h1
                className="text-[26px] font-extrabold leading-tight tracking-tight"
                style={{
                  backgroundImage:
                    "linear-gradient(110deg, #ffffff 0%, #c7d2fe 35%, #f5d0fe 60%, #a5f3fc 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                  WebkitTextFillColor: "transparent",
                  filter: "drop-shadow(0 1px 10px rgba(129,140,248,0.22))",
                }}
              >
                个人固定信息
              </h1>
              <p className="mt-1.5 text-[13px] text-white/60 leading-relaxed break-words">
                只保存在你这台设备本地浏览器，不会上传服务器。下次打车、入住、海关出示酒店地址/护照/航班时，短句会自动带出内容。
              </p>
            </div>
          </div>

          {/* 进度条：已填 X / Y 项 */}
          <div className="mt-5 rounded-3xl glass-light p-4 border border-white/15 shadow-[0_14px_45px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between mb-2.5">
              <div className="text-[12px] text-white/70 font-semibold inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
                已填写 {filled} / {total} 项
              </div>
              <div className="text-[11px] text-white/50 font-medium">{pct}%</div>
            </div>
            <div className="h-2 w-full rounded-full bg-black/30 border border-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${pct}%`,
                  backgroundImage:
                    "linear-gradient(90deg, rgba(56,189,248,1) 0%, rgba(168,85,247,1) 50%, rgba(236,72,153,1) 100%)",
                  boxShadow: "0 0 20px rgba(168,85,247,0.5)",
                }}
              />
            </div>
            {filled === 0 && ready && (
              <p className="mt-3 text-[11px] text-amber-200/90 leading-snug inline-flex items-start gap-1.5">
                <span className="mt-0.5">⚠️</span>
                <span>
                  第一次使用建议先填「酒店地址」和「我的电话」。之后点首页「交通」里的「司机您好，请送我到以下地址：」会自动带上，不用每次复制粘贴。
                </span>
              </p>
            )}
          </div>
        </div>

        {/* 分组输入表单 */}
        {GROUP_ORDER.map((group, gi) => (
          <section
            key={group}
            className="mt-6 fade-in"
            style={{ animationDelay: `${80 + gi * 60}ms` }}
          >
            <h2 className="mb-2.5 px-1 text-[11px] uppercase tracking-[0.22em] text-white/40 font-semibold">
              {group}
            </h2>
            <div className="rounded-3xl glass border border-white/10 divide-y divide-white/5 overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.35)]">
              {grouped[group]?.map((m, i) => {
                const val = (info?.[m.key as PersonalInfoKey] || "") as string;
                const hasVal = val.trim().length > 0;
                return (
                  <label
                    key={m.key}
                    htmlFor={`pinfo-${m.key}`}
                    className="block px-4 py-3.5 transition-all hover:bg-white/[0.03] active:bg-white/[0.04] cursor-text"
                  >
                    <div className="flex items-center justify-between mb-1.5 gap-3">
                      <div className="text-[12px] font-semibold text-white/80 inline-flex items-center gap-1.5 min-w-0">
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{
                            background: hasVal
                              ? "linear-gradient(135deg,#10b981,#06b6d4)"
                              : "rgba(255,255,255,0.25)",
                            boxShadow: hasVal ? "0 0 8px rgba(16,185,129,0.6)" : "none",
                          }}
                        />
                        <span className="truncate">{m.label}</span>
                        <span className="text-[10px] text-white/35 font-normal">
                          {{
                            "酒店地址": "{{酒店地址}}",
                            "酒店电话": "{{酒店电话}}",
                            "航班号": "{{航班号}}",
                            "我的姓名": "{{姓名}}",
                            "护照号码": "{{护照号}}",
                            "我的电话号码": "{{我的电话}}",
                            "紧急联系人": "{{紧急联系人}}",
                          }[m.label]}
                        </span>
                      </div>
                      {hasVal && (
                        <span className="text-[10px] text-emerald-300/90 font-semibold shrink-0">
                          已保存
                        </span>
                      )}
                    </div>
                    {m.key === "hotelAddress" || m.key === "emergencyContact" ? (
                      <textarea
                        id={`pinfo-${m.key}`}
                        rows={3}
                        value={val}
                        onChange={(e) => setField(m.key, e.target.value)}
                        placeholder={m.placeholder}
                        spellCheck={false}
                        autoCorrect="off"
                        autoCapitalize="off"
                        className="w-full resize-none rounded-2xl bg-black/30 border border-white/10 focus:border-accent-cyan/60 outline-none transition-all text-[14px] leading-relaxed text-white placeholder:text-white/30 placeholder:font-normal px-3.5 py-2.5 shadow-inner"
                      />
                    ) : (
                      <input
                        id={`pinfo-${m.key}`}
                        value={val}
                        onChange={(e) => setField(m.key, e.target.value)}
                        placeholder={m.placeholder}
                        spellCheck={false}
                        autoCorrect="off"
                        autoCapitalize="off"
                        type="text"
                        className="w-full h-11 rounded-2xl bg-black/30 border border-white/10 focus:border-accent-cyan/60 outline-none transition-all text-[14px] text-white placeholder:text-white/30 placeholder:font-normal px-3.5 shadow-inner"
                      />
                    )}
                  </label>
                );
              })}
            </div>
          </section>
        ))}

        {/* 底部：跳回首页 */}
        <div className="mt-8 flex items-center justify-center">
          <Link
            href="/"
            className="h-12 rounded-[26px] px-6 bg-gradient-to-br from-[#8B5CF6] via-[#A855F7] to-[#EC4899] text-white text-[14px] font-semibold shadow-[0_14px_40px_rgba(168,85,247,0.5)] ring-1 ring-white/20 active:scale-[0.98] transition-all inline-flex items-center gap-2"
          >
            <span>完成，回首页试用短句</span>
            <ChevronRightIcon size={18} strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </main>
  );
}
