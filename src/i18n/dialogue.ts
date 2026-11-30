import { COMBO_DRINK_BY_ID, COMBO_ENTREE_BY_ID, JUICE_FLAVORS } from '../data/combo';
import { getItem, MENU_BY_ID } from '../data/menu';
import type { ComboOpts, ItemLine, Lang, L10n, OrderLine, PaymentMethod } from '../data/types';
import { t } from './strings';

/** Pick template variant deterministically, so a language switch re-renders the same sentence. */
const v = <T>(arr: readonly T[], variant: number) => arr[Math.abs(variant) % arr.length];

const EN_NUM = ['', 'a', 'two', 'three', 'four'];
const ZH_NUM = ['', '一', '兩', '三', '四'];

function enPlural(name: string, qty: number) {
  if (qty === 1) return name;
  if (/s$/i.test(name)) return name;
  if (/(sh|ch|x)$/i.test(name)) return name + 'es';
  if (/y$/i.test(name) && !/[aeiou]y$/i.test(name)) return name.slice(0, -1) + 'ies';
  return name + 's';
}
const enArticle = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');
const PROPER = new Set(['hoosier', 'thai', 'iu', "valentine's", 'christmas']);
/** Lower-case for mid-sentence use, keeping proper nouns. */
const lc = (s: string) =>
  s
    .split(' ')
    .map((w) => (PROPER.has(w.toLowerCase()) ? w : w.toLowerCase()))
    .join(' ')
    .replace(/\bsf vanilla\b/, 'sugar-free vanilla');

