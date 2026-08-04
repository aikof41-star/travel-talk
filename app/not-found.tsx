"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center px-6">
      <div className="text-center max-w-xs">
        <div className="relative w-24 h-24 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent-purple to-accent-blue blur-2xl opacity-40" />
          <div className="relative w-full h-full rounded-full glass ring-1 ring-white/15 flex items-center justify-center">
            <span className="text-3xl">🗺️</span>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">
          走到哪里啦？
        </h1>
        <p className="text-sm text-white/55 mb-7 leading-relaxed">
          这个页面不存在，或者路线走偏了。让我们回到起点重新开始吧！
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center w-full h-12 px-6 rounded-2xl bg-gradient-to-br from-accent-purple to-accent-blue text-white font-semibold shadow-glow active:scale-95 transition-all"
        >
          返回首页
        </Link>
      </div>
    </main>
  );
}
