import { useCallback, useEffect, useState } from "react";
import { readLS, writeLS } from "./storage";

/** 7 项固定字段：酒店地址、姓名、护照号、我的电话、紧急联系人、航班号、酒店电话 */
export type PersonalInfoKey =
  | "hotelAddress"
  | "name"
  | "passportNo"
  | "phone"
  | "emergencyContact"
  | "flightNo"
  | "hotelPhone";

export interface PersonalInfo {
  hotelAddress: string;
  name: string;
  passportNo: string;
  phone: string;
  emergencyContact: string;
  flightNo: string;
  hotelPhone: string;
}

export const KEY_PERSONAL_INFO = "travel-talk:personalInfo";

export const PERSONAL_INFO_META: Array<{
  key: PersonalInfoKey;
  label: string;            // 中文标题
  placeholder: string;      // 占位
  category: "交通/住宿" | "身份证明" | "紧急联络"; // 分组
  // 用于在句子中匹配 {{中文Key}} 的变量名（比如「酒店地址」）
  zhToken: string;
}> = [
  {
    key: "hotelAddress",
    label: "我的酒店地址",
    placeholder: "例：〒650-0034 兵庫県神戸市中央区京町25",
    category: "交通/住宿",
    zhToken: "酒店地址",
  },
  {
    key: "hotelPhone",
    label: "酒店电话",
    placeholder: "例：078-331-XXXX",
    category: "交通/住宿",
    zhToken: "酒店电话",
  },
  {
    key: "flightNo",
    label: "航班号",
    placeholder: "例：NH921 / MU521",
    category: "交通/住宿",
    zhToken: "航班号",
  },
  {
    key: "name",
    label: "我的姓名",
    placeholder: "例：Aiko / 李 明",
    category: "身份证明",
    zhToken: "姓名",
  },
  {
    key: "passportNo",
    label: "护照号码",
    placeholder: "例：E12345678",
    category: "身份证明",
    zhToken: "护照号",
  },
  {
    key: "phone",
    label: "我的电话号码",
    placeholder: "例：+86 138 XXXX XXXX",
    category: "紧急联络",
    zhToken: "我的电话",
  },
  {
    key: "emergencyContact",
    label: "紧急联系人",
    placeholder: "例：母亲 Lina +81 90-XXXX-XXXX",
    category: "紧急联络",
    zhToken: "紧急联系人",
  },
];

export const DEFAULT_PERSONAL_INFO: PersonalInfo = {
  hotelAddress: "",
  hotelPhone: "",
  flightNo: "",
  name: "",
  passportNo: "",
  phone: "",
  emergencyContact: "",
};

/** 把「酒店地址」这种中文 Key 映射成 PersonalInfoKey */
export const ZHTOKEN_TO_KEY: Record<string, PersonalInfoKey> =
  PERSONAL_INFO_META.reduce((acc, m) => {
    acc[m.zhToken] = m.key;
    return acc;
  }, {} as Record<string, PersonalInfoKey>);

/** 将一段文本里的 {{酒店地址}}/{{护照号}} 等占位符替换成用户保存的 PersonalInfo 值。
 *  未填的值用「—」占位（但在 UI 上会额外提示"请先填写个人信息"）。
 */
export function injectPersonalInfo(text: string, info: PersonalInfo | null): string {
  if (!text) return "";
  const infoReady = info ?? DEFAULT_PERSONAL_INFO;
  return text.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (raw, token) => {
    const t = (token as string).trim();
    const key = ZHTOKEN_TO_KEY[t];
    if (!key) return raw;
    const val = infoReady[key];
    return val && val.trim() ? val : "—";
  });
}

/** 判断文本里是否包含任意 PersonalInfo 变量占位符 */
export function containsPInfoPlaceholder(text: string): boolean {
  return /\{\{\s*[^}]+\s*\}\}/.test(text || "");
}

/** 判断 PersonalInfo 是否"有内容"（用来在 UI 上判断是否需提示"去补充"） */
export function isAnyPInfoFilled(info: PersonalInfo | null): boolean {
  if (!info) return false;
  return PERSONAL_INFO_META.some((m) => (info[m.key] || "").trim().length > 0);
}

/** 统一读取 hook：返回当前 PersonalInfo + set + 重置 + 持久化 */
export function usePersonalInfo() {
  const [info, setInfo] = useState<PersonalInfo>(DEFAULT_PERSONAL_INFO);
  const [ready, setReady] = useState(false);

  // 初始读取
  useEffect(() => {
    try {
      const raw = readLS<PersonalInfo | null>(KEY_PERSONAL_INFO, null);
      if (raw && typeof raw === "object") {
        setInfo({ ...DEFAULT_PERSONAL_INFO, ...raw });
      }
    } catch {
      /* ignore */
    } finally {
      setReady(true);
    }
  }, []);

  const setField = useCallback((key: PersonalInfoKey, value: string) => {
    setInfo((prev) => {
      const next = { ...prev, [key]: value };
      writeLS<PersonalInfo>(KEY_PERSONAL_INFO, next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setInfo(DEFAULT_PERSONAL_INFO);
    writeLS<PersonalInfo>(KEY_PERSONAL_INFO, DEFAULT_PERSONAL_INFO);
  }, []);

  const patch = useCallback((patchObj: Partial<PersonalInfo>) => {
    setInfo((prev) => {
      const next = { ...prev, ...patchObj };
      writeLS<PersonalInfo>(KEY_PERSONAL_INFO, next);
      return next;
    });
  }, []);

  return { info, setField, patch, reset, ready };
}
