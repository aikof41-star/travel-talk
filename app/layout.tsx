import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

export const metadata: Metadata = {
  title: "Travel Talk - 旅行沟通助手",
  description:
    "快捷旅行沟通工具，点击预设短句立即显示翻译并播放语音，让旅行沟通更简单。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0a0a0f",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased selection:bg-accent-purple/30">
        <AppProvider>
          <div className="bg-ambient" />
          <div className="relative z-10 min-h-screen">{children}</div>
        </AppProvider>
      </body>
    </html>
  );
}
