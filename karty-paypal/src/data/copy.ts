import type { PositionId, ThemeId } from "./arcana.ts";

export type Lang = "ru" | "he";

export type Copy = {
  title: string;
  languageLabel: string;
  greeting: string;
  questionLabel: string;
  questionHint: string;
  questionPlaceholder: string;
  themeLegend: string;
  chooseCards: string;
  pickTitle: string;
  pickReady: string;
  pickNow: (n: number, position: string) => string;
  pickCount: (n: number) => string;
  openReading: string;
  startOver: string;
  readingTitle: string;
  yourQuestion: string;
  questionShown: string;
  noQuestion: string;
  symbol: string;
  inTheme: string;
  inPosition: string;
  advice: string;
  summaryTitle: string;
  reflectionTitle: string;
  newReading: string;
  linkCreate: string;
  linkHint: string;
  linkFailed: string;
  startReading: string;
  payCta: string;
  payAgain: string;
  payMissing: string;
  linkIntro: string;
  linkTaken: string;
  linkUnknown: string;
  linkContinue: string;
  noAccess: string;
  savedOnly: string;
  startFailed: string;
  slowDown: string;
  adminPayment: string;
  adminDuplicate: string;
  adminDenied: string;
  footer: string;
  offerDetail: string;
  mintTitle: string;
  mintHint: string;
  mintKey: string;
  mintCreate: string;
  mintCreating: string;
  mintFailed: string;
  mintReady: string;
  mintCopy: string;
  mintCopied: string;
  opening: string;
  onceNote: string;
  closedTitle: string;
  closedBody: string;
  buyAgain: string;
  portraitAlt: string;
  portraitMissing: string;
  portraitMissingLabel: string;
  ariaSelected: (n: number, position: string) => string;
  ariaLocked: (n: number) => string;
  ariaClosed: (n: number, position: string) => string;
  themes: Record<ThemeId, { title: string; hint: string }>;
  positions: Record<PositionId, { title: string; short: string }>;
  summaryLead: Record<ThemeId, string>;
  summaryQuestion: { yes: string; no: string };
  summaryNames: (a: string, b: string, c: string) => string;
  summaryInfluence: (essence: string) => string;
  summaryFocus: (essence: string) => string;
  summaryStep: (essence: string) => string;
  reflections: Record<ThemeId, string[]>;
};

