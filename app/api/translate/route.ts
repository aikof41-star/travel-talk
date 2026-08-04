import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LangCode = "zh" | "en" | "ja" | "ko";

interface ReqBody {
  text?: string;
  from?: LangCode;
  to?: LangCode[];
}

interface Resp {
  ok: boolean;
  translations?: Partial<Record<LangCode, string>>;
  error?: string;
}

// 把我们内部的 LangCode 映射到 Google 翻译接口可接受的 tl/sl 参数
function toGoogleLang(code: LangCode): string {
  switch (code) {
    case "zh":
      return "zh-CN";
    case "en":
      return "en";
    case "ja":
      return "ja";
    case "ko":
      return "ko";
    default:
      return code;
  }
}

// 单条翻译：使用 Google 公开的 translate_a/single 端点（免 Key，匿名，服务端调用绕过 CORS）
async function translateOne(
  text: string,
  from: LangCode,
  to: LangCode
): Promise<string> {
  const sl = toGoogleLang(from);
  const tl = toGoogleLang(to);
  const q = encodeURIComponent(text);
  const url =
    `https://translate.googleapis.com/translate_a/single` +
    `?client=gtx&sl=${sl}&tl=${tl}&dt=t&dj=1&source=input&q=${q}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "application/json, text/plain, */*",
        "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8,zh;q=0.7",
      },
      next: { revalidate: 0 },
      signal: ctrl.signal,
    });
    if (!res.ok) {
      throw new Error(`translate HTTP ${res.status}`);
    }
    // Google 返回格式: { sentences: [{ trans: "..." , orig: "..." , ... }, ...] } (因 dj=1)
    // 兼容老格式也有 [[["译文","原文",null,null,...],...],...,...]
    const raw = await res.text();
    let out = "";
    try {
      const data = JSON.parse(raw);
      if (data && Array.isArray(data.sentences) && data.sentences.length > 0) {
        out = data.sentences
          .map((s: { trans?: string }) => s?.trans ?? "")
          .join("")
          .trim();
      } else if (Array.isArray(data) && Array.isArray(data[0])) {
        out = data[0]
          .map((row: string[]) => (Array.isArray(row) ? row[0] : ""))
          .join("")
          .trim();
      }
    } catch {
      // 某些情况下返回带 BOM 或格式异常，尝试从数组里直接 substring 提取
      const m = raw.match(/^\[\[\["([\s\S]*?)",/);
      if (m) out = JSON.parse(`"${m[1].replace(/"/g, '\\"')}"`);
    }
    if (!out) throw new Error("empty translation result");
    return out;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as ReqBody | null;
    const text = (body?.text ?? "").toString().trim();
    if (!text) {
      return NextResponse.json({ ok: false, error: "text is required" } as Resp, {
        status: 400,
      });
    }
    if (text.length > 500) {
      return NextResponse.json(
        { ok: false, error: "text too long (max 500 chars)" } as Resp,
        { status: 400 }
      );
    }
    const from: LangCode = body?.from ?? "zh";
    const tos: LangCode[] =
      body?.to && Array.isArray(body.to) && body.to.length > 0
        ? (body.to.filter((t) => typeof t === "string") as LangCode[])
        : (["en", "ja", "ko"] as LangCode[]);

    // 并发翻译所有目标语言，任一失败不影响其他
    const tasks = tos.map(async (to) => {
      if (to === from) {
        return { to, value: text };
      }
      try {
        const v = await translateOne(text, from, to);
        return { to, value: v };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { to, value: "", error: msg } as const;
      }
    });
    const results = await Promise.all(tasks);
    const translations: Partial<Record<LangCode, string>> = {};
    const failed: string[] = [];
    for (const r of results) {
      if (r.value) translations[r.to] = r.value;
      else failed.push(r.to);
    }
    return NextResponse.json({
      ok: Object.keys(translations).length > 0,
      translations,
      error: failed.length ? `failed langs: ${failed.join(",")}` : undefined,
    } as Resp);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, error: `server error: ${msg}` } as Resp,
      { status: 500 }
    );
  }
}