function enJoin(parts: string[]) {
  if (parts.length <= 1) return parts.join('');
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}
const zhJoin = (parts: string[]) =>
  parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join('、')}和${parts[parts.length - 1]}`;

/** "a 20 oz iced oat milk latte with caramel" / "一杯 20 oz 冰的燕麥奶拿鐵加焦糖" */
export function describeItemLine(line: ItemLine, lang: Lang): string {
  const item = getItem(line.itemId);
  const q = line.qty;
  if (lang === 'zh') {
    const name = item.name.zh;
    if (!line.drink) {
      const cc = line.creamCheese ? '加奶油乳酪' : '';
      return `${ZH_NUM[q] ?? q}個${name}${cc}`;
    }
    const o = line.drink;
    const spec = item.drink!;
    const temp = spec.temps.length > 1 ? (o.temp === 'iced' ? '冰的' : '熱的') : '';
    const milkDefault = spec.milk === 'required' && o.milk === 'milk-2';
    const milk = o.milk && !milkDefault ? t('zh', o.milk) : '';
    const adds: string[] = [];
    if (o.syrups.length) adds.push(o.syrups.map((s) => t('zh', s)).join('、'));
    if (o.shot) adds.push('一份濃縮');
    if (o.boba.length) adds.push(o.boba.map((b) => t('zh', b)).join('、'));
    return `${ZH_NUM[q] ?? q}杯 ${o.size} oz ${temp}${milk}${name}${adds.length ? '加' + adds.join('、') : ''}`;
  }

  const name = item.name.en;
  if (!line.drink) {
    const n = enPlural(name, q);
    const head = q === 1 ? enArticle(name) : EN_NUM[q] ?? String(q);
    return `${head} ${n}${line.creamCheese ? ' with cream cheese' : ''}`;
  }
  const o = line.drink;
  const spec = item.drink!;
  const words: string[] = [`${o.size} oz`];
  if (spec.temps.length > 1) words.push(o.temp);
  const milkDefault = spec.milk === 'required' && o.milk === 'milk-2';
  const milkInName = o.milk && spec.milk === 'required' && !milkDefault;
  if (milkInName) words.push(lc(t('en', o.milk!)));
  words.push(lc(enPlural(name, q)));
  const head = q === 1 ? enArticle(words[0]) : EN_NUM[q] ?? String(q);
  const withs: string[] = [];
  if (o.milk && spec.milk === 'optional') withs.push(`a splash of ${lc(t('en', o.milk))}`);
  for (const s of o.syrups) withs.push(lc(t('en', s)));
  if (o.shot) withs.push('an extra shot');
  for (const b of o.boba) withs.push(`${lc(t('en', b))} boba`);
  return `${head} ${words.join(' ')}${withs.length ? ' with ' + enJoin(withs) : ''}`;
}

function describeComboParts(c: ComboOpts, lang: Lang): { entree: string; drink: string } {
  const entree = COMBO_ENTREE_BY_ID[c.entreeId];
  const drink = COMBO_DRINK_BY_ID[c.drinkId];
  const donuts = c.donuts?.map((d) => MENU_BY_ID[d].name[lang]) ?? [];
  const juice = JUICE_FLAVORS.find((f) => f.id === c.juice);
  if (lang === 'zh') {
    const e = entree.donuts ? `兩個甜甜圈（${donuts.join('和')}）` : entree.name.zh;
    const temp = drink.temps && drink.temps.length > 1 ? (c.temp === 'iced' ? '冰' : '熱') : '';
    const d = drink.juice ? `${juice?.name.zh ?? ''}果汁` : `${temp}${drink.name.zh}`;
    return { entree: e, drink: d };
  }
  const e = entree.donuts
    ? `two donuts, ${lc(donuts[0])} and ${lc(donuts[1])}`
    : `${enArticle(entree.name.en)} ${entree.name.en}`;
  const temp = drink.temps && drink.temps.length > 1 ? `${c.temp} ` : '';
  const dn = drink.juice ? `${lc(juice?.name.en ?? '')} juice` : `${temp}${lc(drink.name.en)}`;
  return { entree: e, drink: `${enArticle(dn)} ${dn}` };
}

export function describeLine(line: OrderLine, lang: Lang): string {
  if (line.type === 'item') return describeItemLine(line, lang);
  const { entree, drink } = describeComboParts(line.combo, lang);
  return lang === 'zh' ? `套餐：${entree}、${drink}，加水果杯` : `the combo with ${entree}, ${drink} and the fruit cup`;
}

const PAYMENT_LINES: Record<PaymentMethod, L10n[]> = {
  cash: [
    { en: "I'll pay cash.", zh: '我付現金。' },
    { en: 'Cash is fine.', zh: '用現金就好。' },
  ],
  credit: [
    { en: "I'll pay by credit card.", zh: '我刷信用卡。' },
    { en: 'Credit card, please.', zh: '刷卡，謝謝。' },
  ],
  applepay: [
    { en: "I'll use Apple Pay.", zh: '我用 Apple Pay。' },
    { en: 'Can I pay with Apple Pay?', zh: '可以用 Apple Pay 嗎？' },
  ],
  linepay: [
    { en: "I'll pay with LINE Pay.", zh: '我用 LINE Pay 付款。' },
    { en: 'LINE Pay, please.', zh: 'LINE Pay，謝謝。' },
  ],
  student: [
    { en: "I'm a student — here's my student ID.", zh: '我是學生，這是我的學生證。' },
    { en: 'Can I use my student ID?', zh: '可以用學生證嗎？' },
  ],
  voucher: [
    { en: 'I have an employee voucher.', zh: '我有員工餐券。' },
    { en: "I'll use my employee meal voucher.", zh: '我要用員工餐券。' },
  ],
  coupon: [
    { en: 'Oh, and I have a coupon!', zh: '對了，我有折價券！' },
    { en: "I'd like to use this coupon.", zh: '我要用這張折價券。' },
  ],
};

const GREETINGS: L10n[] = [
  { en: 'Hi there!', zh: '你好！' },
  { en: 'Good morning!', zh: '早安！' },
  { en: 'Hey!', zh: '嗨！' },
  { en: 'Hello!', zh: '哈囉！' },
];

const ASK: L10n[] = [
  { en: 'Can I get {items}?', zh: '我要{items}。' },
  { en: "I'd like {items}, please.", zh: '請給我{items}。' },
  { en: "Could I have {items}?", zh: '可以給我{items}嗎？' },
];

export const paymentLine = (p: PaymentMethod, lang: Lang, variant: number) => v(PAYMENT_LINES[p], variant)[lang];

/** Render the full spoken order (1–3 sentences). */
export function renderOrderDialogue(
  lines: OrderLine[],
  payment: PaymentMethod,
  lang: Lang,
  variant: number,
): string {
  const greet = v(GREETINGS, variant)[lang];
  const combo = lines.filter((l) => l.type === 'combo');
  const rest = lines.filter((l) => l.type !== 'combo');
  const join = lang === 'zh' ? zhJoin : enJoin;
  const sentences: string[] = [];
  if (combo.length) {
    const c = combo.map((l) => describeLine(l, lang));
    sentences.push(lang === 'zh' ? `${greet}我要${join(c)}。` : `${greet} Can I get ${join(c)}?`);
    if (rest.length) {
      const items = join(rest.map((l) => describeLine(l, lang)));
      sentences.push(lang === 'zh' ? `另外還要${items}。` : `Also ${items}.`);
    }
  } else {
    const items = join(rest.map((l) => describeLine(l, lang)));
    sentences.push(`${greet}${lang === 'zh' ? '' : ' '}${v(ASK, variant >> 2)[lang].replace('{items}', items)}`);
  }
  sentences.push(paymentLine(payment, lang, variant >> 4));
  return sentences.join(lang === 'zh' ? '' : ' ');
}

const LINES = {
  impatient: [
    { en: 'Um… is it ready yet?', zh: '嗯…好了嗎？' },
    { en: "I'm kind of in a hurry.", zh: '我有點趕時間。' },
  ],
  upset: [
    { en: "Seriously, I'm going to be late!", zh: '真的，我要遲到了！' },
    { en: 'This is taking forever…', zh: '也太久了吧…' },
  ],
  thanks: [
    { en: 'Perfect, thank you so much!', zh: '完美，謝謝你！' },
    { en: 'Thanks! Have a great day!', zh: '謝謝！祝你有美好的一天！' },
  ],
  neutral: [
    { en: 'Thanks, I guess.', zh: '嗯，謝謝。' },
    { en: "Okay… that'll do.", zh: '好吧…這樣就好。' },
  ],
  complaint: [
    { en: "This isn't what I ordered…", zh: '這不是我點的…' },
    { en: 'Hmm, you got a few things wrong.', zh: '嗯，你弄錯好幾樣了。' },
  ],
  leave: [
    { en: "I've waited too long. I'm leaving.", zh: '我等太久了，不買了。' },
    { en: 'Forget it, I have to go.', zh: '算了，我得走了。' },
  ],
} satisfies Record<string, L10n[]>;

export type EmotionKey = keyof typeof LINES;
export const emotionLine = (key: EmotionKey, lang: Lang, variant: number) => v(LINES[key], variant)[lang];

export function substitutionLine(orig: OrderLine, sub: OrderLine | null, lang: Lang): string {
  const name = orig.type === 'combo' ? t(lang, 'combo') : getItem(orig.itemId).name[lang];
  if (!sub) return lang === 'zh' ? `沒有${name}嗎？那就算了。` : `Oh, no ${name}? Never mind then.`;
  const d = describeLine(sub, lang);
  return lang === 'zh' ? `沒有${name}嗎？那我改成${d}好了。` : `Oh, no ${name}? Then I'll have ${d} instead.`;
}