const ru: Copy = {
  title: "Карты подскажут",
  languageLabel: "Язык",
  greeting:
    "Иногда, чтобы увидеть следующий шаг, нужно остановиться и прислушаться к себе. Подумайте о своём вопросе — и выберите три карты.",
  questionLabel: "Ваш вопрос",
  questionHint:
    "Необязательно, до 300 символов. Текст остаётся в этом раскладе на сервере и не отправляется в платёж.",
  questionPlaceholder: "Можно оставить пустым и просто подумать",
  themeLegend: "Тема расклада",
  chooseCards: "Выбрать карты",
  pickTitle: "Выберите три карты",
  pickReady: "Три карты выбраны. Значения всё ещё скрыты — их можно открыть, когда будете готовы.",
  pickNow: (n, position) => `Сейчас ${n}-я карта: ${position}.`,
  pickCount: (n) => `Выбрано ${n} из 3. Одну карту нельзя взять дважды.`,
  openReading: "Открыть расклад",
  startOver: "Начать сначала",
  readingTitle: "Ваш расклад",
  yourQuestion: "Ваш вопрос",
  questionShown:
    "Вопрос показан, чтобы вы держали фокус. Расклад собран по теме и картам, это не разбор свободного текста.",
  noQuestion: "Вы не записывали вопрос — так тоже можно. Карты отвечают выбранной теме.",
  symbol: "Символ",
  inTheme: "В выбранной теме",
  inPosition: "В этой позиции",
  advice: "Мягкий совет",
  summaryTitle: "Короткий итог",
  reflectionTitle: "Вопрос для размышления",
  newReading: "На главную",
  linkCreate: "Создать одноразовую ссылку",
  linkHint:
    "Для будущей оплаты. Ссылка открывает такой же расклад один раз: другая вкладка или другое устройство уже не войдут.",
  linkFailed: "Не удалось создать ссылку. Попробуйте ещё раз.",
  startReading: "Начать расклад",
  payCta: "Получить расклад — 1 $",
  payAgain: "Получить новый расклад — 1 $",
  payMissing: "Ссылка на оплату ещё не настроена.",
  linkIntro:
    "Ссылка оплачена. Нажмите «Начать расклад», когда будете готовы. Само открытие страницы попытку не тратит.",
  linkTaken: "Эта ссылка уже открыта в другом браузере. Здесь новый расклад не начнётся.",
  linkUnknown: "Ссылка не найдена. Без оплаты расклад не открывается.",
  linkContinue: "Продолжить расклад",
  noAccess: "Расклад открывается после оплаты, по личной ссылке в том браузере, где вы его начали.",
  savedOnly: "Это сохранённый результат. Новый расклад по этой оплате не создаётся.",
  startFailed: "Не удалось начать расклад в этом браузере.",
  slowDown: "Слишком много попыток. Подождите и откройте свою ссылку ещё раз.",
  adminPayment: "ID платежа",
  adminDuplicate: "Для этого платежа ссылка уже выдана. Вторая не создаётся.",
  adminDenied: "Ключ не подошёл.",
  footer: "Цифровой персонаж. Символические расклады для развлечения и саморефлексии",
  offerDetail: "Оплатите 1 $ через PayPal. После подтверждения расклад откроется в этом браузере. Один платёж — один расклад.",
  mintTitle: "Новая ссылка",
  mintHint:
    "После проверки оплаты введите её ID. На один ID создаётся одна ссылка. Скопируйте её сразу: повторно она не показывается.",
  mintKey: "Ключ",
  mintCreate: "Создать ссылку",
  mintCreating: "Создаю…",
  mintFailed: "Ключ не подошёл.",
  mintReady: "Скопируйте ссылку и отправьте. Она откроется один раз.",
  mintCopy: "Скопировать",
  mintCopied: "Скопировано",
  opening: "Открываем ссылку…",
  onceNote:
    "Ссылка уже открыта в этой вкладке. Её можно обновить здесь, но новая вкладка или другое устройство её больше не откроют.",
  closedTitle: "Эта ссылка уже открыта",
  closedBody: "Один расклад — одна ссылка. Второй раз по ней не войти.",
  buyAgain: "На главную",
  portraitAlt: "Цифровая гадалка: спокойная женщина около шестидесяти лет в бордовой повязке",
  portraitMissing:
    "Портрет не найден. Положите фотографию в assets/fortune_teller.jpg — расклад откроется и без неё.",
  portraitMissingLabel: "Портрет гадалки не загружен",
  ariaSelected: (n, position) => `Выбрана ${n}-й, позиция «${position}». Значение скрыто.`,
  ariaLocked: (n) => `Закрытая карта ${n}. Уже выбраны три карты.`,
  ariaClosed: (n, position) => `Закрытая карта ${n}. Выбрать для позиции «${position}».`,
  themes: {
    general: { title: "Общий расклад", hint: "Широкий взгляд на то, что сейчас важно" },
    love: { title: "Любовь и отношения", hint: "О чувствах, близости и ваших границах" },
    work: { title: "Работа и дела", hint: "О деле, темпе и следующем конкретном шаге" },
    choice: { title: "Выбор и перемены", hint: "О развилке и том, что вы готовы изменить" },
  },
  positions: {
    influence: { title: "Что влияет на ситуацию", short: "Влияет" },
    focus: { title: "На что обратить внимание", short: "Внимание" },
    step: { title: "Возможный следующий шаг", short: "Шаг" },
  },
  summaryLead: {
    general:
      "Это общий взгляд, не точный прогноз. Он собран по картам и теме, а не по автоматическому разбору свободного текста.",
    love:
      "Это разговор о ваших чувствах и границах. Карты не читают мысли другого человека и не обещают, что кто-то вернётся.",
    work:
      "Это взгляд на дело и ваш темп. Здесь нет обещания дохода и нет указаний, куда вкладывать деньги.",
    choice:
      "Это зеркало развилки. Карты не выбирают за вас и не говорят, какой исход обязательно случится.",
  },
  summaryQuestion: {
    yes: "Вопрос над раскладом оставлен как ваш ориентир: сам текст здесь не разбирается.",
    no: "Вопрос можно было не записывать — достаточно было держать его в уме.",
  },
  summaryNames: (a, b, c) => `Рядом легли «${a}», «${b}» и «${c}».`,
  summaryInfluence: (essence) => `На ситуацию влияет ${essence}.`,
  summaryFocus: (essence) => `В поле внимания оказывается ${essence}.`,
  summaryStep: (essence) => `Опорой для следующего шага становится ${essence}.`,
  reflections: {
    general: [
      "Что я уже знаю, но пока не разрешаю себе признать?",
      "Где я тороплюсь с ответом, хотя мне нужнее тишина?",
      "Какой маленький шаг был бы честным на этой неделе?",
      "Что в этой ситуации моё, а что я додумываю за других?",
    ],
    love: [
      "Чего я на самом деле хочу в этой близости — и говорил ли я об этом прямо?",
      "Где я путаю заботу о другом с отказом от своих границ?",
      "Какое чувство я обхожу, называя его просто настроением?",
      "Что я могу сделать для тепла, не требуя от другого готового ответа?",
    ],
    work: [
      "Какая часть дела уже ясна, а какую я откладываю из неуверенности?",
      "Чей темп я пытаюсь выдержать вместо своего?",
      "Что было бы достаточным результатом, а не идеальным?",
      "Какой один разговор мог бы снять лишнее напряжение?",
    ],
    choice: [
      "Какой вариант я выбираю из страха, а какой — из живого интереса?",
      "Что изменится, если я оставлю всё как есть ещё на месяц?",
      "Какие факты у меня уже есть, а каких я жду, чтобы не решать?",
      "Какое решение можно сделать маленьким и обратимым, а не окончательным?",
    ],
  },
};

