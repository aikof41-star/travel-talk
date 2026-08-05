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

  // ======== 交通出行（问路 / 买票 / 坐车 / 时间 / 出站 · 日本地铁·JR·新干线高频场景） ========
  {
    id: "t8",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问这个车站怎么走？",
      en: "Excuse me, how do I get to this station?",
      ja: "この駅へはどう行けばいいですか？",
      ko: "이 역은 어떻게 가나요?",
    },
  },
  {
    id: "t9",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问 JR 站在哪里？",
      en: "Where is the JR station?",
      ja: "JRの駅はどこですか？",
      ko: "JR 역은 어디에 있나요?",
    },
  },
  {
    id: "t10",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问地铁入口在哪里？",
      en: "Where is the subway entrance?",
      ja: "地下鉄の入り口はどこですか？",
      ko: "지하철 입구가 어디예요?",
    },
  },
  {
    id: "t11",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问几号线？",
      en: "Which line is it?",
      ja: "何番線ですか？",
      ko: "몇 호선이에요?",
    },
  },
  {
    id: "t12",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问我要坐哪条线？",
      en: "Which line should I take?",
      ja: "どの線に乗ればいいですか？",
      ko: "어느 노선을 타야 하나요?",
    },
  },
  {
    id: "t13",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问应该在哪个站台等车？",
      en: "Which platform should I wait on?",
      ja: "どのホームで待てばいいですか？",
      ko: "어느 플랫폼에서 기다려야 하나요?",
    },
  },
  {
    id: "t14",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问我要在哪一站下车？",
      en: "Which station should I get off at?",
      ja: "どの駅で降りればいいですか？",
      ko: "어느 역에서 내려야 하나요?",
    },
  },
  {
    id: "t15",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问需要换乘吗？",
      en: "Do I need to transfer?",
      ja: "乗り換えは必要ですか？",
      ko: "환승해야 하나요?",
    },
  },
  {
    id: "t16",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问怎么换乘？",
      en: "How do I transfer?",
      ja: "どうやって乗り換えますか？",
      ko: "어떻게 환승하나요?",
    },
  },
  {
    id: "t17",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问出口在哪里？",
      en: "Where is the exit?",
      ja: "出口はどこですか？",
      ko: "출구가 어디예요?",
    },
  },
  {
    id: "t18",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问最近的电梯在哪里？",
      en: "Where is the nearest elevator?",
      ja: "一番近いエレベーターはどこですか？",
      ko: "가장 가까운 엘리베이터는 어디예요?",
    },
  },
  {
    id: "t19",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问最近的扶梯在哪里？",
      en: "Where is the nearest escalator?",
      ja: "一番近いエスカレーターはどこですか？",
      ko: "가장 가까운 에스컬레이터는 어디예요?",
    },
  },
  {
    id: "t20",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请帮我买这张票。",
      en: "One ticket to here, please.",
      ja: "この券を1枚ください。",
      ko: "이 표로 한 장 주세요.",
    },
  },
  {
    id: "t21",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问在哪里买票？",
      en: "Where can I buy a ticket?",
      ja: "切符はどこで買えますか？",
      ko: "표는 어디서 사나요?",
    },
  },
  {
    id: "t22",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问可以刷交通卡吗？",
      en: "Can I use a transit card?",
      ja: "交通系ICカードは使えますか？",
      ko: "교통카드 쓸 수 있나요?",
    },
  },
  {
    id: "t23",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问可以刷信用卡吗？",
      en: "Can I pay by credit card?",
      ja: "クレジットカードは使えますか？",
      ko: "신용카드로 결제할 수 있나요?",
    },
  },
  {
    id: "t24",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问可以使用 Suica / ICOCA / PASMO 吗？",
      en: "Do you accept Suica / ICOCA / PASMO?",
      ja: "Suica・ICOCA・PASMOは使えますか？",
      ko: "Suica / ICOCA / PASMO 카드를 쓸 수 있나요?",
    },
  },
  {
    id: "t25",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问这个票可以坐 JR 吗？",
      en: "Is this ticket valid for JR lines?",
      ja: "この切符でJRに乗れますか？",
      ko: "이 표로 JR을 탈 수 있나요?",
    },
  },
  {
    id: "t26",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "这是去新宿的吗？",
      en: "Does this go to Shinjuku?",
      ja: "新宿行きですか？",
      ko: "이거 신주쿠 가는 거예요?",
    },
  },
  {
    id: "t27",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "这是去东京站的吗？",
      en: "Does this go to Tokyo Station?",
      ja: "東京駅行きですか？",
      ko: "이거 도쿄역 가는 거예요?",
    },
  },
  {
    id: "t28",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "这是去京都的吗？",
      en: "Does this go to Kyoto?",
      ja: "京都行きですか？",
      ko: "이거 교토 가는 거예요?",
    },
  },
  {
    id: "t29",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "这是快速列车吗？",
      en: "Is this an express train?",
      ja: "これは快速ですか？",
      ko: "이거 급행 열차예요?",
    },
  },
  {
    id: "t30",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "这是普通列车吗？",
      en: "Is this a local train?",
      ja: "これは普通列車ですか？",
      ko: "이거 일반 열차예요?",
    },
  },
  {
    id: "t31",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "这是新干线吗？",
      en: "Is this the Shinkansen?",
      ja: "これは新幹線ですか？",
      ko: "이게 신칸센이에요?",
    },
  },
  {
    id: "t32",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "我坐对车了吗？",
      en: "Am I on the right train?",
      ja: "この電車で合ってますか？",
      ko: "지금 탄 게 맞는 열차인가요?",
    },
  },
  {
    id: "t33",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请告诉我到了。",
      en: "Please let me know when we arrive.",
      ja: "着いたら教えてください。",
      ko: "도착하면 알려 주세요.",
    },
  },
  {
    id: "t34",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "麻烦提醒我下车。",
      en: "Could you remind me to get off?",
      ja: "降りる駅で教えてもらえますか？",
      ko: "내릴 역에서 좀 알려 주실래요?",
    },
  },
  {
    id: "t35",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "下一班车什么时候到？",
      en: "When is the next train?",
      ja: "次の電車はいつ来ますか？",
      ko: "다음 열차는 언제 오나요?",
    },
  },
  {
    id: "t36",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问几点发车？",
      en: "What time does it depart?",
      ja: "何時に出発しますか？",
      ko: "몇 시에 출발하나요?",
    },
  },
  {
    id: "t37",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问末班车几点？",
      en: "What time is the last train?",
      ja: "終電は何時ですか？",
      ko: "막차는 몇 시예요?",
    },
  },
  {
    id: "t38",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "今天停运了吗？",
      en: "Is the service suspended today?",
      ja: "今日は運休ですか？",
      ko: "오늘 운행 중단이에요?",
    },
  },
  {
    id: "t39",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "我要去这里。",
      en: "I want to go here.",
      ja: "ここへ行きたいです。",
      ko: "여기에 가고 싶어요.",
    },
  },
  {
    id: "t40",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问这个出口怎么走？",
      en: "How do I get to this exit?",
      ja: "この出口へはどう行けばいいですか？",
      ko: "이 출구로 가려면 어떻게 가야 하나요?",
    },
  },
  {
    id: "t41",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问打车在哪里？",
      en: "Where is the taxi stand?",
      ja: "タクシー乗り場はどこですか？",
      ko: "택시 승강장은 어디예요?",
    },
  },
  {
    id: "t42",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "请问公交车站在哪里？",
      en: "Where is the bus stop?",
      ja: "バス停はどこですか？",
      ko: "버스 정류장은 어디예요?",
    },
  },

  // 交通中还会用到的几个"插入个人固定信息"的模板短句
  // （详情页里检测到这些中文后，会自动用 PersonalInfo 里的值合并到显示层）
  {
    id: "t-pinfo-hotel-address",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "【酒店地址】司机您好，请送我到以下地址：{{酒店地址}}",
      en: "To the driver: please take me to {{酒店地址}}",
      ja: "【ホテル住所】運転手さん、{{酒店地址}} までお願いします。",
      ko: "【호텔 주소】기사님, {{酒店地址}}(으)로 가 주세요.",
    },
  },
  {
    id: "t-pinfo-passport",
    categorySlug: "emergency",
    builtIn: true,
    translations: {
      zh: "【我的护照】这是我的护照号码：{{护照号}}",
      en: "This is my passport number: {{护照号}}",
      ja: "【パスポート】これが私のパスポート番号です：{{护照号}}",
      ko: "【여권】이게 제 여권 번호예요：{{护照号}}",
    },
  },
  {
    id: "t-pinfo-flight",
    categorySlug: "transport",
    builtIn: true,
    translations: {
      zh: "【航班】我的航班号是：{{航班号}}，请问怎么走？",
      en: "My flight number is {{航班号}}. How do I get to the gate?",
      ja: "【フライト】便名：{{航班号}} です。どう行けばいいですか？",
      ko: "【항공편】제 항공편 번호는 {{航班号}}예요. 어떻게 가나요?",
    },
  },
  {
    id: "t-pinfo-contact",
    categorySlug: "emergency",
    builtIn: true,
    translations: {
      zh: "【紧急联络】我的姓名：{{姓名}}；电话：{{我的电话}}；紧急联系人：{{紧急联系人}}",
      en: "Emergency: Name={{姓名}} / Phone={{我的电话}} / Contact={{紧急联系人}}",
      ja: "【緊急連絡】氏名：{{姓名}}；電話：{{我的电话}}；緊急連絡先：{{紧急联系人}}",
      ko: "【긴급 연락】이름：{{姓名}}；전화：{{我的电话}}；긴급 연락처：{{紧急联系人}}",
    },
  },
  {
    id: "t-pinfo-hotelphone",
    categorySlug: "hotel",
    builtIn: true,
    translations: {
      zh: "【这是我的酒店】电话：{{酒店电话}}；地址：{{酒店地址}}",
      en: "This is my hotel. Phone: {{酒店电话}} / Address: {{酒店地址}}",
      ja: "【私のホテル】電話：{{酒店电话}}；住所：{{酒店地址}}",
      ko: "【제 호텔】전화：{{酒店电话}}；주소：{{酒店地址}}",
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