export function wrongPaymentLine(expected: PaymentMethod, lang: Lang): string {
  const name = t(lang, `pay_${expected}`);
  return lang === 'zh' ? `欸，我說的是${name}！` : `Oh, I said ${name}!`;
}

export function wrongChangeLine(lang: Lang): string {
  return lang === 'zh' ? '嗯…找零好像不對？' : 'Hmm… I think the change is wrong?';
}

/** Gender-neutral nicknames, since portraits are picked independently of names. */
export const CUSTOMER_NAMES: L10n[] = [
  { en: 'Alex', zh: '小安' },
  { en: 'Sam', zh: '阿樂' },
  { en: 'Jamie', zh: '小米' },
  { en: 'Taylor', zh: '豆豆' },
  { en: 'Jordan', zh: '阿哲' },
  { en: 'Riley', zh: '小晴' },
  { en: 'Casey', zh: '小柚' },
  { en: 'Morgan', zh: '阿布' },
  { en: 'Kai', zh: '小凱' },
  { en: 'Robin', zh: '小鹿' },
  { en: 'Charlie', zh: '阿福' },
  { en: 'Avery', zh: '小芋' },
  { en: 'Quinn', zh: '阿寬' },
  { en: 'Sky', zh: '小天' },
  { en: 'Rowan', zh: '小羽' },
  { en: 'Ari', zh: '阿雅' },
  { en: 'Rin', zh: '小林' },
  { en: 'Yu', zh: '阿宇' },
  { en: 'Max', zh: '麥麥' },
  { en: 'Remy', zh: '小麥' },
];

/** Customer portraits: public/images/customers/c001.webp … c100.webp. */
export const CUSTOMER_PORTRAIT_COUNT = 100;
export const portraitId = (n: number) => `c${String(n).padStart(3, '0')}`;
export const CUSTOMER_AVATARS = Array.from({ length: CUSTOMER_PORTRAIT_COUNT }, (_, i) => portraitId(i + 1));

/** Chance a customer shares a bit of their day after ordering. */
export const SMALL_TALK_CHANCE = 0.85;

