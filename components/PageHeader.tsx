"use client";

import Link from "next/link";
import { BackIcon } from "./Icons";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
  showBack?: boolean;
  backHref?: string;
}

export function PageHeader({
  title,
  subtitle,
  rightAction,
  showBack = true,
  backHref = "/",
}: PageHeaderProps) {
  return (
    <div className="sticky top-0 z-30 backdrop-blur-xl bg-dark-900/70 border-b border-white/5">
      <div className="max-w-md mx-auto px-5 pt-4 pb-4">
        <div className="flex items-center justify-between min-h-[44px]">
          <div className="flex items-center gap-3">
            {showBack && (
              <Link
                href={backHref}
                className="flex items-center justify-center w-10 h-10 rounded-xl glass hover:bg-white/10 active:scale-95 transition-all"
                aria-label="返回"
              >
                <BackIcon size={22} className="text-white/90" />
              </Link>
            )}
            <div className="min-w-0">
              <h1 className="text-xl font-semibold text-white truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-white/60 mt-0.5 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {rightAction}
        </div>
      </div>
    </div>
  );
}
