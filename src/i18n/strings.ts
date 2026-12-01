import type { L10n, Lang } from '../data/types';

/** All UI strings. English is the fallback for any missing zh entry. */
export const STRINGS = {
  appName: { en: 'Café Bakery POS', zh: '咖啡烘焙坊 POS' },
  revenue: { en: 'Revenue', zh: '營業額' },
  rating: { en: 'Avg rating', zh: '平均評分' },
  customersToday: { en: 'Customers today', zh: '今日客人' },
  sound: { en: 'Music', zh: '音樂' },
  soundOn: { en: 'Music on — tap to turn off', zh: '音樂播放中，點一下關閉' },
  soundOff: { en: 'Music off — tap to play', zh: '音樂已關閉，點一下播放' },
  newGame: { en: 'New game', zh: '重新開始' },
  newGameConfirm: {
    en: 'Start a new game? Revenue, ratings and stock will be reset.',
    zh: '要重新開始嗎？營業額、評分與庫存都會重設。',
  },
  langToggle: { en: '中文', zh: 'EN' },

  // Customer panel
  customerOrder: { en: 'Customer Order', zh: '顧客點單需求' },
  welcomeNext: { en: 'Welcome next customer', zh: '迎接下一位客人' },
  emptyCounter: { en: 'The counter is empty.', zh: '櫃台目前沒有客人。' },
  restockLock: {
    en: '{n} ingredients are out — go to Restock first',
    zh: '有 {n} 個原料用完了，請先到補貨區補貨',
  },
  patience: { en: 'Patience', zh: '耐心指數' },
  replyUnavailable: { en: 'Sorry, that item is unavailable today.', zh: '抱歉，這個品項今天無法供應。' },
  replyUnavailableHint: { en: 'Reply to customer', zh: '回覆客人' },

  // Order panel
  currentOrder: { en: 'Current Order', zh: '已選擇的點心或飲品' },
  orderNo: { en: 'Order #{n}', zh: '訂單 #{n}' },
  emptyOrder: { en: 'Tap items on the POS to add them here.', zh: '在 POS 點選品項加入訂單。' },
  total: { en: 'Total', zh: '總計' },
  itemsQty: { en: 'Items: {items}, Quantity: {qty}', zh: '品項：{items}，數量：{qty}' },
  sendCheckout: { en: 'Send & Checkout', zh: '送單並結帳' },
  remove: { en: 'Remove', zh: '刪除' },
  edit: { en: 'Edit', zh: '編輯' },

  // Payment
  payment: { en: 'Payment', zh: '付款方式選擇' },
  paymentLocked: { en: 'Send the order to checkout to choose a payment method.', zh: '送單結帳後即可選擇付款方式。' },
  subtotal: { en: 'Subtotal', zh: '小計' },
  discount: { en: 'Discount', zh: '折扣' },
  due: { en: 'Amount due', zh: '應收金額' },
  cancel: { en: 'Cancel', zh: '取消' },
  pay_cash: { en: 'Cash', zh: '現金' },
  pay_credit: { en: 'Credit Card', zh: '信用卡' },
  pay_applepay: { en: 'Apple Pay', zh: 'Apple Pay' },
  pay_linepay: { en: 'LINE Pay', zh: 'LINE Pay' },
  pay_student: { en: 'Student ID', zh: '學生證' },
  pay_voucher: { en: 'Employee Voucher', zh: '員工餐券' },
  pay_coupon: { en: 'Coupon', zh: '折價券' },
  payNote_student: { en: '10% off', zh: '9 折' },
  payNote_voucher: { en: 'up to $10', zh: '折抵 NT$250' },
  payNote_coupon: { en: '$2 off', zh: '折抵 NT$50' },
  cashTendered: { en: 'Customer hands you', zh: '客人給你' },
  changeGiven: { en: 'Change to give', zh: '找零' },
  undo: { en: 'Undo', zh: '復原' },
  clear: { en: 'Clear', zh: '清除' },
  confirmChange: { en: 'Give change', zh: '確認找零' },
  confirmPayment: { en: 'Confirm payment', zh: '確認付款' },

  // POS
  categoryCombo: { en: 'Combo', zh: '套餐' },
  categoryCoffee: { en: 'Coffee & Tea', zh: '咖啡與茶' },
  categoryMilktea: { en: 'Milk Tea', zh: '奶茶與特調' },
  categoryPastry: { en: 'Pastries', zh: '點心' },
  categorySeasonal: { en: 'New', zh: '新品' },
  chipAll: { en: 'All', zh: '全部' },
  group_espresso: { en: 'Espresso', zh: '濃縮咖啡' },
  group_brewed: { en: 'Brewed & Cold', zh: '滴濾與冷萃' },
  group_tea: { en: 'Tea & Lattes', zh: '茶與拿鐵' },
  group_milktea: { en: 'Milk Tea', zh: '奶茶' },
  group_refresher: { en: 'Refreshers', zh: '清爽特調' },
  group_bakery: { en: 'Bakery Case', zh: '烘焙櫃' },
  group_donut: { en: 'Donuts', zh: '甜甜圈' },
  group_bagel: { en: 'Bagels', zh: '貝果' },
  group_cookie: { en: 'Cookies', zh: '餅乾' },
  'group_seasonal-drink': { en: 'Seasonal Drinks', zh: '季節飲品' },
  'group_seasonal-pastry': { en: 'Seasonal Treats', zh: '季節點心' },
  price: { en: 'Price', zh: '價格' },
  from: { en: 'from', zh: '起' },
  outOfStock: { en: 'Out of stock — tell the customer it’s unavailable.', zh: '缺貨中——請告知客人無法供應。' },
  newBadge: { en: 'NEW', zh: '新品' },
  seasonalBadge: { en: 'Seasonal', zh: '季節限定' },
  goRestock: { en: 'Go to Restock', zh: '進入補貨區' },
  backToPos: { en: 'Back to POS', zh: '回到 POS' },

  // Drink sidebar
  customize: { en: 'Customize', zh: '客製化' },
  size: { en: 'Size', zh: '尺寸' },
  temp: { en: 'Temp', zh: '冷熱' },
  hot: { en: 'Hot', zh: '熱' },
  iced: { en: 'Iced', zh: '冰' },
  milk: { en: 'Milk', zh: '牛奶' },
  noMilk: { en: 'None', zh: '不加' },
  syrup: { en: 'Syrup (up to 2)', zh: '糖漿（最多 2 種）' },
  extras: { en: 'Extras', zh: '加料' },
  extraShot: { en: '+ Add a Shot', zh: '+ 加一份濃縮' },
  boba: { en: 'Boba (up to 2)', zh: '珍珠（最多 2 種）' },
  addToOrder: { en: 'Add to order', zh: '加入訂單' },
  saveChanges: { en: 'Save changes', zh: '儲存變更' },
  close: { en: 'Close', zh: '關閉' },
  creamCheese: { en: '+ Cream Cheese', zh: '+ 奶油乳酪' },

  // Combo
  comboTitle: { en: 'Combo Meal · $8.95', zh: '套餐 · NT$224' },
  comboEntree: { en: '① Entree', zh: '① 主餐' },
  comboDrink: { en: '② Drink', zh: '② 飲品' },
  comboSide: { en: '③ Side', zh: '③ 配餐' },
  comboDonuts: { en: 'Pick 2 donut flavors', zh: '選兩個甜甜圈口味' },
  comboJuice: { en: 'Juice flavor', zh: '果汁口味' },
  comboNoEspresso: { en: 'No espresso drinks · 16 oz', zh: '不含濃縮咖啡 · 16 oz' },
  addCombo: { en: 'Add combo', zh: '加入套餐' },
  combo: { en: 'Combo', zh: '套餐' },

  // Restock
  restockTitle: { en: 'Restock Area', zh: '補貨區' },
  restock: { en: 'Restock', zh: '補貨' },
  restocking: { en: 'Restocking…', zh: '補貨中…' },
  restockAllLow: { en: 'Restock all low', zh: '補齊所有低庫存' },
  lowItems: { en: '{n} low', zh: '{n} 項不足' },
  allGood: { en: 'All stocked', zh: '庫存充足' },

  // First-visit tour
  tourHelp: { en: 'How to play', zh: '操作說明' },
  tourSkip: { en: 'Skip', zh: '略過' },
  tourBack: { en: 'Back', zh: '上一步' },
  tourNext: { en: 'Next', zh: '下一步' },
  tourDone: { en: 'Start playing', zh: '開始營業' },
  tour1_title: { en: 'Welcome a customer and see what they want', zh: '迎接客人，看看客人想點哪些品項' },
  tour1_body: {
    en: 'Read the speech bubble carefully: size, temperature, milk, syrup and how they will pay. Keep an eye on the patience bar.',
    zh: '仔細看對話框裡的尺寸、溫度、奶類、糖漿與付款方式，也別忘了留意耐心指數。',
  },
  tour2_title: { en: 'Ring up the items on the POS', zh: '在 POS 點選客人要的品項' },
  tour2_body: {
    en: 'Pick a category on the left. Tap a drink to customize it; combos have their own tab.',
    zh: '從左側選擇分類，點飲品可以客製化；套餐在「套餐」分頁。',
  },
  tour3_title: { en: 'Check the order, then send it', zh: '確認訂單內容，送單並結帳' },
  tour3_body: {
    en: 'Adjust quantities or tap a line to edit it. When it matches the customer, press Send & Checkout.',
    zh: '可以調整數量或點選品項重新編輯，確認和客人點的一樣後按「送單並結帳」。',
  },
  tour4_title: { en: 'Take payment the way they asked', zh: '依照客人指定的方式付款' },
  tour4_body: {
    en: 'Discounts apply automatically. For cash, count out the correct change.',
    zh: '折扣會自動計算；如果是現金，記得找對零錢。',
  },
  tour5_title: { en: 'Restock when ingredients run low', zh: '原料不足時，進入補貨區' },
  tour5_body: {
    en: 'The badge shows how many ingredients are low. Low items can’t be sold, and if too many run low you must restock before the next customer.',
    zh: '紅色數字代表不足的原料數量。原料不足的品項無法販售，不足太多時要先補貨才能迎接下一位客人。',
  },
  tour6_title: { en: 'Grow your revenue and rating', zh: '累積營業額與好評' },
  tour6_body: {
    en: 'Every customer rates you on accuracy and speed. Reopen this guide anytime with the ? button.',
    zh: '每位客人都會依正確度與速度評分。隨時可以按右上角的「?」再看一次說明。',
  },

  // Result
  resultTitle: { en: 'Order Result', zh: '本單結算' },
  customerLeft: { en: 'The customer left', zh: '客人離開了' },
  collected: { en: 'Collected', zh: '實收金額' },
  correctItems: { en: 'Correct', zh: '正確' },
  mistakes: { en: 'Mistakes', zh: '錯誤' },
  noMistakes: { en: 'Perfect order!', zh: '完美的一單！' },
  nextCustomer: { en: 'Next customer', zh: '下一位客人' },
  ded_missing: { en: 'Missing: {item}', zh: '少了：{item}' },
  ded_extra: { en: 'Not ordered: {item}', zh: '多給了：{item}' },
  ded_wrongQty: { en: 'Wrong quantity: {item} (asked {want}, gave {got})', zh: '數量錯誤：{item}（要 {want}，給了 {got}）' },
  ded_wrongCustom: { en: 'Wrong {fields}: {item}', zh: '{fields}錯誤：{item}' },
  ded_missedReply: { en: 'Didn’t tell the customer an item was unavailable', zh: '沒有告知客人品項無法供應' },
  ded_payment: { en: 'Payment or change mistake', zh: '付款方式或找零錯誤' },
  ded_slow: { en: 'Customer waited too long', zh: '客人等太久了' },
  ded_left: { en: 'Customer ran out of patience', zh: '客人等到沒耐心' },
  field_size: { en: 'size', zh: '尺寸' },
  field_temp: { en: 'temperature', zh: '冷熱' },
  field_milk: { en: 'milk', zh: '牛奶' },
  field_syrups: { en: 'syrup', zh: '糖漿' },
  field_shot: { en: 'extra shot', zh: '加濃縮' },
  field_boba: { en: 'boba', zh: '珍珠' },
  field_creamCheese: { en: 'cream cheese', zh: '奶油乳酪' },
  field_combo: { en: 'combo choice', zh: '套餐內容' },

  // Option names
  'milk-2': { en: '2% Milk', zh: '低脂牛奶' },
  'milk-whole': { en: 'Whole Milk', zh: '全脂牛奶' },
  'milk-skim': { en: 'Skim Milk', zh: '脫脂牛奶' },
  'milk-soy': { en: 'Soy Milk', zh: '豆奶' },
  'milk-almond': { en: 'Almond Milk', zh: '杏仁奶' },
  'milk-oat': { en: 'Oat Milk', zh: '燕麥奶' },
  'syrup-vanilla': { en: 'Vanilla', zh: '香草' },
  'syrup-caramel': { en: 'Caramel', zh: '焦糖' },
  'syrup-cane': { en: 'Cane Sugar', zh: '蔗糖' },
  'syrup-lavender': { en: 'Lavender', zh: '薰衣草' },
  'syrup-sfvanilla': { en: 'SF Vanilla', zh: '無糖香草' },
  'syrup-pumpkin': { en: 'Pumpkin Spice', zh: '南瓜香料' },
  'boba-tapioca': { en: 'Tapioca', zh: '珍珠' },
  'boba-strawberry': { en: 'Strawberry Popping', zh: '草莓爆爆珠' },
  'boba-mango': { en: 'Mango Popping', zh: '芒果爆爆珠' },
} satisfies Record<string, Partial<L10n> & { en: string }>;

export type StringKey = keyof typeof STRINGS;

export function t(lang: Lang, key: StringKey | string, vars: Record<string, string | number> = {}): string {
  const entry = (STRINGS as Record<string, Partial<L10n> & { en: string }>)[key];
  let s = entry ? (entry[lang] ?? entry.en) : key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** Initial language: the player's saved choice, else 繁中 on a first visit (whatever the browser language). */
export function initialLang(saved: Lang | undefined | null): Lang {
  return saved === 'en' || saved === 'zh' ? saved : 'zh';
}
