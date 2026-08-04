import type { Phrase, CategorySlug } from "@/types";

export const PHRASES: Phrase[] = [
  // ======== 交通出行 ========
  {
    id: "t1",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请送我到这里",
      en: "Please take me here",
      ja: "ここまで連れて行ってください",
      ko: "여기로 데려다 주세요",
    },
  },
  {
    id: "t2",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "我要去机场",
      en: "I want to go to the airport",
      ja: "空港まで行きたいです",
      ko: "공항에 가고 싶어요",
    },
  },
  {
    id: "t3",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "这里哪里可以打车？",
      en: "Where can I get a taxi here?",
      ja: "ここでタクシーはどこで捕まえられますか？",
      ko: "여기서 택시를 어디서 탈 수 있나요?",
    },
  },
  {
    id: "t4",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请在这里停车",
      en: "Please stop here",
      ja: "ここで止めてください",
      ko: "여기서 세워 주세요",
    },
  },
  {
    id: "t5",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "我用扫码付款",
      en: "I'll pay by scanning the QR code",
      ja: "QRコードで支払います",
      ko: "QR코드로 결제할게요",
    },
  },
  {
    id: "t6",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "这是我的酒店地址",
      en: "This is my hotel address",
      ja: "これが私のホテルの住所です",
      ko: "이게 제 호텔 주소예요",
    },
  },
  {
    id: "t7",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "到火车站怎么走？",
      en: "How do I get to the train station?",
      ja: "駅へはどう行けばいいですか？",
      ko: "기차역에 가려면 어떻게 가야 하나요?",
    },
  },

  // ======== 餐厅用餐 ========
  {
    id: "r1",
    categorySlug: "restaurant",
    builtIn: true,
    translations: {
      zh: "请给我菜单",
      en: "May I have the menu, please?",
      ja: "メニューをください",
      ko: "메뉴 좀 주세요",
    },
  },
  {
    id: "r2",
    categorySlug: "restaurant",
    builtIn: true,
    translations: {
      zh: "有什么推荐菜吗？",
      en: "What do you recommend?",
      ja: "おすすめ料理は何ですか？",
      ko: "추천 메뉴가 뭐예요?",
    },
  },
  {
    id: "r3",
    categorySlug: "restaurant",
    builtIn: true,
    translations: {
      zh: "我对花生过敏",
      en: "I'm allergic to peanuts",
      ja: "ピーナッツアレルギーがあります",
      ko: "땅콩 알레르기가 있어요",
    },
  },
  {
    id: "r4",
    categorySlug: "restaurant",
    builtIn: true,
    translations: {
      zh: "可以打包吗？",
      en: "Can I get this to go?",
      ja: "テイクアウトできますか？",
      ko: "포장해 주실 수 있나요?",
    },
  },
  {
    id: "r5",
    categorySlug: "restaurant",
    builtIn: true,
    translations: {
      zh: "买单",
      en: "The check, please",
      ja: "お会計お願いします",
      ko: "계산해 주세요",
    },
  },
  {
    id: "r6",
    categorySlug: "restaurant",
    builtIn: true,
    translations: {
      zh: "请给我一杯水",
      en: "A glass of water, please",
      ja: "水をください",
      ko: "물 한 잔 주세요",
    },
  },
  {
    id: "r7",
    categorySlug: "restaurant",
    builtIn: true,
    translations: {
      zh: "辣吗？",
      en: "Is it spicy?",
      ja: "辛いですか？",
      ko: "매워요?",
    },
  },

  // ======== 酒店住宿 ========
  {
    id: "h1",
    categorySlug: "hotel",
    builtIn: true,
    translations: {
      zh: "我要办理入住",
      en: "I'd like to check in",
      ja: "チェックインしたいです",
      ko: "체크인하고 싶어요",
    },
  },
  {
    id: "h2",
    categorySlug: "hotel",
    builtIn: true,
    translations: {
      zh: "我要退房",
      en: "I'd like to check out",
      ja: "チェックアウトしたいです",
      ko: "체크아웃하고 싶어요",
    },
  },
  {
    id: "h3",
    categorySlug: "hotel",
    builtIn: true,
    translations: {
      zh: "我需要两张房卡",
      en: "I need two key cards",
      ja: "ルームキーを2枚ください",
      ko: "룸 카드 두 장 주세요",
    },
  },
  {
    id: "h4",
    categorySlug: "hotel",
    builtIn: true,
    translations: {
      zh: "房间没有热水",
      en: "There's no hot water in the room",
      ja: "部屋にお湯が出ません",
      ko: "방에 온수가 안 나와요",
    },
  },
  {
    id: "h5",
    categorySlug: "hotel",
    builtIn: true,
    translations: {
      zh: "请帮我叫出租车",
      en: "Could you call a taxi for me?",
      ja: "タクシーを呼んでいただけますか？",
      ko: "택시 불러주시겠어요?",
    },
  },
  {
    id: "h6",
    categorySlug: "hotel",
    builtIn: true,
    translations: {
      zh: "请问WiFi密码是多少？",
      en: "What's the WiFi password?",
      ja: "WiFiのパスワードを教えてください",
      ko: "WiFi 비밀번호가 뭐예요?",
    },
  },

  // ======== 购物付款 ========
  {
    id: "s1",
    categorySlug: "shopping",
    builtIn: true,
    translations: {
      zh: "这个多少钱？",
      en: "How much is this?",
      ja: "これはいくらですか？",
      ko: "이거 얼마예요?",
    },
  },
  {
    id: "s2",
    categorySlug: "shopping",
    builtIn: true,
    translations: {
      zh: "可以试穿吗？",
      en: "Can I try it on?",
      ja: "試着できますか？",
      ko: "입어봐도 되나요?",
    },
  },
  {
    id: "s3",
    categorySlug: "shopping",
    builtIn: true,
    translations: {
      zh: "可以退税吗？",
      en: "Is this tax-free?",
      ja: "免税になりますか？",
      ko: "택스리프트 되나요?",
    },
  },
  {
    id: "s4",
    categorySlug: "shopping",
    builtIn: true,
    translations: {
      zh: "可以便宜一点吗？",
      en: "Can you give me a discount?",
      ja: "安くなりますか？",
      ko: "깎아 주실 수 있나요?",
    },
  },
  {
    id: "s5",
    categorySlug: "shopping",
    builtIn: true,
    translations: {
      zh: "我要刷卡",
      en: "I'll pay by card",
      ja: "カードで支払います",
      ko: "카드로 결제할게요",
    },
  },
  {
    id: "s6",
    categorySlug: "shopping",
    builtIn: true,
    translations: {
      zh: "有小一点的尺寸吗？",
      en: "Do you have a smaller size?",
      ja: "もっと小さいサイズはありますか？",
      ko: "더 작은 사이즈 있나요?",
    },
  },

  // ======== 紧急求助 ========
  {
    id: "e1",
    categorySlug: "emergency",
    builtIn: true,
    translations: {
      zh: "请帮帮我！",
      en: "Please help me!",
      ja: "助けてください！",
      ko: "도와주세요!",
    },
  },
  {
    id: "e2",
    categorySlug: "emergency",
    builtIn: true,
    translations: {
      zh: "我需要医生",
      en: "I need a doctor",
      ja: "医者が必要です",
      ko: "의사가 필요해요",
    },
  },
  {
    id: "e3",
    categorySlug: "emergency",
    builtIn: true,
    translations: {
      zh: "请报警",
      en: "Please call the police",
      ja: "警察を呼んでください",
      ko: "경찰 불러주세요",
    },
  },
  {
    id: "e4",
    categorySlug: "emergency",
    builtIn: true,
    translations: {
      zh: "我迷路了",
      en: "I'm lost",
      ja: "道に迷いました",
      ko: "길을 잃었어요",
    },
  },
  {
    id: "e5",
    categorySlug: "emergency",
    builtIn: true,
    translations: {
      zh: "请叫救护车",
      en: "Please call an ambulance",
      ja: "救急車を呼んでください",
      ko: "구급차 불러주세요",
    },
  },
  {
    id: "e6",
    categorySlug: "emergency",
    builtIn: true,
    translations: {
      zh: "我的护照丢了",
      en: "I lost my passport",
      ja: "パスポートをなくしました",
      ko: "여권을 잃어버렸어요",
    },
  },

  // ======== 日常交流 ========
  {
    id: "d1",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "谢谢",
      en: "Thank you",
      ja: "ありがとうございます",
      ko: "감사합니다",
    },
  },
  {
    id: "d2",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "对不起",
      en: "I'm sorry",
      ja: "すみません",
      ko: "죄송합니다",
    },
  },
  {
    id: "d3",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "我不会说英语",
      en: "I don't speak English",
      ja: "英語が話せません",
      ko: "영어 못해요",
    },
  },
  {
    id: "d4",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "请说慢一点",
      en: "Please speak more slowly",
      ja: "もっとゆっくり話してください",
      ko: "천천히 말해 주세요",
    },
  },
  {
    id: "d5",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "可以帮我拍照吗？",
      en: "Could you take a photo for me?",
      ja: "写真を撮っていただけますか？",
      ko: "사진 좀 찍어주시겠어요?",
    },
  },
  {
    id: "d6",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "你好",
      en: "Hello",
      ja: "こんにちは",
      ko: "안녕하세요",
    },
  },
  {
    id: "d7",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "是的 / 好的",
      en: "Yes",
      ja: "はい",
      ko: "네",
    },
  },
  {
    id: "d8",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "不是 / 不用",
      en: "No",
      ja: "いいえ",
      ko: "아니요",
    },
  },
  {
    id: "d9",
    categorySlug: "daily",
    builtIn: true,
    translations: {
      zh: "洗手间在哪里？",
      en: "Where is the restroom?",
      ja: "トイレはどこですか？",
      ko: "화장실이 어디예요?",
    },
  },
];

// 按分类索引短语
export function getPhrasesByCategory(
  slug: CategorySlug
): Phrase[] {
  return PHRASES.filter((p) => p.categorySlug === slug);
}

// 根据 id 获取短语（支持内置 PHRASES + localStorage 自定义短语）
export function getPhraseById(id: string): Phrase | undefined {
  // 1. 先查内置
  const builtIn = PHRASES.find((p) => p.id === id);
  if (builtIn) return builtIn;
  // 2. 再查自定义（localStorage key 要和 AppContext 一致）
  try {
    const raw =
      typeof window !== "undefined"
        ? window.localStorage.getItem("travel-talk:customPhrases")
        : null;
    if (raw) {
      const list = JSON.parse(raw) as Phrase[];
      if (Array.isArray(list)) {
        const custom = list.find((p) => p.id === id);
        if (custom) return custom;
      }
    }
  } catch (_) {
    /* ignore */
  }
  return undefined;
}