/** Little slices of life customers share after ordering. */
export const SMALL_TALK: L10n[] = [
  { en: 'I finally finished my final exams today! 🎉', zh: '我今天終於考完期末考了！🎉' },
  { en: 'My cat learned to open the door yesterday… I’m a little scared. 😹', zh: '我家的貓昨天學會開門了…有點可怕。😹' },
  { en: 'I just got back from a trip to Hualien — the ocean was so blue!', zh: '我剛從花蓮玩回來，海超級藍的！' },
  { en: 'First day at my new job. Wish me luck! 🍀', zh: '今天是新工作第一天，祝我好運！🍀' },
  { en: 'I’m going to a concert tonight and I can’t stop smiling.', zh: '我今晚要去看演唱會，一直忍不住笑。' },
  { en: 'Rainy days make me want something warm and sweet. ☔', zh: '下雨天就是會想喝點暖暖甜甜的。☔' },
  { en: 'I ran 5 km this morning, so this is my reward! 🏃', zh: '我今天早上跑了五公里，這是給自己的獎勵！🏃' },
  { en: 'My little sister is visiting this weekend — I’m planning a picnic.', zh: '我妹妹這週末要來找我，我在計畫去野餐。' },
  { en: 'I stayed up way too late watching a drama… again. 😴', zh: '我昨天又熬夜追劇了…😴' },
  { en: 'I just adopted a puppy named Mochi! 🐶', zh: '我剛領養了一隻小狗，叫麻糬！🐶' },
  { en: 'Presentation in an hour. Coffee is my secret weapon.', zh: '一小時後要報告，咖啡是我的秘密武器。' },
  { en: 'My plants finally sprouted! I’m oddly proud. 🌱', zh: '我種的植物終於發芽了！莫名驕傲。🌱' },
  { en: 'I’m learning to bake bread, but it keeps coming out flat. 😂', zh: '我在學做麵包，但每次都扁扁的。😂' },
  { en: 'It’s my birthday today! 🎂', zh: '今天是我生日喔！🎂' },
  { en: 'I biked here along the river — the breeze was lovely.', zh: '我沿著河邊騎車過來，風好舒服。' },
  { en: 'My grandma taught me a new recipe last night. So good!', zh: '我阿嬤昨晚教我一道新菜，超好吃！' },
  { en: 'I’m meeting an old friend I haven’t seen in five years!', zh: '我等等要見一個五年沒見的老朋友！' },
  { en: 'Just finished a 1,000-piece puzzle. My back hurts. 🧩', zh: '我剛拼完一千片的拼圖，腰好痠。🧩' },
  { en: 'My band has a gig on Friday — come if you can! 🎸', zh: '我的樂團星期五有表演，有空來聽！🎸' },
  { en: 'I’m studying for a Japanese test. がんばります！', zh: '我在準備日文檢定，がんばります！' },
  { en: 'Moving apartments this week… so many boxes. 📦', zh: '這週在搬家…箱子多到爆。📦' },
  { en: 'I found a four-leaf clover on the way here! 🍀', zh: '我來的路上撿到一片四葉草！🍀' },
  { en: 'Tried rock climbing for the first time. My arms are jelly.', zh: '第一次去攀岩，手臂現在軟趴趴的。' },
  { en: 'My kid drew me a picture of a cat-shaped croissant. 🥐', zh: '我小孩畫了一個貓咪形狀的可頌給我。🥐' },
  { en: 'I’m treating my whole team today — they worked so hard.', zh: '今天我請整個團隊，大家辛苦了。' },
  { en: 'Saw the most amazing sunrise on my way to work. 🌅', zh: '上班路上看到超美的日出。🌅' },
  { en: 'Our basketball team won last night! 🏀', zh: '我們籃球隊昨晚贏了！🏀' },
  { en: 'I’m knitting a scarf. It’s… mostly a scarf shape.', zh: '我在織圍巾，目前…大致是圍巾的形狀。' },
  { en: 'Just got my driver’s license! 🚗', zh: '我剛考到駕照！🚗' },
  { en: 'I have a job interview this afternoon. A bit nervous!', zh: '我下午有面試，有點緊張！' },
  { en: 'My neighbor’s dog follows me every morning. Best part of my day.', zh: '鄰居的狗每天早上都跟著我，是我一天最開心的時刻。' },
  { en: 'Finished reading a novel that made me cry on the train. 📖', zh: '我在捷運上看完一本小說，看到哭。📖' },
  { en: 'Weekend market haul: three plants and zero regrets.', zh: '週末市集戰利品：三盆植物，零後悔。' },
  { en: 'Trying to drink less coffee… starting tomorrow. 😅', zh: '我在努力少喝咖啡…從明天開始。😅' },
  { en: 'I just booked a trip to Kyoto for the autumn leaves! 🍁', zh: '我剛訂了去京都看楓葉的機票！🍁' },
  { en: 'My mom finally learned to use emoji. She uses them everywhere now.', zh: '我媽終於學會用表情符號了，現在每句話都加。' },
  { en: 'I’m on my way to a pottery class. Last time I made a wobbly cup.', zh: '我要去上陶藝課，上次做了一個歪歪的杯子。' },
  { en: 'Today’s my day off and I plan to do absolutely nothing. ☁️', zh: '今天放假，我打算什麼都不做。☁️' },
  { en: 'I helped an old lady carry her groceries — feeling good today!', zh: '我剛幫一位阿嬤提菜，今天心情很好！' },
  { en: 'Your shop smells amazing. I could stay here all day.', zh: '你們店裡好香喔，我可以待一整天。' },
];

export const smallTalkLine = (idx: number, lang: Lang) => SMALL_TALK[idx % SMALL_TALK.length][lang];