const he: Copy = {
  title: "הקלפים ירמזו",
  languageLabel: "שפה",
  greeting:
    "לפעמים, כדי לראות את הצעד הבא, צריך לעצור ולהקשיב לעצמכם. חשבו על השאלה שלכם — ובחרו שלושה קלפים.",
  questionLabel: "השאלה שלכם",
  questionHint: "לא חובה, עד 300 תווים. הטקסט נשמר עם הפריסה הזו בשרת ולא נשלח לספק התשלום.",
  questionPlaceholder: "אפשר להשאיר ריק ורק לחשוב",
  themeLegend: "נושא הפריסה",
  chooseCards: "לבחור קלפים",
  pickTitle: "בחרו שלושה קלפים",
  pickReady: "שלושה קלפים נבחרו. המשמעויות עדיין סמויות — אפשר לפתוח כשתהיו מוכנים.",
  pickNow: (n, position) => `עכשיו קלף ${n}: ${position}.`,
  pickCount: (n) => `נבחרו ${n} מתוך 3. אי אפשר לבחור אותו קלף פעמיים.`,
  openReading: "לפתוח את הפריסה",
  startOver: "להתחיל מחדש",
  readingTitle: "הפריסה שלכם",
  yourQuestion: "השאלה שלכם",
  questionShown:
    "השאלה מוצגת כדי שתשמרו על מוקד. הפריסה נבנית לפי הנושא והקלפים, לא לפי ניתוח של טקסט חופשי.",
  noQuestion: "לא רשמתם שאלה — גם כך אפשר. הקלפים עונים לנושא שבחרתם.",
  symbol: "סמל",
  inTheme: "בנושא שנבחר",
  inPosition: "במקום הזה",
  advice: "עצה עדינה",
  summaryTitle: "סיכום קצר",
  reflectionTitle: "שאלה למחשבה",
  newReading: "לדף הבית",
  linkCreate: "ליצור קישור חד-פעמי",
  linkHint:
    "לתשלום בעתיד. הקישור פותח פריסה כזו פעם אחת: לשונית אחרת או מכשיר אחר כבר לא ייכנסו.",
  linkFailed: "לא הצלחנו ליצור קישור. נסו שוב.",
  startReading: "להתחיל פריסה",
  payCta: "לקבל פריסה — 1 $",
  payAgain: "לקבל פריסה חדשה — 1 $",
  payMissing: "קישור התשלום עדיין לא הוגדר.",
  linkIntro: "הקישור שולם. לחצו «להתחיל פריסה» כשתהיו מוכנים. עצם פתיחת העמוד לא מנצלת את הניסיון.",
  linkTaken: "הקישור הזה כבר נפתח בדפדפן אחר. כאן לא תתחיל פריסה חדשה.",
  linkUnknown: "הקישור לא נמצא. בלי תשלום הפריסה לא נפתחת.",
  linkContinue: "להמשיך את הפריסה",
  noAccess: "הפריסה נפתחת אחרי תשלום, בקישור אישי ובדפדפן שבו התחלתם.",
  savedOnly: "זו התוצאה שנשמרה. אי אפשר ליצור פריסה חדשה על אותו תשלום.",
  startFailed: "לא הצלחנו להתחיל את הפריסה בדפדפן הזה.",
  slowDown: "יותר מדי ניסיונות. המתינו ופתחו את הקישור שלכם שוב.",
  adminPayment: "מזהה תשלום",
  adminDuplicate: "עבור התשלום הזה כבר הופק קישור. קישור שני לא נוצר.",
  adminDenied: "המפתח לא מתאים.",
  footer: "דמות דיגיטלית. פריסות סמליות לבידור ולהתבוננות עצמית",
  offerDetail: "שלמו $1 באמצעות PayPal. לאחר אישור התשלום הפריסה תיפתח בדפדפן הזה. תשלום אחד — פריסה אחת.",
  mintTitle: "קישור חדש",
  mintHint: "אחרי בדיקת התשלום הזינו את המזהה שלו. למזהה אחד נוצר קישור אחד. העתיקו מיד: הוא לא יוצג שוב.",
  mintKey: "מפתח",
  mintCreate: "ליצור קישור",
  mintCreating: "יוצרים…",
  mintFailed: "המפתח לא מתאים.",
  mintReady: "העתיקו את הקישור ושלחו. הוא ייפתח פעם אחת.",
  mintCopy: "להעתיק",
  mintCopied: "הועתק",
  opening: "פותחים את הקישור…",
  onceNote:
    "הקישור כבר פתוח בלשונית הזו. אפשר לרענן כאן, אבל לשונית חדשה או מכשיר אחר לא יפתחו אותו שוב.",
  closedTitle: "הקישור הזה כבר נפתח",
  closedBody: "פריסה אחת — קישור אחד. אי אפשר להיכנס דרכו פעם שנייה.",
  buyAgain: "לדף הבית",
  portraitAlt: "דמות דיגיטלית: אישה רגועה כבת שישים בצעיף בורדו",
  portraitMissing:
    "הדיוקן לא נמצא. שימו את התמונה ב־assets/fortune_teller.jpg — הפריסה תיפתח גם בלעדיה.",
  portraitMissingLabel: "דיוקן המגדת לא נטען",
  ariaSelected: (n, position) => `נבחר כקלף ${n}, מקום: «${position}». המשמעות סמויה.`,
  ariaLocked: (n) => `קלף סגור ${n}. כבר נבחרו שלושה קלפים.`,
  ariaClosed: (n, position) => `קלף סגור ${n}. לבחור למקום «${position}».`,
  themes: {
    general: { title: "פריסה כללית", hint: "מבט רחב על מה שחשוב עכשיו" },
    love: { title: "אהבה ויחסים", hint: "על רגשות, קרבה והגבולות שלכם" },
    work: { title: "עבודה ועניינים", hint: "על העשייה, הקצב והצעד הבא" },
    choice: { title: "בחירה ושינוי", hint: "על פרשת דרכים ועל מה שאתם מוכנים לשנות" },
  },
  positions: {
    influence: { title: "מה משפיע על המצב", short: "משפיע" },
    focus: { title: "למה לשים לב", short: "תשומת לב" },
    step: { title: "צעד אפשרי הבא", short: "צעד" },
  },
  summaryLead: {
    general:
      "זה מבט כללי, לא תחזית מדויקת. הוא נבנה לפי הקלפים והנושא, ולא לפי ניתוח אוטומטי של טקסט חופשי.",
    love:
      "זה שיח על הרגשות והגבולות שלכם. הקלפים אינם קוראים את מחשבותיו של אדם אחר ואינם מבטיחים שמישהו יחזור.",
    work: "זה מבט על העשייה ועל הקצב שלכם. אין כאן הבטחת הכנסה ואין הכוונה לאן להשקיע כסף.",
    choice: "זה מראה של פרשת דרכים. הקלפים אינם בוחרים במקומכם ואינם אומרים איזו תוצאה חייבת לקרות.",
  },
  summaryQuestion: {
    yes: "השאלה מעל הפריסה נשארת כעוגן שלכם: הטקסט עצמו אינו מנותח כאן.",
    no: "אפשר היה לא לרשום שאלה — די היה להחזיק אותה במחשבה.",
  },
  summaryNames: (a, b, c) => `זה לצד זה נפלו «${a}», «${b}» ו«${c}».`,
  summaryInfluence: (essence) => `מה שמשפיע על המצב: ${essence}.`,
  summaryFocus: (essence) => `מה שנמצא בשדה תשומת הלב: ${essence}.`,
  summaryStep: (essence) => `על מה אפשר להישען בצעד הבא: ${essence}.`,
  reflections: {
    general: [
      "מה אני כבר יודע, ועדיין לא מרשה לעצמי להודות בו?",
      "איפה אני ממהר לתשובה, למרות ששקט היה מועיל יותר?",
      "איזה צעד קטן היה כן השבוע?",
      "מה במצב הזה שלי, ומה אני משלים במחשבה עבור אחרים?",
    ],
    love: [
      "מה אני באמת רוצה בקרבה הזו — והאם אמרתי את זה ישירות?",
      "איפה אני מבלבל דאגה לאחר עם ויתור על הגבולות שלי?",
      "איזה רגש אני עוקף וקורא לו סתם מצב רוח?",
      "מה אני יכול לעשות עבור חמימות, בלי לדרוש מהאחר תשובה מוכנה?",
    ],
    work: [
      "איזה חלק בעשייה כבר ברור, ואיזה אני דוחה מתוך חוסר ביטחון?",
      "את הקצב של מי אני מנסה להחזיק במקום את שלי?",
      "מה היה תוצאה מספיקה, ולא מושלמת?",
      "איזו שיחה אחת הייתה יכולה להוריד מתח מיותר?",
    ],
    choice: [
      "איזו אפשרות אני בוחר מפחד, ואיזו מעניין חי?",
      "מה ישתנה אם אשאיר הכול כפי שהוא עוד חודש?",
      "אילו עובדות כבר יש לי, ואילו אני מחכה להן כדי לא להחליט?",
      "איזו החלטה אפשר לעשות קטנה והפיכה, ולא סופית?",
    ],
  },
};

export const COPY: Record<Lang, Copy> = { ru, he };

export function isLang(value: string | null): value is Lang {
  return value === "ru" || value === "he";
}
