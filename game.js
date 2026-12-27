"use strict";
/* הארכיון השביעי — פרק 1 מלא: חדר השען.
   Series foundation: EPISODES registry + zone/hotspot data + one engine.
   Adding an episode = one registry entry + its zones/puzzles/scene data;
   the engine (inventory, journal, hints, controls, save) is shared. */
(function () {

/* ================= episode registry ================= */
var EPISODES = [
  { id: "ep1", implemented: true, unlock: null,
    title: { he: "פרק 1 · חדר השען", en: "Episode 1 · The Clockmaker's Room" },
    zones: ["workbench", "clocks", "desk", "tea", "window", "teacher"],
    puzzles: ["tick", "engraving", "gear", "pendulum", "soundOrder", "teaCode",
              "ironKey", "repairWatch", "momentOfTruth", "sealDoor"],
    carryItem: "magnifier", metaClue: "photo",
    blurb: { he: "סדנת שעונים קפואה על 00:07. סבא היה כאן בליל ההיעלמות.",
             en: "A clock workshop frozen at 00:07. Grandfather was here the night he vanished." } },
  { id: "ep2", implemented: false, unlock: "ep1",
    title: { he: "פרק 2 · קרון הרכבת של חצות", en: "Episode 2 · The Midnight Train Car" },
    zones: ["cabin", "corridor", "conductor", "cargo"],
    puzzles: ["ticket", "seat", "suitcase", "lamp", "stations", "stationClock", "momentOfTruth"],
    carryItem: "conductorLamp", metaClue: "grandfatherTicket",
    blurb: { he: "הרכבת נוסעת לרגעים, לא למקומות. יוצאת ב־00:07.",
             en: "The train travels to moments, not places. It leaves at 00:07." } },
  { id: "ep3", implemented: false, unlock: "ep2",
    title: { he: "פרק 3 · מצפה הכוכבים", en: "Episode 3 · The Observatory" },
    zones: ["telescope", "maps", "lenses", "balcony"],
    puzzles: ["lens", "starMap", "threeStars", "globe", "letterLock", "mirror", "momentOfTruth"],
    carryItem: "starLens", metaClue: "lockingNight",
    blurb: { he: "כוכב חדש שאינו בשום מפה, והוא מתקרב.",
             en: "A new star on no map at all, and it is coming closer." } },
  { id: "ep4", implemented: false, unlock: "ep3",
    title: { he: "פרק 4 · חדר הילדים", en: "Episode 4 · The Children's Room" },
    zones: ["bed", "toys", "drawing", "wardrobe"],
    puzzles: ["musicBox", "teddy", "train", "animalOrder", "drawing", "toyClock", "momentOfTruth"],
    carryItem: "musicWheel", metaClue: "grandfatherLetter",
    blurb: { he: "צעצוע שעון שלא מודד זמן, אלא זיכרונות.",
             en: "A toy clock that measures memories, not time." } },
  { id: "ep5", implemented: false, unlock: "ep4",
    title: { he: "פרק 5 · החדר השביעי", en: "Episode 5 · The Seventh Room" },
    zones: ["workshopMirror", "bigClock", "sealSockets", "windowless"],
    puzzles: ["sealOrder", "handprints", "buildKey", "starWindow", "turnKey", "momentOfTruth"],
    carryItem: null, metaClue: "eighthSocket",
    blurb: { he: "סבא קפוא באמצע סיבוב מפתח. לקח לך זמן.",
             en: "Grandfather, frozen mid-turn of a key. Took you long enough." } }
];
var EP1 = EPISODES[0];
var ZONE_ORDER = EP1.zones.slice();
var SOUND_CLOCKS = [ /* position order on the wall; pitch low->high is the solution */
  { id: "soundStar", shape: "★", freq: 523 },
  { id: "soundCircle", shape: "●", freq: 262 },
  { id: "soundSquare", shape: "■", freq: 392 },
  { id: "soundTriangle", shape: "▲", freq: 330 }
];
var SOUND_ORDER = ["soundCircle", "soundTriangle", "soundSquare", "soundStar"];
var TEA_CUPS = [ /* by size, smallest first = the code */
  { id: "red", shape: "●", size: 1 }, { id: "blue", shape: "▲", size: 2 },
  { id: "green", shape: "■", size: 3 }, { id: "gold", shape: "★", size: 4 }
];
var TEA_CODE = TEA_CUPS.map(function (c) { return c.id; });
var SECRET_IDS = ["stampBooks", "stampWindow", "stampTeacher", "catClock", "melody", "photo"];
var ICONS = { magnifier: "🔍", smallKey: "🗝️", gear: "⚙️", oiledGear: "⚙️", oil: "🫙",
  note: "✉️", ironKey: "🔑", hand: "🕐", pocketWatch: "🕰️", photo: "🖼️",
  seal: "✦", ticket: "🎫", stamp: "📮", screw: "🔩" };

/* hotspots per zone: generous rectangles, no pixel hunting */
var HOTSPOTS = {
  workbench: [
    { id: "books", x: 226, y: 150, w: 240, h: 220 },
    { id: "lamp", x: 372, y: 320, w: 150, h: 200 },
    { id: "oil", x: 300, y: 440, w: 96, h: 86 },
    { id: "magnifier", x: 500, y: 440, w: 130, h: 96 },
    { id: "pocketWatch", x: 648, y: 420, w: 130, h: 120 },
    { id: "photoFrame", x: 782, y: 382, w: 136, h: 140 },
    { id: "partsDrawer", x: 414, y: 540, w: 332, h: 116 }
  ],
  clocks: [
    { id: "wallClock", x: 120, y: 70, w: 300, h: 280 },
    { id: "soundStar", x: 470, y: 92, w: 150, h: 170 },
    { id: "soundCircle", x: 640, y: 92, w: 150, h: 170 },
    { id: "soundSquare", x: 810, y: 92, w: 150, h: 170 },
    { id: "soundTriangle", x: 980, y: 92, w: 150, h: 170 },
    { id: "noteFloor", x: 560, y: 560, w: 220, h: 110 },
    { id: "niche", x: 470, y: 320, w: 300, h: 180 },
    { id: "pendulum", x: 1020, y: 290, w: 220, h: 390 }
  ],
  desk: [
    { id: "melodyClock", x: 130, y: 120, w: 220, h: 240 },
    { id: "deskPapers", x: 430, y: 380, w: 300, h: 150 },
    { id: "safe", x: 880, y: 300, w: 280, h: 300 },
    { id: "deskDrawer", x: 430, y: 540, w: 330, h: 120 },
    { id: "hiddenDrawer", x: 430, y: 640, w: 330, h: 70 }
  ],
  tea: [
    { id: "teapot", x: 500, y: 300, w: 240, h: 200 },
    { id: "cups", x: 180, y: 420, w: 560, h: 180 },
    { id: "teaBox", x: 880, y: 330, w: 300, h: 240 },
    { id: "teaShelf", x: 150, y: 110, w: 500, h: 190 }
  ],
  window: [
    { id: "windowView", x: 330, y: 50, w: 620, h: 400 },
    { id: "plant", x: 110, y: 380, w: 260, h: 280 },
    { id: "sill", x: 330, y: 450, w: 620, h: 90 },
    { id: "curtains", x: 960, y: 60, w: 220, h: 420 }
  ],
  teacher: [
    { id: "teacher", x: 300, y: 120, w: 330, h: 520 },
    { id: "teacherHand", x: 560, y: 330, w: 190, h: 160 },
    { id: "archiveDoor", x: 860, y: 70, w: 320, h: 560 }
  ]
};
/* where the cat sits (per zone) when leading to the objective hotspot */
var OBJECTIVE_HOTSPOT = { 1: ["clocks", "wallClock"], 2: ["workbench", "pocketWatch"],
  3: ["workbench", "partsDrawer"], 4: ["clocks", "pendulum"], 5: ["clocks", "noteFloor"],
  6: ["tea", "teaBox"], 7: ["tea", "teaBox"], 8: ["desk", "safe"],
  9: ["teacher", "teacherHand"], 10: ["desk", "hiddenDrawer"], 11: ["teacher", "archiveDoor"] };

/* ================= texts ================= */
var T = {
he: { dir: "rtl", title: "הארכיון השביעי", room: "פרק 1 · חדר השען",
  objective: "המטרה:", inv: "🎒 תיק", journal: "📓 יומן", hint: "💡 רמז", map: "🗺️ מפה",
  settings: "⚙️ הגדרות", restart: "↻ התחלה מחדש", back: "↩ חזרה", close: "סגירה",
  startTitle: "הארכיון השביעי",
  startText: "מתחת לעיר שוכן ארכיון של חדרים שנעלמו מהזמן. החדר הראשון הוא סדנת השען של מורהו של סבא, וכל השעונים בו עומדים על 00:07. שעונית החתולה כבר מחכה בפנים. מצאו מה סבא השאיר כאן, והשלימו את הרגע הקפוא.",
  start: "🗝️ להיכנס לארכיון", cont: "המשך מאיפה שעצרנו", episodes: "🚪 פרקי הסדרה",
  episodesTitle: "דלתות הארכיון", locked: "נעול — סיימו את הפרק הקודם",
  comingSoon: "הפרק בבנייה. החותם הקודם כבר בכיסכם.",
  playEp: "לשחק", bestTime: "הזמן המיטבי: ",
  controls: "עכבר או טאץ׳ לבחינה · חצים ו־Tab לניווט · Enter אישור · Esc חזרה · I תיק · J יומן · H רמז · M מפה · ג׳ויסטיק: D-pad/סטיק, A אישור, B חזרה, X תיק, Y יומן, Start הגדרות",
  journalTitle: "יומן השומר", settingsTitle: "הגדרות", mapTitle: "מפת החדר",
  lang: "שפה / Language", sound: "צליל ומוזיקה", assist: "סימון נצנוץ לנקודות עניין",
  motion: "הפחתת תנועה", difficulty: "רמת קושי", textSize: "גודל טקסט",
  diffNames: { assist: "עזרה לילדים 🐱", normal: "רגיל", challenge: "אתגר" },
  textNames: ["רגיל", "גדול"], slots: "מקומות שמירה (לחיצה = טעינה)",
  slot: "מקום ", slotEmpty: "ריק", slotLoaded: "השמירה נטענה. ברוכים השבים לארכיון.",
  syncLabel: "סנכרון ענן", signIn: "התחברות לחשבון Google", signOut: "התנתקות",
  syncDownloaded: "ההתקדמות מהענן נטענה. ברוכים השבים לארכיון.",
  completeTitle: "החותם הראשון במקומו!",
  freeRoam: "להמשיך לחקור את החדר", again: "לשחק שוב מהתחלה", nextEp: "הפרק הבא: הרכבת של חצות",
  selected: "ביד: ", useOn: "עכשיו לחצו על המקום להשתמש בו",
  emptyInv: "התיק ריק. חפצים שתמצאו יופיעו כאן.",
  dialogueNext: "המשך ▸", dialogueLast: "להיכנס לחדר 🗝️",
  clockTitleWatch: "לכוון את שעון הכיס", clockTitleMelody: "שעון המנגינה",
  clockTextWatch: "המחוג החדש במקומו. לאיזו שעה לכוון? החריטה והיומן זוכרים.",
  clockTextMelody: "שעון קטן עם תיבת נגינה. אומרים שהוא מנגן רק בשעה מיוחדת אחת.",
  hourMinus: "שעה −", hourPlus: "שעה +", minMinus: "דקה −", minPlus: "דקה +",
  clockConfirm: "לסובב את המפתח", clockCancel: "עוד לא",
  codeTitle: "קופסת התה", codeText: "ארבעה סמלים בסדר הנכון. הכוסות בפינת התה יודעות את הסדר — מהקטנה לגדולה.",
  codeClear: "לנקות",
  codeColors: { red: "אדום ●", blue: "כחול ▲", green: "ירוק ■", gold: "זהב ★" },
  zones: { workbench: "שולחן עבודה", clocks: "קיר שעונים", desk: "שולחן סבא", tea: "פינת תה", window: "חלון ועציץ", teacher: "המורה והדלת" },
  obj: ["", "בחנּו שעון קיר בקיר השעונים ולמדו מה קרה לזמן כאן",
    "מצאו את זכוכית המגדלת ובחנּו את החריטה על שעון הכיס",
    "מצאו מפתח קטן, פתחו את מגירת החלפים וקחו את גלגל השיניים",
    "הרכיבו את גלגל השיניים בשעון המטוטלת",
    "קראו את הפתק שנפל, והקישו על ארבעת שעוני הצליל מהנמוך לגבוה",
    "פתחו את קופסת התה בקוד הצבעים של הכוסות, מהקטנה לגדולה",
    "קחו מקופסת התה את מפתח הברזל ואת הפתק של סבא",
    "תקנו את שעון הכיס: המחוג החסר נמצא בכספת, ואחר כך כוונו לשעת החריטה",
    "רגע האמת: הניחו את שעון הכיס המתקתק ביד המורה הקפואה",
    "פתחו את המגירה הנסתרת מתחת לשולחן סבא",
    "הכניסו את החותם לשקע בדלת הארכיון"],
  hs: { wallClock: "שעון קיר", soundStar: "שעון כוכב ★", soundCircle: "שעון עיגול ●",
    soundSquare: "שעון ריבוע ■", soundTriangle: "שעון משולש ▲", noteFloor: "פתק על הרצפה",
    niche: "גומחה בקיר", pendulum: "שעון מטוטלת גדול", books: "מדף ספרים", lamp: "מנורת שולחן",
    oil: "פחית שמן", magnifier: "זכוכית מגדלת", pocketWatch: "שעון כיס", photoFrame: "תצלום במסגרת",
    partsDrawer: "מגירת חלפים", melodyClock: "שעון מנגינה", deskPapers: "ניירות על השולחן",
    safe: "כספת קטנה", deskDrawer: "מגירת שולחן נעולה", hiddenDrawer: "מתחת לשולחן",
    teapot: "קנקן תה", cups: "ארבע כוסות תה", teaBox: "קופסת תה נעולה", teaShelf: "מדף תה",
    windowView: "חלון אחר הצהריים", plant: "עציץ", sill: "אדן החלון", curtains: "וילונות",
    teacher: "המורה הקפוא", teacherHand: "ידו המושטת של המורה", archiveDoor: "דלת הארכיון",
    cat: "שעונית החתולה" },
  items: { magnifier: "זכוכית מגדלת", smallKey: "מפתח קטן", gear: "גלגל שיניים חסר שן",
    oiledGear: "גלגל שיניים משומן", oil: "פחית שמן", note: "פתק של סבא", ironKey: "מפתח ברזל",
    hand: "מחוג שעון", pocketWatch: "שעון כיס מתקתק", photo: "תצלום של סבא",
    seal: "החותם הראשון", ticket: "כרטיס רכבת", stamp: "בול דואר", screw: "בורג זהב" },
  intro: [
    ["המכתב", "״הארכיון בחר בך. אל תאמין לשעון הגדול. — סבא אליהו״. המכתב חיכה במעטפה בלי בול, ולצידו מפתח בלי שיניים."],
    ["דלת הארכיון", "מתחת לעיר, דלת בלי ידית. שבעה שקעים בצורת חותמות, וכולם ריקים. המפתח בלי השיניים נכנס למנעול כאילו נולד שם."],
    ["השעון הגדול", "בלב הארכיון עומד שעון ענק, והוא מתקתק לאחור. תק. תק. כל תקתוק מרגיש כמו צעד של מישהו שמתרחק."],
    ["שעונית", "חתולה אפורה עם עין זהובה ועין כחולה יושבת ליד הדלת הראשונה ומסתכלת עליכם. היא לא קופאת בזמן. היא שייכת לארכיון כולו."],
    ["חדר השען", "זה לא החדר של סבא. זה החדר של מורהו. סבא בא לכאן בליל ההיעלמות כדי לתקן שעון כיס אחד אחרון. כל השעונים עומדים על 00:07. נולדתם, אגב, בשבע ושבע דקות — סבא תמיד הזכיר את זה."]],
  teacherTalk: [
    ["המורה", "״...שבע ושבע. בדיוק בזמן. אליהו אמר שתבואו.״ המורה מחייך, והחדר כולו מתחמם כאילו השמש חזרה מההפסקה."],
    ["המורה", "״הוא תיקן כאן את השעון שלי בלילה ההוא, ואז אמר שהוא חייב להיכנס לחדר השביעי. לא הבנתי אז. עכשיו אני מבין: הוא קנה לכולנו זמן.״"],
    ["שעונית", "מיאו. שעונית קופצת מהשולחן ורצה אל מתחת לשולחן סבא, כאילו משהו שם מחכה כבר שבע שנים."]],
  ending: [
    ["החותם הראשון", "החותם נכנס לשקע בדלת הארכיון בקליק עמוק ומספק. ״החותם הראשון הוא התחלה, לא סוף״."],
    ["השעון הגדול", "השעון הגדול זז דקה אחת אחורה. תק. ואז, מרחוק מאוד, שריקת רכבת."],
    ["פתק חדש", "על דלת הארכיון מופיע פתק שלא היה שם קודם: ״הרכבת יוצאת בחצות. אל תאחר״. ולצידו כרטיס רכבת בלי יעד, שעת יציאה 00:07."]],
  msg: {
    tick: "תקתוק אחד בודד... ואז שקט. כל השעונים עומדים על 00:07, הרגע שבו החדר קפא. היומן נפתח ורשם את הרמז הראשון.",
    tickAgain: "תקתוק אחד, ואז שקט ארוך. 00:07 בכל מקום.",
    tookMag: "זכוכית המגדלת של סבא! הסרט הזהוב אומר שהיא תעבור איתכם לפרקים הבאים.",
    needMag: "על שעון הכיס יש חריטה זעירה, ושלוש ספרות חסרות. צריך משהו שיגדיל אותה.",
    engraving: "דרך הזכוכית החריטה ברורה: 7:07, סמל גלגל שיניים, ומילים קטנות: ״הקטן, לא הגדול״. מישהו תכנן שהשעון הזה יתקתק שוב בדיוק בשעה הזאת.",
    watchNoHand: "שעון הכיס חסר מחוג דקות. אי אפשר לכוון שעון בלי מחוג.",
    watchReady: "המחוג במקומו. עכשיו לכוון את השעה — החריטה אמרה 7:07.",
    handInstalled: "המחוג נכנס בקליק עדין. עכשיו לחצו על שעון הכיס וכוונו אותו לשעת החריטה.",
    wrongTime: "השעון משתעל תקתוק אחד ושותק. לא זאת השעה שבחריטה.",
    watchFixed: "תק. תק. תק. שעון הכיס מתקתק! הוא חם בכף היד, כאילו חיכה שבע שנים לרגע הזה. קחו אותו ליד המושטת של המורה.",
    plant: "מתחת לעציץ מסתתר מפתח קטן! שעונית בטח ידעה כל הזמן.",
    plantEmpty: "העציץ מריח כמו תה וזמן ישן. האדמה לחה, כאילו מישהו השקה אותו אתמול. לפני שבע שנים.",
    drawerLocked: "מגירת החלפים נעולה. צריך מפתח קטן.",
    drawerOpen: "המפתח מסתובב בקליק מספק. בתוך המגירה: גלגל שיניים אחד, חסר שן.",
    tookGear: "גלגל שיניים חסר שן. בדיוק כמו שסבא אהב לתקן.",
    tookOil: "פחית שמן שעונים. ריח של סדנה ישנה וטובה.",
    oiledGear: "טיפה אחת של שמן, והגלגל מבריק כמו חדש. סבא היה גאה.",
    pendulumBroken: "שעון המטוטלת שקט. בלבו חסר גלגל שיניים אחד, והמטוטלת תלויה כמו שאלה.",
    gearFit: "הגלגל נכנס למקומו. המטוטלת מתחילה לזוז... והחדר נושם שוב!",
    chime: "צלצול אחד צלול! מאחורי קיר השעונים נופל פתק, וגומחה קטנה נפתחת בקיר.",
    noteFloor: "פתק בכתב יד מוכר: ״ארבעה שעונים שרים. הקשיבו מהנמוך לגבוה: עיגול, משולש, ריבוע, כוכב. לחצו על הפתק שוב כדי לשמוע הדגמה״.",
    noteFloorDemo: "הדגמה: עיגול ● נמוך, משולש ▲, ריבוע ■, כוכב ★ גבוה. עכשיו תורכם.",
    noteFloorEarly: "אין כאן פתק. רק אבק בצורת שעון.",
    soundEarly: "השעון מצלצל צליל אחד יפה, אבל שום דבר לא קורה. אולי צריך לדעת סדר קודם.",
    soundProgress: "צליל נכון! הגומחה בקיר רועדת קלות.",
    soundWrong: "הצלילים מתערבבים ושותקים. לא נורא — מתחילים מהנמוך שוב. הפתק על הרצפה מדגים.",
    nicheOpen: "הגומחה נפתחת! בפנים חרוט חץ קטן שמצביע לכיוון פינת התה, וריח של תה ישן בורח החוצה.",
    nicheClosed: "גומחה סגורה בקיר, עם ארבעה סמלים חרוטים: ● ▲ ■ ★.",
    nicheDone: "הגומחה פתוחה וריקה. החץ עדיין מצביע לתה.",
    cups: "ארבע כוסות, מהקטנה לגדולה: אדומה עם עיגול ●, כחולה עם משולש ▲, ירוקה עם ריבוע ■, זהובה עם כוכב ★. היומן רשם את הסדר.",
    teapot: "הקנקן עדיין חם. מישהו מזג תה לפני שבע שנים, והזמן לא הספיק לקרר אותו.",
    teaShelf: "קופסאות תה מכל העולם. על אחת כתוב בכתב יד: ״לימים קשים במיוחד״. היא ריקה. מובן.",
    teaBoxLocked: "קופסת התה נעולה במנעול ארבעה סמלים. הכוסות יודעות את הסדר.",
    teaBoxWrong: "המנעול משתעל ומתאפס. מהקטנה לגדולה — הכוסות בפינה.",
    teaBoxOpen: "קליק! קופסת התה נפתחת. בפנים: מפתח ברזל כבד, ופתק מקופל בכתב ידו של סבא.",
    tookIron: "מפתח הברזל בידכם, והפתק אומר: ״אל תתקן את השעון הגדול. תקן את הקטן. — א.״ היומן רשם הכול.",
    teaBoxEmpty: "קופסת התה ריקה, אבל מריחה נפלא.",
    safeLocked: "כספת קטנה וכבדה. מנעול ברזל רציני. צריך מפתח ברזל רציני.",
    safeOpen: "מפתח הברזל מסובב את הכספת בחריקה עמוקה. בפנים, על קטיפה אדומה: מחוג שעון אחד, בדיוק בגודל של שעון הכיס.",
    tookHand: "המחוג החסר בידכם. עכשיו לשולחן העבודה, אל שעון הכיס.",
    safeEmpty: "הכספת ריקה. הקטיפה עדיין שומרת את צורת המחוג.",
    deskDrawer: "מגירת שולחן עם ניירות, עפרונות, ותצלום של כיתה שלמה מחייכת. המורה במרכז, סבא הצעיר בקצה.",
    deskPapers: "חשבונות ישנים, רשימת תיקונים, וציור של שעון עם כנפיים. מישהו חלם כאן בגדול.",
    hiddenEarly: "מתחת לשולחן רק צל ואבק. שעונית מסתכלת לשם מדי פעם, כאילו מחכה למשהו.",
    hiddenOpen: "מגירה נסתרת נגללת מתחת לשולחן! בפנים: תצלום של סבא צעיר ליד דלת עם שבעה שקעים, והחותם הראשון.",
    photoBack: "על גב התצלום, בכתב ידו של סבא: ״החותם הראשון הוא התחלה, לא סוף״. הוא ידע שייעלם. הוא תכנן את זה.",
    tookSeal: "החותם הראשון והתצלום בידכם. עכשיו לדלת הארכיון, אצל המורה.",
    doorLocked: "דלת הארכיון סגורה, עם שקע אחד בצורת חותם. היא מחכה לרגע הקפוא שישוחרר, ולחותם שיימצא.",
    doorSealReady: "השקע בדלת בדיוק בצורת החותם שבידכם. בחרו את החותם מהתיק ולחצו על הדלת.",
    teacherFrozen: "המורה קפוא באמצע חיוך, ידו מושטת כאילו מחכה לשעון שלו. הוא נושם לאט מאוד, כמו ישן.",
    teacherHandEarly: "היד מושטת ומחכה. משהו קטן ומתקתק אמור לנחות בה.",
    teacherAwake: "המורה ער ומחייך. ״שבע ושבע. בדיוק בזמן״.",
    momentTruth: "שעון הכיס נוחת ביד המורה... תק. תק. תק. האור מתחמם, הצבעים חוזרים, והחדר כולו נושם.",
    lamp: "המנורה מחממת את שולחן העבודה באור זהוב.",
    books: "ספרי שעונים עתיקים. אחד פתוח בעמוד על מטוטלות, עם הערות שוליים בכתב יד צעיר של סבא.",
    stampFound: "בול דואר ישן עם ציור שעון! אחד משלושה. היומן רשם.",
    screwFound: "בורג זהב קטן, מוסתר מאחורי גלגל השיניים. רק מי שמחפש באמת מוצא. (סוד אתגר)",
    catClockSecret: "בתוך שעון הסבא הגדול, על כרית קטנה, שעונית ישנה ומגרגרת. היא פותחת עין זהובה אחת, כאילו אומרת: מצאתם אותי.",
    melodyWrong: "השעון מנגן שני צלילים ומתבייש. לא זאת השעה המיוחדת.",
    melodySecret: "שבע ושבע! שעון המנגינה מנגן נעימה שלמה ורכה, כמו שיר ערש לשעונים. סבא בטח כיוון אותו ליום ההולדת של השומר.",
    photoFrame: "תצלום: סבא צעיר ליד מורהו, שניהם מחייכים. על הגב: ״הרכבת יוצאת בחצות״.",
    photoMag: "דרך הזכוכית רואים כתב סמוי על התצלום: ״שבעה חותמות, שבעה חדרים, שעון אחד הולך אחורה״.",
    windowView: "אחר צהריים קפוא מעל גגות העיר. ציפור אחת תלויה באוויר באמצע מעוף, מחכה שבע שנים לרדת.",
    sill: "על אדן החלון: פירורי עוגה, ומפתח ציור של ילד בגיר.",
    curtains: "וילונות כבדים בצבע יין. מאחוריהם רק חלון ועוד אור.",
    cat: "מיאו. שעונית מסתכלת עליכם, ואז על המקום הבא שכדאי לבחון.",
    wrong: "זה לא מתאים כאן. שעונית מעמידה פנים שלא ראתה.",
    already: "כבר עשיתם את זה. היומן זוכר הכול.",
    completeText: "המורה ער, החותם במקומו, והשעון הגדול זז דקה אחורה. בידכם זכוכית המגדלת של סבא, התצלום, וכרטיס רכבת בלי יעד שיוצא ב־00:07. הרכבת של חצות כבר שורקת מרחוק.",
    nextLocked: "הרכבת מחכה בפרק הבא. קודם שחר וילדיו יאשרו את הפרק הזה — ואז בונים את קרון הרכבת."},
  wrongCombos: [
    "שני החפצים האלה לא משתלבים. שעונית מצמצמת עיניים בנימוס.",
    "ניסיון יצירתי! סבא היה מעריך. אבל לא.",
    "החפצים מסתכלים זה על זה ולא קורה כלום. כמו פגישה ראשונה.",
    "לא ככה. אבל היי, לפחות שום דבר לא נשבר."],
  cap: { tick: "[תקתוק בודד]", chime: "[צלצול שעון]", drawer: "[חריקת מגירה]", cat: "[מיאו רך]",
    pickup: "[צליל איסוף]", unlock: "[קליק מנעול]", wrong: "[צליל עדין של לא]",
    note: "[צליל פעמון]", melody: "[מנגינת תיבת נגינה]", train: "[שריקת רכבת מרחוק]",
    warm: "[צלילי פסנתר חמים]", steam: "[אדים מהקנקן]" },
  hints: {
    1: ["שעונית מסתכלת על קיר השעונים. לחצו על שעון קיר.",
        "בקיר השעונים יש שעון קיר גדול משמאל. לחצו עליו.",
        "לכו לקיר השעונים (לשונית למעלה) ולחצו על שעון הקיר."],
    2: ["משהו על שולחן העבודה מגדיל דברים קטנים.",
        "קחו את זכוכית המגדלת מהשולחן, בחרו אותה מהתיק ולחצו על שעון הכיס.",
        "זכוכית מגדלת מהתיק + שעון כיס על שולחן העבודה = החריטה 7:07."],
    3: ["חתולים אוהבים עציצים. גם מפתחות קטנים.",
        "מתחת לעציץ בחלון יש מפתח קטן. איתו פותחים את מגירת החלפים בשולחן העבודה.",
        "מפתח מתחת לעציץ ← מגירת חלפים ← גלגל שיניים."],
    4: ["גלגל שיניים שייך ללב של שעון.",
        "בחרו את גלגל השיניים מהתיק ולחצו על שעון המטוטלת הגדול בקיר השעונים.",
        "גלגל מהתיק + שעון מטוטלת = החדר מתעורר ומצלצל."],
    5: ["הצלצול הפיל משהו. הפתק מדבר על צלילים, לא על שעות.",
        "קראו את הפתק על הרצפה בקיר השעונים. ארבעת שעוני הסמלים מצלצלים בגבהים שונים.",
        "מהנמוך לגבוה: עיגול ●, משולש ▲, ריבוע ■, כוכב ★. לחצו על הפתק להדגמה."],
    6: ["הקוד נמצא בפינת התה, על הכוסות.",
        "בחנּו את ארבע הכוסות: צבע וסמל לכל אחת, לפי גודל.",
        "מהקטנה לגדולה: אדום ●, כחול ▲, ירוק ■, זהב ★. הזינו בקופסת התה."],
    7: ["קופסת התה פתוחה. מה יש בפנים?",
        "לחצו על קופסת התה הפתוחה וקחו את מפתח הברזל והפתק.",
        "קופסת תה בפינת התה ← מפתח ברזל + פתק: ״תקן את הקטן״."],
    8: ["שעון הכיס חסר מחוג. איפה שומרים דברים יקרים?",
        "מפתח הברזל פותח את הכספת בשולחן סבא. המחוג שם. אחר כך כוונו לחריטה.",
        "מפתח ברזל ← כספת ← מחוג ← שעון כיס ← כוונו ל־7:07."],
    9: ["השעון מתקתק. למי הוא שייך?",
        "המורה הקפוא מושיט יד כבר שבע שנים. הניחו בה את שעון הכיס.",
        "בחרו את שעון הכיס מהתיק ולחצו על ידו המושטת של המורה."],
    10: ["שעונית רצה למתחת לשולחן סבא. היא יודעת משהו.",
        "מתחת לשולחן סבא יש מגירה נסתרת. לחצו עליה.",
        "שולחן סבא ← מתחת לשולחן ← תצלום והחותם הראשון."],
    11: ["החותם שייך לדלת.",
        "בחרו את החותם מהתיק ולחצו על דלת הארכיון אצל המורה.",
        "חותם מהתיק + דלת הארכיון = סוף הפרק."]},
  journalData: {
    start: ["תחילת המסע", "כל השעונים בחדר השען עומדים על 00:07. סבא היה כאן בליל ההיעלמות. נולדתם בשבע ושבע דקות."],
    tick: ["הרגע הקפוא", "תקתוק אחד בודד נשמע מהשעון. החדר קפא ב־00:07."],
    engraving: ["החריטה", "על שעון הכיס חרוט 7:07 וסמל גלגל שיניים: ״הקטן, לא הגדול״."],
    soundOrder: ["סדר הצלילים", "מהנמוך לגבוה: עיגול ●, משולש ▲, ריבוע ■, כוכב ★."],
    teaCode: ["קוד הכוסות", "מהקטנה לגדולה: אדום ●, כחול ▲, ירוק ■, זהב ★."],
    grandfatherNote: ["הפתק של סבא", "״אל תתקן את השעון הגדול. תקן את הקטן״."],
    teacher: ["המורה ער", "״הוא נכנס לחדר השביעי כדי לקנות לכולנו זמן״."],
    metaPhoto: ["מסתורין סבא · התצלום", "סבא צעיר ליד דלת עם שבעה שקעים. על הגב: ״החותם הראשון הוא התחלה, לא סוף״. הוא ידע שייעלם."],
    photo: ["כתב סמוי", "על התצלום במסגרת: ״שבעה חותמות, שבעה חדרים, שעון אחד הולך אחורה״."],
    stamps: ["בולי דואר", "בולים עם ציור שעון, אחד בכל פינה נסתרת של החדר."],
    trainNote: ["הרכבת של חצות", "״הרכבת יוצאת בחצות. אל תאחר״. כרטיס בלי יעד, יציאה 00:07."]},
  stats: function (time, best, hints, secrets, total) {
    return "זמן: " + time + " · מיטבי: " + best + " · רמזים: " + hints + " · סודות: " + secrets + "/" + total; }
},
en: { dir: "ltr", title: "The Seventh Archive", room: "Episode 1 · The Clockmaker's Room",
  objective: "Objective:", inv: "🎒 Bag", journal: "📓 Journal", hint: "💡 Hint", map: "🗺️ Map",
  settings: "⚙️ Settings", restart: "↻ Restart", back: "↩ Back", close: "Close",
  startTitle: "The Seventh Archive",
  startText: "Beneath the city lies an archive of rooms lost from time. The first room is the workshop of Grandfather's teacher, and every clock stands at 00:07. Shaonit the cat is already waiting inside. Find what Grandfather left here, and complete the frozen moment.",
  start: "🗝️ Enter the archive", cont: "Continue where we left off", episodes: "🚪 Episodes",
  episodesTitle: "Doors of the Archive", locked: "Locked — finish the previous episode",
  comingSoon: "This episode is being built. The previous seal is already in your pocket.",
  playEp: "Play", bestTime: "Best time: ",
  controls: "Mouse or touch to examine · Arrows and Tab to navigate · Enter confirm · Esc back · I bag · J journal · H hint · M map · Gamepad: D-pad/stick, A confirm, B back, X bag, Y journal, Start settings",
  journalTitle: "Keeper's Journal", settingsTitle: "Settings", mapTitle: "Room Map",
  lang: "Language / שפה", sound: "Sound and music", assist: "Sparkle markers on hotspots",
  motion: "Reduce motion", difficulty: "Difficulty", textSize: "Text size",
  diffNames: { assist: "Kids' assist 🐱", normal: "Normal", challenge: "Challenge" },
  textNames: ["Normal", "Large"], slots: "Save slots (tap to load)",
  slot: "Slot ", slotEmpty: "empty", slotLoaded: "Save loaded. Welcome back to the archive.",
  syncLabel: "Cloud sync", signIn: "Sign in with Google", signOut: "Sign out",
  syncDownloaded: "Cloud progress loaded. Welcome back to the archive.",
  completeTitle: "The first seal is in place!",
  freeRoam: "Keep exploring the room", again: "Play again from the start", nextEp: "Next episode: The Midnight Train",
  selected: "Holding: ", useOn: "Now tap where to use it",
  emptyInv: "The bag is empty. Things you find will appear here.",
  dialogueNext: "Continue ▸", dialogueLast: "Enter the room 🗝️",
  clockTitleWatch: "Set the pocket watch", clockTitleMelody: "The melody clock",
  clockTextWatch: "The new hand is in place. What time? The engraving and the journal remember.",
  clockTextMelody: "A small clock with a music box. They say it plays at one special time only.",
  hourMinus: "Hour −", hourPlus: "Hour +", minMinus: "Min −", minPlus: "Min +",
  clockConfirm: "Wind the key", clockCancel: "Not yet",
  codeTitle: "The tea box", codeText: "Four symbols in the right order. The cups in the tea corner know it — smallest to largest.",
  codeClear: "Clear",
  codeColors: { red: "Red ●", blue: "Blue ▲", green: "Green ■", gold: "Gold ★" },
  zones: { workbench: "Workbench", clocks: "Clock wall", desk: "Grandfather's desk", tea: "Tea corner", window: "Window & plant", teacher: "Teacher & door" },
  obj: ["", "Examine a wall clock on the clock wall and learn what happened to time here",
    "Find the magnifying glass and examine the engraving on the pocket watch",
    "Find a small key, open the parts drawer and take the gear",
    "Fit the gear into the pendulum clock",
    "Read the fallen note, then tap the four sound-clocks from low to high",
    "Open the tea box with the cups' color code, smallest to largest",
    "Take the iron key and Grandfather's note from the tea box",
    "Repair the pocket watch: the missing hand is in the safe, then set it to the engraved time",
    "The moment of truth: place the ticking pocket watch in the frozen teacher's hand",
    "Open the hidden drawer under Grandfather's desk",
    "Place the seal into the archive door socket"],
  hs: { wallClock: "Wall clock", soundStar: "Star clock ★", soundCircle: "Circle clock ●",
    soundSquare: "Square clock ■", soundTriangle: "Triangle clock ▲", noteFloor: "Note on the floor",
    niche: "Wall niche", pendulum: "Grand pendulum clock", books: "Bookshelf", lamp: "Desk lamp",
    oil: "Oil can", magnifier: "Magnifying glass", pocketWatch: "Pocket watch", photoFrame: "Framed photograph",
    partsDrawer: "Parts drawer", melodyClock: "Melody clock", deskPapers: "Papers on the desk",
    safe: "Small safe", deskDrawer: "Locked desk drawer", hiddenDrawer: "Under the desk",
    teapot: "Teapot", cups: "Four tea cups", teaBox: "Locked tea box", teaShelf: "Tea shelf",
    windowView: "Afternoon window", plant: "Plant", sill: "Window sill", curtains: "Curtains",
    teacher: "The frozen teacher", teacherHand: "The teacher's outstretched hand", archiveDoor: "Archive door",
    cat: "Shaonit the cat" },
  items: { magnifier: "Magnifying glass", smallKey: "Small key", gear: "Gear missing a tooth",
    oiledGear: "Oiled gear", oil: "Oil can", note: "Grandfather's note", ironKey: "Iron key",
    hand: "Clock hand", pocketWatch: "Ticking pocket watch", photo: "Photograph of Grandfather",
    seal: "The first seal", ticket: "Train ticket", stamp: "Postage stamp", screw: "Golden screw" },
  intro: [
    ["The letter", "\"The archive has chosen you. Do not trust the big clock. — Grandfather Eliyahu.\" The letter waited in an envelope with no stamp, beside a key with no teeth."],
    ["The archive door", "Beneath the city, a door with no handle. Seven seal-shaped sockets, all empty. The toothless key fits the lock as if born there."],
    ["The big clock", "At the archive's heart stands an enormous clock, ticking backward. Tick. Tick. Each tick feels like a step of someone moving away."],
    ["Shaonit", "A grey cat with one gold eye and one blue eye sits by the first door, watching you. She does not freeze in time. She belongs to the whole archive."],
    ["The clockmaker's room", "This is not Grandfather's room. It is his teacher's. Grandfather came here the night he vanished to repair one last pocket watch. Every clock stands at 00:07. You were born, by the way, at seven-oh-seven — Grandfather always mentioned it."]],
  teacherTalk: [
    ["The teacher", "\"...Seven-oh-seven. Right on time. Eliyahu said you would come.\" The teacher smiles, and the whole room warms as if the sun returned from its break."],
    ["The teacher", "\"He repaired my watch here that night, then said he had to enter the seventh room. I did not understand then. Now I do: he bought us all time.\""],
    ["Shaonit", "Meow. Shaonit leaps off the table and runs under Grandfather's desk, as if something there has waited seven years."]],
  ending: [
    ["The first seal", "The seal settles into the archive door socket with a deep, satisfying click. \"The first seal is a beginning, not an end.\""],
    ["The big clock", "The big clock moves one minute backward. Tick. Then, very far away, a train whistle."],
    ["A new note", "On the archive door appears a note that was not there before: \"The train leaves at midnight. Do not be late.\" Beside it, a train ticket with no destination, departing 00:07."]],
  msg: {
    tick: "One lonely tick... then silence. Every clock stands at 00:07, the moment the room froze. The journal opened and recorded the first clue.",
    tickAgain: "One tick, then a long silence. 00:07 everywhere.",
    tookMag: "Grandfather's magnifying glass! The gold ribbon means it travels with you to later episodes.",
    needMag: "There is a tiny engraving on the pocket watch, three digits missing. You need something to enlarge it.",
    engraving: "Through the glass the engraving is clear: 7:07, a gear symbol, and small words: \"The small one, not the big one.\" Someone planned for this watch to tick again at exactly this time.",
    watchNoHand: "The pocket watch is missing its minute hand. You cannot set a watch with no hand.",
    watchReady: "The hand is in place. Now set the time — the engraving said 7:07.",
    handInstalled: "The hand clicks in gently. Now tap the pocket watch and set it to the engraved time.",
    wrongTime: "The watch coughs one tick and falls silent. That is not the engraved time.",
    watchFixed: "Tick. Tick. Tick. The pocket watch is ticking! Warm in your palm, as if it waited seven years for this moment. Take it to the teacher's outstretched hand.",
    plant: "A small key hides under the plant! Shaonit surely knew all along.",
    plantEmpty: "The plant smells of tea and old time. The soil is damp, as if watered yesterday. Seven years ago.",
    drawerLocked: "The parts drawer is locked. It needs a small key.",
    drawerOpen: "The key turns with a satisfying click. Inside: one gear, missing a tooth.",
    tookGear: "A gear missing a tooth. Just the kind Grandfather loved to fix.",
    tookOil: "A can of clock oil. It smells of a good old workshop.",
    oiledGear: "One drop of oil and the gear shines like new. Grandfather would be proud.",
    pendulumBroken: "The pendulum clock is silent. One gear is missing from its heart, and the pendulum hangs like a question.",
    gearFit: "The gear clicks into place. The pendulum begins to swing... and the room breathes again!",
    chime: "One clear chime! Behind the clock wall a note falls, and a small niche opens in the wall.",
    noteFloor: "A note in familiar handwriting: \"Four clocks sing. Listen from low to high: circle, triangle, square, star. Tap the note again to hear a demo.\"",
    noteFloorDemo: "Demo: circle ● low, triangle ▲, square ■, star ★ high. Now your turn.",
    noteFloorEarly: "No note here. Only dust shaped like a clock.",
    soundEarly: "The clock chimes one pretty note, but nothing happens. Perhaps you need to know an order first.",
    soundProgress: "Right note! The niche in the wall trembles slightly.",
    soundWrong: "The notes tangle and fall silent. No harm — start from the lowest again. The note on the floor demonstrates.",
    nicheOpen: "The niche opens! Inside, a small carved arrow points toward the tea corner, and the smell of old tea escapes.",
    nicheClosed: "A closed niche in the wall, with four carved symbols: ● ▲ ■ ★.",
    nicheDone: "The niche is open and empty. The arrow still points to tea.",
    cups: "Four cups, smallest to largest: red with a circle ●, blue with a triangle ▲, green with a square ■, gold with a star ★. The journal recorded the order.",
    teapot: "The teapot is still warm. Someone poured tea seven years ago, and time never got to cool it.",
    teaShelf: "Tea tins from all over the world. One is labeled in handwriting: \"For especially hard days.\" It is empty. Understandable.",
    teaBoxLocked: "The tea box is locked with a four-symbol lock. The cups know the order.",
    teaBoxWrong: "The lock coughs and resets. Smallest to largest — the cups in the corner.",
    teaBoxOpen: "Click! The tea box opens. Inside: a heavy iron key, and a folded note in Grandfather's hand.",
    tookIron: "The iron key is yours, and the note says: \"Do not fix the big clock. Fix the small one. — A.\" The journal recorded everything.",
    teaBoxEmpty: "The tea box is empty, but it smells wonderful.",
    safeLocked: "A small, heavy safe. A serious iron lock. It needs a serious iron key.",
    safeOpen: "The iron key turns the safe with a deep creak. Inside, on red velvet: one clock hand, exactly pocket-watch size.",
    tookHand: "The missing hand is yours. Now to the workbench, to the pocket watch.",
    safeEmpty: "The safe is empty. The velvet still keeps the hand's shape.",
    deskDrawer: "A desk drawer with papers, pencils, and a photograph of a whole smiling class. The teacher in the middle, young Grandfather at the edge.",
    deskPapers: "Old bills, a repair list, and a drawing of a clock with wings. Someone dreamed big here.",
    hiddenEarly: "Under the desk, only shadow and dust. Shaonit glances there now and then, as if waiting for something.",
    hiddenOpen: "A hidden drawer slides out under the desk! Inside: a photograph of young Grandfather beside a door with seven sockets, and the first seal.",
    photoBack: "On the photograph's back, in Grandfather's hand: \"The first seal is a beginning, not an end.\" He knew he would vanish. He planned it.",
    tookSeal: "The first seal and the photograph are yours. Now to the archive door, by the teacher.",
    doorLocked: "The archive door is shut, with one seal-shaped socket. It waits for the frozen moment to be released, and for the seal to be found.",
    doorSealReady: "The door socket is exactly your seal's shape. Select the seal in your bag and tap the door.",
    teacherFrozen: "The teacher is frozen mid-smile, hand outstretched as if waiting for his watch. He breathes very slowly, like someone asleep.",
    teacherHandEarly: "The hand waits, outstretched. Something small and ticking should land in it.",
    teacherAwake: "The teacher is awake and smiling. \"Seven-oh-seven. Right on time.\"",
    momentTruth: "The pocket watch lands in the teacher's hand... tick. Tick. Tick. The light warms, colors return, and the whole room breathes.",
    lamp: "The lamp warms the workbench with golden light.",
    books: "Ancient clock books. One lies open at a page about pendulums, with margin notes in Grandfather's young hand.",
    stampFound: "An old postage stamp with a clock drawing! One of three. The journal recorded it.",
    screwFound: "A small golden screw, hidden behind the gear. Only real searchers find it. (challenge secret)",
    catClockSecret: "Inside the grand clock, on a small cushion, Shaonit sleeps and purrs. She opens one gold eye, as if to say: you found me.",
    melodyWrong: "The clock plays two notes and blushes. That is not the special time.",
    melodySecret: "Seven-oh-seven! The melody clock plays a whole soft tune, like a lullaby for clocks. Grandfather must have set it to the keeper's birthday.",
    photoFrame: "A photograph: young Grandfather beside his teacher, both smiling. On the back: \"The train leaves at midnight.\"",
    photoMag: "Through the glass, hidden writing appears on the photograph: \"Seven seals, seven rooms, one clock running backward.\"",
    windowView: "A frozen afternoon over the city rooftops. One bird hangs mid-flight in the air, waiting seven years to land.",
    sill: "On the window sill: cake crumbs, and a child's chalk drawing of a key.",
    curtains: "Heavy wine-colored curtains. Behind them, only window and more light.",
    cat: "Meow. Shaonit looks at you, then at the next place worth examining.",
    wrong: "That does not fit here. Shaonit pretends she did not see.",
    already: "Already done. The journal remembers everything.",
    completeText: "The teacher is awake, the seal is in place, and the big clock moved one minute backward. In your hands: Grandfather's magnifying glass, the photograph, and a train ticket with no destination, departing 00:07. The midnight train is already whistling in the distance.",
    nextLocked: "The train waits in the next episode. First Shahar and his children approve this one — then we build the train car."},
  wrongCombos: [
    "Those two do not combine. Shaonit narrows her eyes politely.",
    "Creative try! Grandfather would appreciate it. But no.",
    "The items look at each other and nothing happens. Like a first date.",
    "Not like that. But hey, at least nothing broke."],
  cap: { tick: "[single tick]", chime: "[clock chime]", drawer: "[drawer creak]", cat: "[soft meow]",
    pickup: "[pickup chime]", unlock: "[lock click]", wrong: "[gentle no sound]",
    note: "[bell note]", melody: "[music box melody]", train: "[distant train whistle]",
    warm: "[warm piano notes]", steam: "[steam from the teapot]" },
  hints: {
    1: ["Shaonit is looking at the clock wall. Tap a wall clock.",
        "On the clock wall there is a big wall clock on the left. Tap it.",
        "Go to the clock wall (tab above) and tap the wall clock."],
    2: ["Something on the workbench makes small things bigger.",
        "Take the magnifying glass from the bench, select it in your bag, tap the pocket watch.",
        "Magnifying glass from bag + pocket watch on the workbench = the 7:07 engraving."],
    3: ["Cats love plants. So do small keys.",
        "Under the plant by the window is a small key. It opens the parts drawer at the workbench.",
        "Key under plant → parts drawer → gear."],
    4: ["A gear belongs in a clock's heart.",
        "Select the gear in your bag and tap the grand pendulum clock on the clock wall.",
        "Gear from bag + pendulum clock = the room wakes and chimes."],
    5: ["The chime knocked something down. The note speaks of sounds, not hours.",
        "Read the note on the floor by the clock wall. The four symbol clocks chime at different pitches.",
        "Low to high: circle ●, triangle ▲, square ■, star ★. Tap the note for a demo."],
    6: ["The code is in the tea corner, on the cups.",
        "Examine the four cups: a color and symbol each, by size.",
        "Smallest to largest: red ●, blue ▲, green ■, gold ★. Enter it on the tea box."],
    7: ["The tea box is open. What is inside?",
        "Tap the open tea box and take the iron key and the note.",
        "Tea box in the tea corner → iron key + note: \"Fix the small one.\""],
    8: ["The pocket watch is missing a hand. Where are precious things kept?",
        "The iron key opens the safe at Grandfather's desk. The hand is there. Then set the engraved time.",
        "Iron key → safe → hand → pocket watch → set 7:07."],
    9: ["The watch is ticking. Whose is it?",
        "The frozen teacher has held out his hand for seven years. Place the pocket watch in it.",
        "Select the pocket watch in your bag and tap the teacher's outstretched hand."],
    10: ["Shaonit ran under Grandfather's desk. She knows something.",
        "Under Grandfather's desk is a hidden drawer. Tap it.",
        "Grandfather's desk → under the desk → photograph and the first seal."],
    11: ["The seal belongs to the door.",
        "Select the seal in your bag and tap the archive door by the teacher.",
        "Seal from bag + archive door = end of episode."]},
  journalData: {
    start: ["The journey begins", "Every clock in the clockmaker's room stands at 00:07. Grandfather was here the night he vanished. You were born at seven-oh-seven."],
    tick: ["The frozen moment", "One lonely tick sounded from the clock. The room froze at 00:07."],
    engraving: ["The engraving", "The pocket watch is engraved 7:07 with a gear symbol: \"The small one, not the big one.\""],
    soundOrder: ["The sound order", "Low to high: circle ●, triangle ▲, square ■, star ★."],
    teaCode: ["The cup code", "Smallest to largest: red ●, blue ▲, green ■, gold ★."],
    grandfatherNote: ["Grandfather's note", "\"Do not fix the big clock. Fix the small one.\""],
    teacher: ["The teacher awake", "\"He entered the seventh room to buy us all time.\""],
    metaPhoto: ["Grandfather mystery · the photograph", "Young Grandfather beside a door with seven sockets. On the back: \"The first seal is a beginning, not an end.\" He knew he would vanish."],
    photo: ["Hidden writing", "On the framed photograph: \"Seven seals, seven rooms, one clock running backward.\""],
    stamps: ["Postage stamps", "Stamps with a clock drawing, one in each hidden corner of the room."],
    trainNote: ["The midnight train", "\"The train leaves at midnight. Do not be late.\" A ticket with no destination, departing 00:07."]},
  stats: function (time, best, hints, secrets, total) {
    return "Time: " + time + " · Best: " + best + " · Hints: " + hints + " · Secrets: " + secrets + "/" + total; }
}};

/* ================= state ================= */
function freshState() {
  return { version: 2, episode: "ep1", started: false, introSeen: false,
    zone: "workbench", inventory: [], selected: null, flags: {},
    journal: ["start"], hintsUsed: 0, hintTier: 0, secretsFound: [],
    playSeconds: 0, completed: false, soundProgress: 0, codeProgress: [], updatedAt: 0,
    settings: { lang: "he", sound: true, sparkles: true, motion: false,
                difficulty: "normal", textLarge: false } };
}
var S = freshState();
var slot = 1, loadSource = "empty", hadSave = false;
(function initLoad() {
  try {
    var r = window.ArchiveSave.load(1);
    loadSource = r.source;
    if (r.state) {
      S = Object.assign(freshState(), r.state);
      S.settings = Object.assign(freshState().settings, r.state.settings || {});
      S.flags = r.state.flags || {}; S.inventory = r.state.inventory || [];
      S.journal = r.state.journal || ["start"];
      S.secretsFound = r.state.secretsFound || [];
      hadSave = !!(S.started || S.inventory.length || S.flags.tick);
    }
  } catch (e) {}
})();
function t() { return T[S.settings.lang]; }
function $(id) { return document.getElementById(id); }
function save() {
  S.version = 2;
  S.updatedAt = Date.now();
  try { window.ArchiveSave.save(slot, S); } catch (e) {}
  try { window.ArchiveSync.enqueueSave(slot, S); } catch (e) {}
}
function has(item) { return S.inventory.indexOf(item) >= 0; }
function give(item) { if (!has(item)) S.inventory.push(item); }
function take(item) { S.inventory = S.inventory.filter(function (i) { return i !== item; });
  if (S.selected === item) S.selected = null; }
function addJournal(id) { if (S.journal.indexOf(id) < 0) S.journal.push(id); }
function findSecret(id) {
  if (S.secretsFound.indexOf(id) >= 0) return false;
  S.secretsFound.push(id); return true;
}
function secretTotal() { return SECRET_IDS.length + (S.settings.difficulty === "challenge" ? 1 : 0); }

/* current puzzle 1..11 derived from flags — no dead ends, order-safe */
function puzzle() {
  var f = S.flags;
  if (!f.tick) return 1;
  if (!f.engraving) return 2;
  if (!f.gearTaken) return 3;
  if (!f.pendulumOn) return 4;
  if (!f.nicheOpen) return 5;
  if (!f.teaBoxOpen) return 6;
  if (!f.ironTaken) return 7;
  if (!f.watchFixed) return 8;
  if (!f.teacherAwake) return 9;
  if (!f.sealTaken) return 10;
  return 11;
}
function objective() { return t().obj[puzzle()]; }
var lastPuzzle = puzzle();
function afterChange() {
  var p = puzzle();
  if (p !== lastPuzzle) { lastPuzzle = p; S.hintTier = 0; }
  catLead(); save(); refreshUI();
}

/* ================= audio (synthesized, captioned) ================= */
var AC = null, padNodes = null;
function audio() {
  if (!S.settings.sound) return null;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
    return AC;
  } catch (e) { return null; }
}
function tone(freq, dur, type, vol, when, slide) {
  var ac = audio(); if (!ac) return;
  var o = ac.createOscillator(), g = ac.createGain();
  var t0 = ac.currentTime + (when || 0);
  o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noiseBurst(dur, vol, freq) {
  var ac = audio(); if (!ac) return;
  var len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate);
  var d = buf.getChannelData(0);
  for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  var src = ac.createBufferSource(); src.buffer = buf;
  var flt = ac.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = freq || 800;
  var g = ac.createGain(); g.gain.value = vol || 0.08;
  src.connect(flt); flt.connect(g); g.connect(ac.destination); src.start();
}
function sfx(name, arg) {
  caption(t().cap[name] || "");
  if (!S.settings.sound) return;
  if (name === "tick") { tone(1900, 0.05, "square", 0.05); noiseBurst(0.04, 0.05, 2400); }
  else if (name === "chime") { tone(880, 1.6, "sine", 0.16); tone(1320, 1.2, "sine", 0.08, 0.02); tone(1760, 0.9, "sine", 0.05, 0.04); }
  else if (name === "note") { tone(arg || 440, 1.1, "sine", 0.15); tone((arg || 440) * 2, 0.7, "sine", 0.05, 0.02); }
  else if (name === "drawer") noiseBurst(0.45, 0.12, 420);
  else if (name === "unlock") { tone(520, 0.08, "square", 0.07); tone(780, 0.12, "square", 0.07, 0.09); }
  else if (name === "pickup") { tone(990, 0.18, "sine", 0.1); tone(1480, 0.25, "sine", 0.08, 0.09); }
  else if (name === "cat") { tone(720, 0.35, "sine", 0.1, 0, 980); tone(980, 0.3, "sine", 0.07, 0.3, 620); }
  else if (name === "wrong") tone(220, 0.25, "sine", 0.06, 0, 196);
  else if (name === "steam") noiseBurst(0.6, 0.04, 3000);
  else if (name === "melody") [523, 587, 659, 784, 659, 587, 523].forEach(function (f, i) { tone(f, 0.55, "triangle", 0.11, i * 0.24); });
  else if (name === "warm") [262, 330, 392, 523].forEach(function (f, i) { tone(f, 1.4, "triangle", 0.09, i * 0.28); });
  else if (name === "train") { tone(392, 1.6, "sine", 0.07); tone(494, 1.6, "sine", 0.06, 0.05); tone(392, 2.2, "sine", 0.05, 1.8); tone(587, 2.2, "sine", 0.045, 1.85); }
}
function startPad() {
  var ac = audio(); if (!ac || padNodes) return;
  var g = ac.createGain(); g.gain.value = 0.016; g.connect(ac.destination);
  var os = [196, 247, 294].map(function (f) {
    var o = ac.createOscillator(); o.type = "triangle"; o.frequency.value = f;
    o.connect(g); o.start(); return o;
  });
  padNodes = { g: g, os: os };
}
var capTimer = null;
function caption(txt) {
  if (!txt) return;
  var c = $("caption"); c.textContent = txt; c.classList.remove("hidden");
  clearTimeout(capTimer);
  capTimer = setTimeout(function () { c.classList.add("hidden"); }, 2400);
}
var toastTimer = null;
function toast(txt, ms) {
  var el = $("toast"); el.textContent = txt; el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.add("hidden"); }, ms || 4600);
}
function detail(icon, title, text) {
  $("detailArt").textContent = icon; $("detailTitle").textContent = title;
  $("detailText").textContent = text; openPanel("detailPanel");
}

/* ================= dialogue ================= */
var dialogue = null;
function showDialogue(lines, onDone, lastLabel) {
  dialogue = { lines: lines, i: 0, onDone: onDone || null, lastLabel: lastLabel || null };
  renderDialogue(); openPanel("dialoguePanel");
}
function renderDialogue() {
  if (!dialogue) return;
  var line = dialogue.lines[dialogue.i];
  $("dialogueSpeaker").textContent = line[0];
  $("dialogueText").textContent = line[1];
  $("btnDialogueNext").textContent =
    dialogue.i >= dialogue.lines.length - 1 ? (dialogue.lastLabel || t().close) : t().dialogueNext;
}
function advanceDialogue() {
  if (!dialogue) return;
  sfx("tick");
  if (dialogue.i < dialogue.lines.length - 1) { dialogue.i++; renderDialogue(); return; }
  var done = dialogue.onDone; dialogue = null;
  $("dialoguePanel").classList.add("hidden");
  if (done) done();
}

/* ================= items & combos ================= */
function selectItem(item) {
  audio(); startPad();
  if (S.selected && S.selected !== item) {
    if (combine(S.selected, item)) { S.selected = null; afterChange(); return; }
    var msgs = t().wrongCombos;
    toast(msgs[Math.floor(Math.random() * msgs.length)]);
    sfx("wrong"); S.selected = item; refreshUI(); return;
  }
  S.selected = (S.selected === item) ? null : item;
  refreshUI();
}
function combine(a, b) {
  var pair = [a, b].sort().join("+");
  if (pair === "gear+oil") {
    take("gear"); take("oil"); give("oiledGear"); S.flags.gearOiled = true;
    sfx("pickup"); toast(t().msg.oiledGear, 5200); return true;
  }
  if (pair === "magnifier+note") { detail("✉️", t().items.note, t().msg.tookIron); return true; }
  if (pair === "magnifier+photo") {
    if (findSecret("photo")) { addJournal("photo"); }
    detail("🖼️", t().items.photo, t().msg.photoMag + " " + t().msg.photoBack); return true;
  }
  if (pair === "hand+pocketWatch") return installHand();
  return false;
}
function installHand() {
  if (!has("hand")) return false;
  take("hand"); S.flags.handInstalled = true;
  sfx("unlock"); toast(t().msg.handInstalled, 5600); return true;
}
function stampSecret(id) {
  if (findSecret(id)) {
    give("stamp"); addJournal("stamps"); sfx("pickup");
    toast("📮 " + t().msg.stampFound + " (" +
      S.secretsFound.filter(function (x) { return x.indexOf("stamp") === 0; }).length + "/3)", 5200);
    afterChange(); return true;
  }
  return false;
}

/* ================= puzzle logic ================= */
function useItemOn(item, hs) {
  var f = S.flags, L = t();
  if (item === "magnifier" && hs === "pocketWatch") {
    if (!f.engraving) { f.engraving = true; addJournal("engraving"); }
    detail("🔍", L.hs.pocketWatch, L.msg.engraving); afterChange(); return true;
  }
  if (item === "magnifier" && (hs === "photoFrame")) {
    findSecret("photo"); addJournal("photo");
    detail("🖼️", L.hs.photoFrame, L.msg.photoMag); afterChange(); return true;
  }
  if (item === "smallKey" && hs === "partsDrawer") {
    if (f.drawerOpen) { toast(L.msg.already); return true; }
    f.drawerOpen = true; sfx("unlock");
    setTimeout(function () { sfx("drawer"); }, 150);
    toast(L.msg.drawerOpen, 5400); afterChange(); return true;
  }
  if ((item === "gear" || item === "oiledGear") && hs === "pendulum") {
    if (f.pendulumOn) { toast(L.msg.already); return true; }
    take(item); f.pendulumOn = true; f.noteFell = true;
    toast(L.msg.gearFit, 5400);
    setTimeout(function () { sfx("chime"); toast(L.msg.chime, 6000); }, 1300);
    afterChange(); return true;
  }
  if (item === "ironKey" && hs === "safe") {
    if (f.safeOpen) { toast(L.msg.already); return true; }
    f.safeOpen = true; sfx("unlock");
    setTimeout(function () { sfx("drawer"); }, 200);
    toast(L.msg.safeOpen, 6000); afterChange(); return true;
  }
  if (item === "hand" && hs === "pocketWatch") {
    var ok = installHand(); afterChange(); return ok;
  }
  if (item === "pocketWatch" && (hs === "teacherHand" || hs === "teacher")) {
    if (f.teacherAwake) { toast(L.msg.teacherAwake); return true; }
    momentOfTruth(); return true;
  }
  if (item === "seal" && hs === "archiveDoor") {
    if (!f.teacherAwake) { toast(L.msg.doorLocked); return true; }
    finishEpisode(); return true;
  }
  toast(L.msg.wrong); sfx("wrong"); return false;
}
function momentOfTruth() {
  S.flags.teacherAwake = true; take("pocketWatch");
  addJournal("teacher"); sfx("warm");
  toast(t().msg.momentTruth, 6000);
  setTimeout(function () { showDialogue(t().teacherTalk, function () { afterChange(); }); }, 900);
  afterChange();
}
function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  var m = Math.floor(sec / 60), s = sec % 60;
  return m + ":" + (s < 10 ? "0" : "") + s;
}
function finishEpisode() {
  S.flags.sealPlaced = true; S.completed = true;
  give("ticket"); addJournal("trainNote");
  var best = S.playSeconds;
  try {
    best = window.ArchiveSave.recordBest("ep1", Math.max(1, S.playSeconds));
    window.ArchiveSave.unlock("ep2");
    if (window.ArchiveSync) window.ArchiveSync.submitBest("ep1", best, S.secretsFound.length);
  } catch (e) {}
  sfx("chime");
  setTimeout(function () { sfx("train"); }, 1600);
  showDialogue(t().ending, function () {
    $("completeTitle").textContent = t().completeTitle;
    $("completeText").textContent = t().msg.completeText;
    $("completeStats").textContent = t().stats(fmtTime(S.playSeconds), fmtTime(best),
      S.hintsUsed, S.secretsFound.length, secretTotal());
    openPanel("completeScreen");
  });
  afterChange();
}
function soundClockTap(id) {
  var clock = SOUND_CLOCKS.filter(function (c) { return c.id === id; })[0];
  sfx("note", clock.freq);
  flashClock = id; flashUntil = performance.now() + 650;
  if (!S.flags.noteFell || S.flags.nicheOpen) {
    if (!S.flags.noteFell) toast(t().msg.soundEarly);
    return;
  }
  if (SOUND_ORDER[S.soundProgress] === id) {
    S.soundProgress++;
    if (S.soundProgress >= SOUND_ORDER.length) {
      S.flags.nicheOpen = true; S.soundProgress = 0;
      addJournal("soundOrder"); sfx("unlock");
      setTimeout(function () { sfx("drawer"); toast(t().msg.nicheOpen, 6200); }, 350);
    } else toast(t().msg.soundProgress + " (" + S.soundProgress + "/4)");
  } else {
    S.soundProgress = (id === SOUND_ORDER[0]) ? 1 : 0;
    toast(t().msg.soundWrong, 5600);
  }
  afterChange();
}
function demoSoundOrder() {
  toast(t().msg.noteFloorDemo, 6200);
  SOUND_ORDER.forEach(function (id, i) {
    var clock = SOUND_CLOCKS.filter(function (c) { return c.id === id; })[0];
    setTimeout(function () {
      sfx("note", clock.freq); flashClock = id; flashUntil = performance.now() + 650;
    }, i * 620);
  });
}
var flashClock = null, flashUntil = 0;

/* clock-setting UI (pocket watch repair + melody secret) */
var clockUI = { mode: null, hour: 0, min: 7 };
function openClock(mode) {
  clockUI.mode = mode;
  clockUI.hour = mode === "watch" ? 0 : 12;
  clockUI.min = 7;
  $("clockTitle").textContent = mode === "watch" ? t().clockTitleWatch : t().clockTitleMelody;
  $("clockText").textContent = mode === "watch" ? t().clockTextWatch : t().clockTextMelody;
  renderClock(); openPanel("clockPanel");
}
function renderClock() {
  var h = clockUI.hour, m = clockUI.min;
  $("clockDisplay").textContent = (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
}
function adjustClock(dh, dm) {
  clockUI.hour = ((clockUI.hour + dh) % 12 + 12) % 12;
  clockUI.min = ((clockUI.min + dm) % 60 + 60) % 60;
  sfx("tick"); renderClock();
}
function confirmClock() {
  var is707 = (clockUI.hour === 7 && clockUI.min === 7);
  $("clockPanel").classList.add("hidden");
  if (clockUI.mode === "watch") {
    if (is707) {
      S.flags.watchFixed = true; give("pocketWatch");
      sfx("tick"); setTimeout(function () { sfx("tick"); }, 500);
      setTimeout(function () { sfx("warm"); }, 900);
      detail("🕰️", t().items.pocketWatch, t().msg.watchFixed);
    } else { sfx("wrong"); toast(t().msg.wrongTime, 5200); }
  } else {
    if (is707) {
      findSecret("melody"); sfx("melody");
      detail("🎵", t().hs.melodyClock, t().msg.melodySecret);
    } else { sfx("wrong"); toast(t().msg.melodyWrong, 5200); }
  }
  clockUI.mode = null; afterChange();
}
/* tea code UI */
function openCode() {
  S.codeProgress = []; renderCode(); openPanel("codePanel");
}
function renderCode() {
  var shapes = { red: "●", blue: "▲", green: "■", gold: "★" };
  var parts = [];
  for (var i = 0; i < 4; i++) parts.push(S.codeProgress[i] ? shapes[S.codeProgress[i]] : "·");
  $("codeDisplay").textContent = parts.join(" ");
  var box = $("codeBtns"); box.innerHTML = "";
  TEA_CUPS.forEach(function (cup) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "codeBtn";
    b.textContent = t().codeColors[cup.id];
    b.addEventListener("click", function () { codeTap(cup.id); });
    box.appendChild(b);
  });
}
function codeTap(id) {
  audio();
  var shapes = { red: 330, blue: 392, green: 440, gold: 523 };
  sfx("note", shapes[id]);
  S.codeProgress.push(id); renderCode();
  if (S.codeProgress.length < 4) return;
  var ok = TEA_CODE.every(function (c, i) { return S.codeProgress[i] === c; });
  S.codeProgress = [];
  if (ok) {
    S.flags.teaBoxOpen = true; addJournal("teaCode");
    $("codePanel").classList.add("hidden");
    sfx("unlock"); toast(t().msg.teaBoxOpen, 6200);
  } else {
    sfx("wrong"); toast(t().msg.teaBoxWrong, 5200); renderCode();
  }
  afterChange();
}

function activate(hs) {
  if (!S.started) return;
  audio(); startPad();
  var f = S.flags, L = t();
  if (S.selected) {
    var ok = useItemOn(S.selected, hs);
    if (ok) { S.selected = null; refreshUI(); }
    return;
  }
  switch (hs) {
    case "wallClock":
      sfx("tick"); zoomTo(270, 210, 1.55);
      if (!f.tick) { f.tick = true; addJournal("tick"); toast(L.msg.tick, 7000); }
      else toast(L.msg.tickAgain);
      break;
    case "soundStar": case "soundCircle": case "soundSquare": case "soundTriangle":
      soundClockTap(hs); break;
    case "noteFloor":
      if (!f.noteFell) toast(L.msg.noteFloorEarly);
      else if (!f.noteRead) {
        f.noteRead = true; addJournal("soundOrder");
        detail("✉️", L.hs.noteFloor, L.msg.noteFloor);
      } else demoSoundOrder();
      break;
    case "niche":
      zoomTo(620, 410, 1.6);
      toast(f.nicheOpen ? L.msg.nicheDone : L.msg.nicheClosed, 5400); break;
    case "pendulum":
      zoomTo(1130, 480, 1.45);
      if (!f.pendulumOn) toast(L.msg.pendulumBroken, 5400);
      else if (findSecret("catClock")) { sfx("cat"); detail("🐱", L.hs.pendulum, L.msg.catClockSecret); }
      else { sfx("chime"); toast(L.msg.gearFit); }
      break;
    case "books":
      zoomTo(346, 260, 1.6);
      if (!stampSecret("stampBooks")) toast(L.msg.books, 5400);
      break;
    case "lamp": toast(L.msg.lamp); break;
    case "oil":
      if (!has("oil") && !f.gearOiled) { give("oil"); sfx("pickup"); toast(L.msg.tookOil, 5000); }
      else toast(L.msg.already);
      break;
    case "magnifier":
      if (!has("magnifier")) { give("magnifier"); sfx("pickup"); toast(L.msg.tookMag, 5600); }
      else toast(L.msg.already);
      break;
    case "pocketWatch":
      zoomTo(712, 480, 1.9);
      if (f.watchFixed) toast(L.msg.watchFixed, 5200);
      else if (!f.engraving) toast(L.msg.needMag, 5200);
      else if (!f.handInstalled) {
        if (has("hand")) { installHand(); }
        else toast(L.msg.watchNoHand, 5600);
      } else openClock("watch");
      break;
    case "photoFrame":
      zoomTo(850, 450, 1.9);
      detail("🖼️", L.hs.photoFrame, S.secretsFound.indexOf("photo") >= 0 ? L.msg.photoMag : L.msg.photoFrame);
      break;
    case "partsDrawer":
      zoomTo(580, 600, 1.6);
      if (!f.drawerOpen) { sfx("drawer"); toast(L.msg.drawerLocked, 5200); }
      else if (!f.gearTaken) {
        f.gearTaken = true; give("gear"); sfx("pickup"); toast(L.msg.tookGear, 5400);
        if (S.settings.difficulty === "challenge" && findSecret("screw")) {
          give("screw"); setTimeout(function () { toast("🔩 " + L.msg.screwFound, 6000); }, 1200);
        }
      } else toast(L.msg.already);
      break;
    case "melodyClock": openClock("melody"); break;
    case "deskPapers": toast(L.msg.deskPapers, 5400); break;
    case "deskDrawer":
      sfx("drawer"); toast(L.msg.deskDrawer, 6000); break;
    case "safe":
      zoomTo(1020, 450, 1.55);
      if (!f.safeOpen) toast(L.msg.safeLocked, 5400);
      else if (!f.handTaken) {
        f.handTaken = true; give("hand"); sfx("pickup"); toast(L.msg.tookHand, 5600);
      } else toast(L.msg.safeEmpty);
      break;
    case "hiddenDrawer":
      if (!f.teacherAwake) toast(L.msg.hiddenEarly, 5400);
      else if (!f.sealTaken) {
        f.sealTaken = true; give("seal"); give("photo");
        addJournal("metaPhoto"); sfx("drawer");
        detail("🖼️", L.items.photo, L.msg.hiddenOpen + " " + L.msg.photoBack + " " + L.msg.tookSeal);
      } else toast(L.msg.already);
      break;
    case "teapot": sfx("steam"); toast(L.msg.teapot, 5400); break;
    case "cups":
      zoomTo(460, 510, 1.55); addJournal("teaCode");
      detail("🍵", L.hs.cups, L.msg.cups); break;
    case "teaShelf": toast(L.msg.teaShelf, 5400); break;
    case "teaBox":
      zoomTo(1030, 450, 1.55);
      if (!f.teaBoxOpen) { toast(L.msg.teaBoxLocked, 5000); openCode(); }
      else if (!f.ironTaken) {
        f.ironTaken = true; give("ironKey"); give("note");
        addJournal("grandfatherNote"); sfx("pickup");
        detail("🔑", L.items.ironKey, L.msg.tookIron);
      } else toast(L.msg.teaBoxEmpty);
      break;
    case "windowView": toast(L.msg.windowView, 5600); break;
    case "plant":
      zoomTo(240, 520, 1.55);
      if (!has("smallKey") && !f.drawerOpen) {
        give("smallKey"); sfx("pickup"); toast(L.msg.plant, 5600);
      } else toast(L.msg.plantEmpty, 5200);
      break;
    case "sill":
      if (!stampSecret("stampWindow")) toast(L.msg.sill, 5200);
      break;
    case "curtains": toast(L.msg.curtains); break;
    case "teacher":
      zoomTo(465, 380, 1.35);
      if (f.teacherAwake) {
        if (!stampSecret("stampTeacher")) toast(L.msg.teacherAwake, 5200);
      } else toast(L.msg.teacherFrozen, 5800);
      break;
    case "teacherHand":
      if (f.teacherAwake) toast(L.msg.teacherAwake);
      else if (has("pocketWatch")) toast(L.msg.teacherHandEarly + " " + L.useOn, 5600);
      else toast(L.msg.teacherHandEarly, 5400);
      break;
    case "archiveDoor":
      zoomTo(1020, 350, 1.3);
      if (S.completed) toast(L.msg.completeText, 6000);
      else if (has("seal")) toast(L.msg.doorSealReady, 5600);
      else toast(L.msg.doorLocked, 5600);
      break;
    case "cat":
      sfx("cat"); catLead(); hint(true); break;
  }
  afterChange();
}
function hint(fromCat) {
  S.hintsUsed++;
  var tiers = t().hints[puzzle()] || t().hints[11];
  var tier = Math.min(S.hintTier, 2);
  toast("💡 " + tiers[tier], 6800);
  if (S.hintTier < 2) S.hintTier++;
  catLead(); save(); refreshUI();
}

/* ================= UI ================= */
function refreshUI() {
  var L = t();
  document.documentElement.lang = S.settings.lang;
  document.documentElement.dir = L.dir;
  if (document.body && document.body.classList)
    document.body.classList[S.settings.textLarge ? "add" : "remove"]("textLarge");
  $("gameTitle").textContent = L.title;
  $("roomName").textContent = L.room + " · " + L.zones[S.zone];
  $("objectiveLabel").textContent = L.objective;
  $("objectiveText").textContent = S.started ? objective() : L.startText;
  $("btnInventory").textContent = L.inv; $("btnJournal").textContent = L.journal;
  $("btnHint").textContent = L.hint; $("btnMap").textContent = L.map;
  $("btnSettings").textContent = L.settings; $("btnRestart").textContent = L.restart;
  $("btnBack").textContent = L.back;
  $("startTitle").textContent = L.startTitle; $("startText").textContent = L.startText;
  $("btnStart").textContent = L.start; $("btnContinue").textContent = L.cont;
  $("btnEpisodes").textContent = L.episodes; $("controlsNote").textContent = L.controls;
  $("settingsControls").textContent = L.controls;
  $("episodesTitle").textContent = L.episodesTitle;
  $("journalTitle").textContent = L.journalTitle;
  $("settingsTitle").textContent = L.settingsTitle;
  $("mapTitle").textContent = L.mapTitle;
  $("lblLang").textContent = L.lang; $("lblSound").textContent = L.sound;
  $("lblAssist").textContent = L.assist; $("lblMotion").textContent = L.motion;
  $("lblDifficulty").textContent = L.difficulty; $("lblTextSize").textContent = L.textSize;
  $("lblSlots").textContent = L.slots;
  $("btnLang").textContent = S.settings.lang === "he" ? "English" : "עברית";
  $("btnDifficulty").textContent = L.diffNames[S.settings.difficulty];
  $("btnTextSize").textContent = L.textNames[S.settings.textLarge ? 1 : 0];
  $("chkSound").checked = S.settings.sound;
  $("chkAssist").checked = S.settings.sparkles;
  $("chkMotion").checked = S.settings.motion;
  $("lblSync").textContent = L.syncLabel;
  $("btnSync").textContent = (window.ArchiveSync && window.ArchiveSync.isSignedIn())
    ? L.signOut : L.signIn;
  $("btnSync").disabled = !(window.ArchiveSync && window.ArchiveSync.isConfigured());
  $("syncStatus").textContent = window.ArchiveSync
    ? window.ArchiveSync.statusLabel(S.settings.lang) : "";
  $("codeTitle").textContent = L.codeTitle; $("codeText").textContent = L.codeText;
  $("btnCodeClear").textContent = L.codeClear;
  $("btnHourMinus").textContent = L.hourMinus; $("btnHourPlus").textContent = L.hourPlus;
  $("btnMinMinus").textContent = L.minMinus; $("btnMinPlus").textContent = L.minPlus;
  $("btnClockConfirm").textContent = L.clockConfirm; $("btnClockCancel").textContent = L.clockCancel;
  $("completeTitle").textContent = L.completeTitle;
  $("btnFreeRoam").textContent = L.freeRoam; $("btnPlayAgain").textContent = L.again;
  $("btnNextEpisode").textContent = L.nextEp;
  document.querySelectorAll(".closePanel").forEach(function (b) { b.textContent = L.close; });
  /* zone tabs */
  var zb = $("zoneBar"); zb.innerHTML = "";
  var prev = document.createElement("button");
  prev.type = "button"; prev.className = "navBtn"; prev.textContent = L.dir === "rtl" ? "▶" : "◀";
  prev.addEventListener("click", function () { stepZone(-1); });
  zb.appendChild(prev);
  ZONE_ORDER.forEach(function (z) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "zoneBtn" + (z === S.zone ? " active" : "");
    var badge = "";
    if (S.settings.difficulty === "assist" && S.started && OBJECTIVE_HOTSPOT[puzzle()][0] === z) badge = " 🐱";
    b.textContent = L.zones[z] + badge;
    b.addEventListener("click", function () { goZone(z); });
    zb.appendChild(b);
  });
  var next = document.createElement("button");
  next.type = "button"; next.className = "navBtn"; next.textContent = L.dir === "rtl" ? "◀" : "▶";
  next.addEventListener("click", function () { stepZone(1); });
  zb.appendChild(next);
  /* map */
  var mz = $("mapZones"); mz.innerHTML = "";
  ZONE_ORDER.forEach(function (z) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "zoneBtn secondary";
    b.textContent = "🗺️ " + L.zones[z] + (z === S.zone ? " ●" : "");
    b.addEventListener("click", function () { $("mapPanel").classList.add("hidden"); goZone(z); });
    mz.appendChild(b);
  });
  /* episodes */
  var el = $("episodeList"); el.innerHTML = "";
  var unlockedList = ["ep1"], best = {};
  try { unlockedList = window.ArchiveSave.unlocked(); best = window.ArchiveSave.bestTimes(); } catch (e) {}
  EPISODES.forEach(function (ep) {
    var row = document.createElement("div"); row.className = "episodeRow";
    var info = document.createElement("div");
    var title = document.createElement("b"); title.textContent = ep.title[S.settings.lang];
    var blurb = document.createElement("small");
    var isUnlocked = unlockedList.indexOf(ep.id) >= 0;
    blurb.textContent = ep.blurb[S.settings.lang] +
      (best[ep.id] ? " · " + L.bestTime + fmtTime(best[ep.id]) : "") +
      (!isUnlocked ? " · 🔒 " + L.locked : (!ep.implemented ? " · " + L.comingSoon : ""));
    info.appendChild(title); info.appendChild(blurb); row.appendChild(info);
    var btn = document.createElement("button");
    btn.type = "button"; btn.textContent = ep.implemented ? L.playEp : "🔒";
    btn.disabled = !ep.implemented;
    btn.addEventListener("click", function () {
      $("episodesPanel").classList.add("hidden"); begin(false);
    });
    row.appendChild(btn); el.appendChild(row);
  });
  /* save slots */
  var sb = $("slotBtns"); sb.innerHTML = "";
  [1, 2, 3].forEach(function (n) {
    var info = null;
    try { info = window.ArchiveSave.slotInfo(n); } catch (e) {}
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = L.slot + n + (info ? " (" + fmtTime(info.playSeconds) + ")" : " (" + L.slotEmpty + ")");
    b.addEventListener("click", function () { loadSlot(n); });
    sb.appendChild(b);
  });
  /* inventory */
  var bar = $("inventoryBar"); bar.innerHTML = "";
  if (!S.inventory.length) {
    var e = document.createElement("span");
    e.textContent = L.emptyInv; e.className = "emptyInv"; bar.appendChild(e);
  }
  S.inventory.forEach(function (item) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "invItem" + (S.selected === item ? " selected" : "") +
      (item === "magnifier" ? " carry" : "");
    b.innerHTML = '<span class="ico">' + ICONS[item] + '</span><span class="nm">' + L.items[item] + "</span>";
    b.title = L.items[item];
    b.addEventListener("click", function () { selectItem(item); });
    bar.appendChild(b);
  });
  $("selectedInfo").textContent = S.selected ?
    (L.selected + L.items[S.selected] + " · " + L.useOn) : "";
  /* journal */
  var je = $("journalEntries"); je.innerHTML = "";
  S.journal.forEach(function (id) {
    var j = L.journalData[id]; if (!j) return;
    var d = document.createElement("div");
    d.className = "journalEntry" + (id === "metaPhoto" ? " meta" : "");
    d.innerHTML = "<b>" + j[0] + "</b><br>" + j[1];
    je.appendChild(d);
  });
  if (dialogue) renderDialogue();
  if (!$("clockPanel").classList.contains("hidden")) renderClock();
  if (!$("codePanel").classList.contains("hidden")) renderCode();
}
function loadSlot(n) {
  save(); /* never lose current progress when switching */
  var r = window.ArchiveSave.load(n);
  slot = n;
  if (r.state) {
    var settings = S.settings;
    S = Object.assign(freshState(), r.state);
    S.settings = Object.assign(freshState().settings, r.state.settings || settings);
    S.flags = r.state.flags || {}; S.inventory = r.state.inventory || [];
    S.journal = r.state.journal || ["start"]; S.secretsFound = r.state.secretsFound || [];
    lastPuzzle = puzzle();
    $("settingsPanel").classList.add("hidden");
    $("startScreen").classList.add("hidden");
    S.started = true; catLead(); refreshUI(); toast(t().slotLoaded);
  } else {
    toast(t().slot + n + ": " + t().slotEmpty);
  }
}
function goZone(z) {
  if (ZONE_ORDER.indexOf(z) < 0) return;
  S.zone = z; focusIdx = -1; hideLabel(); zoomOut(); catLead();
  save(); refreshUI();
}
function stepZone(d) {
  var i = ZONE_ORDER.indexOf(S.zone);
  goZone(ZONE_ORDER[((i + d) % ZONE_ORDER.length + ZONE_ORDER.length) % ZONE_ORDER.length]);
}
var PANELS = ["journalPanel", "settingsPanel", "detailPanel", "completeScreen",
  "startScreen", "episodesPanel", "dialoguePanel", "mapPanel", "clockPanel", "codePanel"];
function openPanel(id) {
  $(id).classList.remove("hidden"); refreshUI();
  var b = $(id).querySelector ? $(id).querySelector("button") : null;
  if (b && b.focus) b.focus();
}
function closePanels() {
  ["journalPanel", "settingsPanel", "detailPanel", "episodesPanel", "mapPanel",
   "clockPanel", "codePanel"].forEach(function (id) { $(id).classList.add("hidden"); });
}
function anyPanelOpen() {
  return PANELS.some(function (id) { return !$(id).classList.contains("hidden"); });
}
function restart() {
  var settings = S.settings;
  S = freshState(); S.settings = settings; S.started = true; S.introSeen = true;
  lastPuzzle = 1; focusIdx = -1;
  view.target = { scale: 1, cx: 640, cy: 360 };
  closePanels();
  $("completeScreen").classList.add("hidden");
  $("startScreen").classList.add("hidden");
  $("dialoguePanel").classList.add("hidden"); dialogue = null;
  catLead(); save(); refreshUI(); toast(objective(), 5200);
}
function begin(cont) {
  audio(); startPad();
  if (!cont) {
    var settings = S.settings;
    S = freshState(); S.settings = settings;
    lastPuzzle = 1;
  }
  S.started = true;
  $("startScreen").classList.add("hidden");
  if (!S.introSeen) {
    showDialogue(t().intro, function () {
      S.introSeen = true; catLead(); save(); refreshUI(); toast(objective(), 5600);
    }, t().dialogueLast);
  } else { catLead(); toast(objective(), 5200); }
  save(); refreshUI();
}

/* ================= view / hotspots / cat ================= */
var view = { scale: 1, cx: 640, cy: 360, target: { scale: 1, cx: 640, cy: 360 } };
var pointer = { x: 640, y: 360, inside: false };
function zoomTo(cx, cy, scale) {
  if (S.settings.motion) { view.scale = scale; view.cx = cx; view.cy = cy; }
  view.target = { scale: scale, cx: cx, cy: cy };
  $("btnBack").classList.remove("hidden");
}
function zoomOut() {
  view.target = { scale: 1, cx: 640, cy: 360 };
  if (S.settings.motion) { view.scale = 1; view.cx = 640; view.cy = 360; }
  $("btnBack").classList.add("hidden");
}
function toScene(px, py) {
  return { x: view.cx + (px - 640) / view.scale, y: view.cy + (py - 360) / view.scale };
}
function zoneHotspots() {
  var list = (HOTSPOTS[S.zone] || []).slice();
  list.push({ id: "cat", x: catPos.x - 60, y: catPos.y - 120, w: 130, h: 130, dynamic: true });
  return list.filter(function (h) {
    if (h.id === "magnifier" && has("magnifier")) return false;
    if (h.id === "oil" && (has("oil") || S.flags.gearOiled)) return false;
    return true;
  });
}
function hotspotAt(x, y) {
  var list = zoneHotspots();
  for (var i = list.length - 1; i >= 0; i--) {
    var h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
  }
  return null;
}
var focusIdx = -1;
function moveFocus(d) {
  var list = zoneHotspots();
  focusIdx = ((focusIdx + d) % list.length + list.length) % list.length;
  showLabel(list[focusIdx].id, list[focusIdx]);
}
function showLabel(id, h) {
  var el = $("hoverLabel");
  el.textContent = t().hs[id];
  var hx = h.x + h.w / 2, hy = h.y;
  var wrap = $("stageWrap").getBoundingClientRect();
  var sx = (640 + (hx - view.cx) * view.scale) / 1280 * wrap.width;
  var sy = (360 + (hy - view.cy) * view.scale) / 720 * wrap.height;
  el.style.left = sx + "px"; el.style.top = sy + "px";
  el.classList.remove("hidden");
}
function hideLabel() { $("hoverLabel").classList.add("hidden"); }
var catPos = { x: 820, y: 640 }, catTarget = { x: 820, y: 640 };
function catLead() {
  var obj = OBJECTIVE_HOTSPOT[puzzle()];
  if (S.settings.difficulty === "challenge") {
    catTarget = { x: 180 + Math.random() * 900, y: 640 };
    return;
  }
  if (obj[0] === S.zone) {
    var h = (HOTSPOTS[S.zone] || []).filter(function (x) { return x.id === obj[1]; })[0];
    if (h) { catTarget = { x: Math.max(90, Math.min(1190, h.x + h.w / 2)), y: 648 }; return; }
  }
  catTarget = S.settings.difficulty === "assist" ? { x: 1160, y: 648 } : { x: 820, y: 648 };
}

/* ================= scene painting ================= */
var cv = $("scene"), ctx = cv.getContext("2d");
if (!cv.width || cv.width < 320) cv.width = 1280;
if (!cv.height || cv.height < 180) cv.height = 720;
var drawErrors = 0;
function drawFallbackScene() {
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, "#4a3220"); g.addColorStop(1, "#241708");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 42px Georgia"; ctx.textAlign = "center";
    ctx.fillText("הארכיון השביעי", 640, 330);
    ctx.font = "24px Arial"; ctx.fillText("רגע, החדר מתעורר…", 640, 385);
  } catch (e) {}
}
function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function grad(x0, y0, x1, y1, stops) {
  var g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
  return g;
}
function wood(x, y, w, h, base) {
  ctx.fillStyle = grad(x, y, x, y + h, [[0, base], [1, "#2a180b"]]);
  rr(x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(255,210,140,.13)"; ctx.lineWidth = 1.4;
  for (var i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + 6, y + h * i / 5);
    ctx.bezierCurveTo(x + w * 0.3, y + h * i / 5 + 4, x + w * 0.7, y + h * i / 5 - 4, x + w - 6, y + h * i / 5 + 2);
    ctx.stroke();
  }
}
function warm() { return S.flags.teacherAwake ? 1 : (S.flags.pendulumOn ? 0.45 : 0); }
function roomBase(now, wallTop, wallBot) {
  ctx.fillStyle = grad(0, 0, 0, 720, [[0, wallTop], [0.55, wallBot], [1, "#241708"]]);
  ctx.fillRect(-300, -300, 1880, 1020);
  ctx.fillStyle = "rgba(255,214,150,.05)";
  for (var wx = 0; wx < 1280; wx += 86) ctx.fillRect(wx, 0, 2, 520);
  wood(-60, 500, 1400, 26, "#4a2c14");
  ctx.fillStyle = grad(0, 526, 0, 760, [[0, "#3d2612"], [1, "#1c1006"]]);
  ctx.fillRect(-300, 526, 1880, 260);
  ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 2;
  for (var fx = -100; fx < 1400; fx += 118) {
    ctx.beginPath(); ctx.moveTo(fx, 526); ctx.lineTo(fx - 60, 760); ctx.stroke();
  }
  ctx.save(); ctx.translate(620, 668); ctx.scale(1, 0.32);
  var rug = ctx.createRadialGradient(0, 0, 40, 0, 0, 380);
  rug.addColorStop(0, warm() ? "#8a3535" : "#6e2a2a");
  rug.addColorStop(0.72, "#5d2222"); rug.addColorStop(0.9, "#c9962e"); rug.addColorStop(1, "#4a1a1a");
  ctx.fillStyle = rug; ctx.beginPath(); ctx.arc(0, 0, 380, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(233,196,106,.65)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 300, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 190, 0, 7); ctx.stroke();
  ctx.restore();
}
function lightShaft(x0, y0, x1, y1) {
  var shaft = ctx.createLinearGradient(x0, y0, x1, y1);
  shaft.addColorStop(0, "rgba(255,226,160,.32)"); shaft.addColorStop(1, "rgba(255,226,160,0)");
  ctx.fillStyle = shaft; ctx.beginPath();
  ctx.moveTo(x0, y0); ctx.lineTo(x0 + 200, y0 + 40); ctx.lineTo(x1 + 220, y1); ctx.lineTo(x1 - 200, y1);
  ctx.closePath(); ctx.fill();
}
function drawClockFace(cx, cy, r, hour, min, pend, now, swing) {
  ctx.save();
  ctx.fillStyle = grad(cx - r, cy - r, cx + r, cy + r, [[0, "#6b4423"], [0.6, "#4a2c14"], [1, "#2e1a0a"]]);
  ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, 7); ctx.fill();
  ctx.fillStyle = grad(cx - r, cy - r, cx + r, cy + r, [[0, "#fdf3d8"], [0.75, "#f0dcb2"], [1, "#d9bd85"]]);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 2; ctx.stroke();
  for (var i = 0; i < 12; i++) {
    var a = i * Math.PI / 6;
    ctx.strokeStyle = "#5a3d16"; ctx.lineWidth = i % 3 === 0 ? 3.4 : 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (r - 9), cy - Math.cos(a) * (r - 9));
    ctx.lineTo(cx + Math.sin(a) * (r - 3), cy - Math.cos(a) * (r - 3));
    ctx.stroke();
  }
  ctx.fillStyle = "#5a3d16";
  ctx.font = "bold " + Math.max(11, r * 0.24) + "px Georgia";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("XII", cx, cy - r * 0.68); ctx.fillText("VI", cx, cy + r * 0.68);
  var ha = ((hour % 12) + min / 60) * Math.PI / 6, ma = min * Math.PI / 30;
  ctx.strokeStyle = "#33200e"; ctx.lineCap = "round";
  ctx.lineWidth = Math.max(3, r * 0.07);
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ha) * r * 0.5, cy - Math.cos(ha) * r * 0.5); ctx.stroke();
  ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ma) * r * 0.78, cy - Math.cos(ma) * r * 0.78); ctx.stroke();
  ctx.fillStyle = "#b98a2e"; ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, r * 0.07), 0, 7); ctx.fill();
  if (pend) {
    var sw = swing ? (S.settings.motion ? 0.18 : Math.sin(now / 620) * 0.32) : 0.12;
    ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 4;
    var px = cx + Math.sin(sw) * r * 1.15, py = cy + r * 0.2 + Math.cos(sw) * r * 1.15;
    ctx.beginPath(); ctx.moveTo(cx, cy + r * 0.2); ctx.lineTo(px, py); ctx.stroke();
    var pg = ctx.createRadialGradient(px - 6, py - 6, 2, px, py, 22);
    pg.addColorStop(0, "#ffe9b0"); pg.addColorStop(1, "#8a6420");
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 20, 0, 7); ctx.fill();
    ctx.strokeStyle = "#5a3d16"; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}
function drawGear(cx, cy, r, rot, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = color || "#c9962e";
  for (var i = 0; i < 9; i++) {
    ctx.save(); ctx.rotate(i * Math.PI * 2 / 9);
    if (i !== 3) ctx.fillRect(-r * 0.14, -r * 1.12, r * 0.28, r * 0.34); /* missing tooth */
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, 7); ctx.fill();
  ctx.fillStyle = "#241708"; ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,233,176,.75)";
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.34, r * 0.16, 0, 7); ctx.fill();
  ctx.restore();
}
function drawCat(x, y, now, sleeping) {
  var breathe = S.settings.motion ? 0 : Math.sin(now / 900) * 1.6;
  var tail = S.settings.motion ? 0.2 : Math.sin(now / 480) * 0.35;
  var blink = sleeping || (now % 3400) > 3220;
  ctx.save(); ctx.translate(x, y + breathe * 0.3);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(0, 4, 52, 10, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#3d3a4a"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(38, -16);
  ctx.quadraticCurveTo(78, -30 + tail * 30, 72, -78 + tail * 36); ctx.stroke();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(72, -78 + tail * 36); ctx.lineTo(70, -92 + tail * 36); ctx.stroke();
  var bg = ctx.createRadialGradient(-14, -52, 8, 0, -34, 66);
  bg.addColorStop(0, "#6a657e"); bg.addColorStop(0.6, "#454158"); bg.addColorStop(1, "#2c2938");
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.ellipse(0, -34 + breathe, 48, 36, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#57536c";
  ctx.beginPath(); ctx.ellipse(-6, -24, 30, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#353244";
  [-30, 22].forEach(function (lx) { rr(lx, -16, 20, 16, 7); ctx.fill(); });
  ctx.fillStyle = "#e8dcc4";
  [-30, 22].forEach(function (lx) { rr(lx, -7, 20, 7, 3); ctx.fill(); });
  ctx.save(); ctx.translate(-38, -72 + breathe);
  ctx.fillStyle = "#454158";
  ctx.beginPath(); ctx.moveTo(-24, -14); ctx.lineTo(-30, -44); ctx.lineTo(-4, -28); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -26); ctx.lineTo(28, -46); ctx.lineTo(32, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d99a9a";
  ctx.beginPath(); ctx.moveTo(-22, -20); ctx.lineTo(-25, -36); ctx.lineTo(-10, -26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, -24); ctx.lineTo(26, -38); ctx.lineTo(28, -18); ctx.closePath(); ctx.fill();
  var hg = ctx.createRadialGradient(-8, -12, 6, 0, 0, 42);
  hg.addColorStop(0, "#76718e"); hg.addColorStop(1, "#3a364c");
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill();
  ctx.fillStyle = "#57536c";
  ctx.beginPath(); ctx.ellipse(0, 12, 20, 14, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -18, 8, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -24);
  ctx.moveTo(0, -18); ctx.lineTo(5, -15); ctx.stroke();
  if (blink) {
    ctx.strokeStyle = "#1c1a26"; ctx.lineWidth = 3;
    [-14, 14].forEach(function (ex) {
      ctx.beginPath(); ctx.moveTo(ex - 7, -2); ctx.lineTo(ex + 7, -2); ctx.stroke();
    });
  } else {
    [-14, 14].forEach(function (ex, idx) {
      var eg = ctx.createRadialGradient(ex - 2, -5, 1, ex, -2, 9);
      if (idx === 0) { eg.addColorStop(0, "#ffe9b0"); eg.addColorStop(1, "#c9962e"); }
      else { eg.addColorStop(0, "#bfe3ff"); eg.addColorStop(1, "#3a6ea8"); }
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.ellipse(ex, -2, 8, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#14121c";
      ctx.beginPath(); ctx.ellipse(ex, -2, 3, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex - 2.5, -6, 2, 0, 7); ctx.fill();
    });
  }
  ctx.fillStyle = "#d97a8a";
  ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(4, 8); ctx.lineTo(0, 13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2c2938"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-5, 13, 5, 0.2, 2.4); ctx.stroke();
  ctx.beginPath(); ctx.arc(5, 13, 5, 0.7, 2.9); ctx.stroke();
  ctx.strokeStyle = "rgba(240,230,210,.75)"; ctx.lineWidth = 1.4;
  [-1, 1].forEach(function (s) {
    for (var i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(s * 14, 8 + i * 4); ctx.lineTo(s * 40, 4 + i * 6); ctx.stroke();
    }
  });
  ctx.restore();
  ctx.strokeStyle = "#7a2e2e"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(-34, -52, 24, 0.5, 2.4); ctx.stroke();
  var bell = ctx.createRadialGradient(-44, -30, 1, -42, -28, 9);
  bell.addColorStop(0, "#fff3c4"); bell.addColorStop(1, "#b98a2e");
  ctx.fillStyle = bell; ctx.beginPath(); ctx.arc(-42, -28, 8, 0, 7); ctx.fill();
  if (sleeping) {
    ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 26px Georgia"; ctx.textAlign = "center";
    ctx.fillText("z", -84, -118 + (S.settings.motion ? 0 : Math.sin(now / 600) * 5));
    ctx.font = "bold 19px Georgia"; ctx.fillText("z", -64, -98);
  }
  ctx.restore();
}
function drawBooks(x, y, w, h) {
  wood(x, y, w, h, "#4a2c14");
  ctx.fillStyle = "#2a180b"; ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
  var cols = ["#7a2e2e", "#2c4a52", "#8a6420", "#4a5d23", "#5d3a6e", "#8a4a2e", "#33526e"];
  for (var shelf = 0; shelf < 2; shelf++) {
    var by = y + 28 + shelf * (h / 2 - 8), bx = x + 24;
    while (bx < x + w - 40) {
      var bw = 16 + ((bx * 7 + shelf * 13) % 14), bh = 54 + ((bx * 3) % 16);
      ctx.fillStyle = cols[(bx + shelf) % 7];
      rr(bx, by + 66 - bh, bw, bh, 3); ctx.fill();
      ctx.fillStyle = "rgba(233,196,106,.8)"; ctx.fillRect(bx + 3, by + 74 - bh, bw - 6, 3);
      bx += bw + 4;
    }
    wood(x + 14, by + 66, w - 28, 10, "#54371c");
  }
}
function drawStamp(x, y, found) {
  if (found) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12);
  ctx.fillStyle = "#f0dcb2"; rr(-17, -21, 34, 42, 3); ctx.fill();
  ctx.strokeStyle = "#8a6420"; ctx.setLineDash([3, 3]); ctx.lineWidth = 2;
  rr(-13, -17, 26, 34, 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = "#7a2e2e"; ctx.beginPath(); ctx.arc(0, -2, 9, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -9); ctx.moveTo(0, -2); ctx.lineTo(6, 1); ctx.stroke();
  ctx.restore();
}
var motes = [];
for (var mi = 0; mi < 70; mi++)
  motes.push({ x: Math.random() * 1280, y: Math.random() * 720, r: 0.8 + Math.random() * 2.2, s: 0.12 + Math.random() * 0.4, ph: Math.random() * 7 });

function sceneWorkbench(now) {
  roomBase(now, "#4a3421", "#3a2817");
  lightShaft(90, 80, 700, 700);
  drawBooks(238, 168, 224, 196);
  drawStamp(300, 200, S.secretsFound.indexOf("stampBooks") >= 0);
  /* bench */
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath(); ctx.ellipse(620, 676, 330, 26, 0, 0, 7); ctx.fill();
  wood(330, 512, 580, 34, "#6b4423");
  wood(352, 546, 34, 122, "#4a2c14"); wood(854, 546, 34, 122, "#4a2c14");
  wood(430, 552, 300, 92, "#5d3a1c");
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 2; rr(446, 566, 268, 64, 8); ctx.stroke();
  ctx.fillStyle = "#c9962e"; ctx.beginPath(); ctx.arc(580, 598, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#241708"; ctx.beginPath(); ctx.arc(580, 598, 5, 0, 7); ctx.fill();
  if (S.flags.drawerOpen) {
    ctx.fillStyle = "#180e05"; rr(446, 566, 268, 64, 8); ctx.fill();
    if (!S.flags.gearTaken) drawGear(580, 598, 24, S.settings.motion ? 0.3 : now / 1400, "#e0aa3e");
  }
  ctx.save(); ctx.translate(470, 492); ctx.rotate(-0.06);
  ctx.fillStyle = "#f0dcb2"; rr(-70, -24, 140, 44, 4); ctx.fill();
  ctx.strokeStyle = "rgba(90,61,22,.6)";
  for (var pi = 0; pi < 4; pi++) {
    ctx.beginPath(); ctx.moveTo(-56, -12 + pi * 10); ctx.lineTo(52, -12 + pi * 10); ctx.stroke();
  }
  ctx.restore();
  drawGear(392, 496, 17, 0.7, "#a97f35"); drawGear(430, 504, 12, 1.9, "#8a6420");
  ctx.strokeStyle = "#c9ccd4"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(806, 506); ctx.lineTo(856, 486); ctx.stroke();
  ctx.fillStyle = "#7a2e2e"; rr(848, 476, 34, 15, 6); ctx.fill();
  /* oil can */
  if (!has("oil") && !S.flags.gearOiled) {
    ctx.save(); ctx.translate(348, 486);
    ctx.fillStyle = grad(-24, -30, 24, 30, [[0, "#8a6420"], [1, "#543d12"]]);
    rr(-24, -18, 48, 44, 8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -18); ctx.lineTo(34, -44); ctx.lineTo(40, -38); ctx.lineTo(20, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 17px Georgia"; ctx.textAlign = "center";
    ctx.fillText("◍", 0, 12); ctx.restore();
  }
  /* lamp */
  var lampGlow = ctx.createRadialGradient(440, 392, 8, 440, 392, 240);
  lampGlow.addColorStop(0, "rgba(255,214,140,.55)"); lampGlow.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = lampGlow; ctx.beginPath(); ctx.arc(440, 392, 240, 0, 7); ctx.fill();
  ctx.strokeStyle = "#33200e"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(414, 512); ctx.quadraticCurveTo(404, 430, 436, 398); ctx.stroke();
  ctx.fillStyle = grad(396, 352, 486, 410, [[0, "#2c4a52"], [1, "#16262c"]]);
  ctx.beginPath(); ctx.moveTo(398, 402); ctx.lineTo(428, 350); ctx.lineTo(466, 350); ctx.lineTo(488, 402); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe9b0";
  ctx.beginPath(); ctx.ellipse(443, 402, 42, 9, 0, 0, 7); ctx.fill();
  /* magnifier */
  if (!has("magnifier")) {
    ctx.save(); ctx.translate(568, 492); ctx.rotate(-0.5);
    ctx.strokeStyle = "#5d3a1c"; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(52, 52); ctx.stroke();
    var mg = ctx.createRadialGradient(-10, -12, 4, 0, 0, 38);
    mg.addColorStop(0, "rgba(220,245,255,.85)"); mg.addColorStop(1, "rgba(140,190,220,.35)");
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fill();
    ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-6, -6, 24, 3.6, 4.7); ctx.stroke();
    ctx.restore();
  }
  /* pocket watch */
  if (!has("pocketWatch")) {
    ctx.save(); ctx.translate(712, 486);
    ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -42, 13, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(46, -66, 84, -44); ctx.stroke();
    var ticking = S.flags.watchFixed;
    var sec = ticking && !S.settings.motion ? Math.floor(now / 1000) % 60 : 7;
    drawClockFace(0, 0, 40, 7, ticking ? 7 + sec / 60 : 7, false, now);
    if (S.flags.engraving) {
      ctx.fillStyle = "#7a2e2e"; ctx.font = "bold 13px Georgia"; ctx.textAlign = "center";
      ctx.fillText("7:07", 0, 30);
    }
    if (!S.flags.handInstalled && S.flags.engraving) {
      ctx.fillStyle = "#7a2e2e"; ctx.font = "bold 20px Georgia"; ctx.textAlign = "center";
      ctx.fillText("?", 16, -14);
    }
    ctx.restore();
  }
  /* photo frame */
  ctx.save(); ctx.translate(850, 452); ctx.rotate(0.03);
  wood(-58, -54, 116, 108, "#6b4423");
  ctx.fillStyle = grad(-46, -42, 46, 42, [[0, "#d9c9a8"], [1, "#a98d5f"]]);
  ctx.fillRect(-46, -42, 92, 84);
  ctx.fillStyle = "#5d4a33";
  ctx.beginPath(); ctx.arc(-16, -8, 15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-16, 30, 22, 18, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3d3a4a";
  ctx.beginPath(); ctx.arc(20, -4, 13, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20, 32, 19, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#241708"; ctx.fillRect(-30, -26, 28, 7); ctx.fillRect(8, -20, 24, 6);
  ctx.restore();
  /* wall clocks hint on the right */
  drawClockFace(1058, 170, 62, 0, 7, false, now);
  drawClockFace(1186, 300, 44, 0, 7, false, now);
  ctx.fillStyle = "#e9c46a"; ctx.font = "bold 17px Georgia"; ctx.textAlign = "center";
  ctx.fillText("00:07", 1058, 92);
}
function sceneClocks(now) {
  roomBase(now, "#41301f", "#322211");
  wood(96, 48, 348, 322, "#4a2c14");
  ctx.fillStyle = "#2e1c0e"; rr(110, 62, 320, 294, 10); ctx.fill();
  drawClockFace(200, 160, 62, 0, 7, false, now);
  drawClockFace(330, 140, 46, 0, 7, false, now);
  drawClockFace(262, 278, 42, 0, 7, false, now);
  drawClockFace(378, 262, 32, 0, 7, false, now);
  ctx.fillStyle = "#e9c46a"; ctx.font = "bold 19px Georgia"; ctx.textAlign = "center";
  ctx.fillText("00:07", 270, 92);
  if (S.flags.pendulumOn) {
    ctx.fillStyle = "rgba(255,233,176,.9)"; ctx.font = "17px Georgia";
    ctx.fillText("♪", 200, 92 + (S.settings.motion ? 0 : Math.sin(now / 500) * 4));
  }
  /* four sound clocks */
  var centers = { soundStar: 545, soundCircle: 715, soundSquare: 885, soundTriangle: 1055 };
  SOUND_CLOCKS.forEach(function (c) {
    var cx = centers[c.id], cy = 176;
    var flashing = flashClock === c.id && now < flashUntil;
    if (flashing) {
      var fg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 110);
      fg.addColorStop(0, "rgba(255,233,176,.75)"); fg.addColorStop(1, "rgba(255,233,176,0)");
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(cx, cy, 110, 0, 7); ctx.fill();
    }
    drawClockFace(cx, cy, 58, 0, 7, false, now);
    ctx.fillStyle = flashing ? "#7a2e2e" : "#5a3d16";
    ctx.font = "bold 34px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(c.shape, cx, cy + 34);
    /* pitch bars: taller = higher, so the puzzle is not hearing-only */
    var rank = SOUND_ORDER.indexOf(c.id) + 1;
    for (var b = 0; b < 4; b++) {
      ctx.fillStyle = b < rank ? "#c9962e" : "rgba(201,155,69,.25)";
      ctx.fillRect(cx - 36 + b * 19, 282 - (b + 1) * 9, 13, (b + 1) * 9);
    }
  });
  /* niche */
  wood(470, 320, 300, 180, "#54371c");
  ctx.fillStyle = S.flags.nicheOpen ? "#180e05" : "#2e1c0e";
  rr(488, 338, 264, 144, 12); ctx.fill();
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 3; rr(488, 338, 264, 144, 12); ctx.stroke();
  ctx.fillStyle = "#e9c46a"; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center";
  if (S.flags.nicheOpen) {
    ctx.fillText("➜ 🍵", 620, 418);
  } else {
    ctx.fillText("● ▲ ■ ★", 620, 418);
  }
  /* fallen note */
  if (S.flags.noteFell) {
    ctx.save(); ctx.translate(670, 612); ctx.rotate(-0.08);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(0, 26, 86, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#f6e8c8"; rr(-82, -34, 164, 62, 5); ctx.fill();
    ctx.strokeStyle = "rgba(90,61,22,.75)"; ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-64, -16 + i * 16); ctx.lineTo(64, -16 + i * 16); ctx.stroke();
    }
    ctx.fillStyle = "#7a2e2e"; ctx.font = "bold 19px Georgia"; ctx.textAlign = "center";
    ctx.fillText("● ▲ ■ ★", 0, 20);
    ctx.restore();
  }
  /* grand pendulum clock */
  wood(1020, 290, 220, 390, "#54371c");
  ctx.fillStyle = "#241708"; rr(1042, 310, 176, 350, 12); ctx.fill();
  drawClockFace(1130, 392, 60, S.flags.pendulumOn ? 7 : 0, 7, true, now, S.flags.pendulumOn);
  ctx.strokeStyle = "rgba(233,196,106,.5)"; ctx.lineWidth = 3;
  rr(1074, 478, 112, 164, 10); ctx.stroke();
  if (!S.flags.pendulumOn) {
    drawGear(1130, 556, 27, 0.4, "rgba(120,90,50,.55)");
    ctx.fillStyle = "#c9b48a"; ctx.font = "15px Arial"; ctx.textAlign = "center";
    ctx.fillText("?", 1130, 561);
  } else {
    drawGear(1130, 556, 27, S.settings.motion ? 0.4 : now / 900, "#c9962e");
    if (S.secretsFound.indexOf("catClock") >= 0)
      drawCat(1130, 648, now, true);
  }
  lightShaft(120, 70, 560, 700);
}
function sceneDesk(now) {
  roomBase(now, "#453222", "#352414");
  /* melody clock */
  wood(130, 120, 220, 240, "#54371c");
  ctx.fillStyle = "#2e1c0e"; rr(146, 136, 188, 208, 10); ctx.fill();
  drawClockFace(240, 224, 64, 7, 7, false, now);
  ctx.fillStyle = "#e9c46a"; ctx.font = "bold 26px Georgia"; ctx.textAlign = "center";
  ctx.fillText("♪ ♫ ♪", 240, 322);
  /* portrait */
  wood(430, 90, 300, 200, "#4a2c14");
  ctx.fillStyle = grad(446, 106, 714, 274, [[0, "#d9c9a8"], [1, "#a98d5f"]]);
  ctx.fillRect(446, 106, 268, 168);
  ctx.fillStyle = "#5d4a33";
  ctx.beginPath(); ctx.arc(580, 168, 42, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(580, 268, 74, 52, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#241708"; ctx.fillRect(536, 118, 88, 18);
  ctx.strokeStyle = "#3d2612"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(564, 166, 5, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(596, 166, 5, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(580, 190, 20, 0.25, Math.PI - 0.25); ctx.stroke();
  drawClockFace(1004, 168, 54, 0, 7, false, now);
  /* desk */
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath(); ctx.ellipse(640, 684, 360, 26, 0, 0, 7); ctx.fill();
  wood(380, 500, 560, 36, "#6b4423");
  wood(404, 536, 36, 132, "#4a2c14"); wood(880, 536, 36, 132, "#4a2c14");
  /* papers + ink + winged clock drawing */
  ctx.save(); ctx.translate(580, 462); ctx.rotate(-0.04);
  ctx.fillStyle = "#f0dcb2"; rr(-130, -42, 260, 76, 5); ctx.fill();
  ctx.strokeStyle = "rgba(90,61,22,.6)"; ctx.lineWidth = 2;
  for (var i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-108, -24 + i * 16); ctx.lineTo(60, -24 + i * 16); ctx.stroke();
  }
  ctx.strokeStyle = "#33526e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(96, -2, 24, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(74, -12); ctx.quadraticCurveTo(40, -38, 18, -30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(118, -12); ctx.quadraticCurveTo(150, -38, 172, -30); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#16262c"; rr(756, 452, 34, 42, 6); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(772, 452); ctx.lineTo(806, 414); ctx.stroke();
  /* desk drawer */
  wood(430, 544, 330, 104, "#5d3a1c");
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 2; rr(448, 558, 294, 76, 8); ctx.stroke();
  ctx.fillStyle = "#c9962e"; ctx.beginPath(); ctx.arc(595, 596, 12, 0, 7); ctx.fill();
  /* hidden drawer */
  if (S.flags.teacherAwake) {
    wood(430, 640, 330, 62, "#7a4a20");
    ctx.fillStyle = "#180e05"; rr(448, 650, 294, 42, 8); ctx.fill();
    if (!S.flags.sealTaken) {
      ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center";
      ctx.fillText("✦ 🖼️", 595, 684);
      var hg = ctx.createRadialGradient(595, 668, 6, 595, 668, 150);
      hg.addColorStop(0, "rgba(255,214,140,.5)"); hg.addColorStop(1, "rgba(255,214,140,0)");
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(595, 668, 150, 0, 7); ctx.fill();
    }
  } else {
    ctx.fillStyle = "rgba(0,0,0,.28)"; rr(430, 640, 330, 62, 8); ctx.fill();
  }
  /* safe */
  ctx.save(); ctx.translate(1020, 450);
  ctx.fillStyle = grad(-130, -150, 130, 150, [[0, "#4a4f58"], [0.6, "#2e3238"], [1, "#191c20"]]);
  rr(-130, -150, 260, 300, 18); ctx.fill();
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 4; rr(-112, -132, 224, 264, 14); ctx.stroke();
  if (S.flags.safeOpen) {
    ctx.fillStyle = "#101216"; rr(-96, -116, 192, 232, 10); ctx.fill();
    ctx.fillStyle = "#7a2e2e"; rr(-80, 30, 160, 70, 10); ctx.fill();
    if (!S.flags.handTaken) {
      ctx.strokeStyle = "#ffe9b0"; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-40, 66); ctx.lineTo(46, 30); ctx.stroke();
      ctx.fillStyle = "#c9962e"; ctx.beginPath(); ctx.arc(-46, 68, 13, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#3a3f47"; rr(96, -132, 30, 264, 8); ctx.fill();
  } else {
    ctx.strokeStyle = "#c9ccd4"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, -20, 52, 0, 7); ctx.stroke();
    for (var s = 0; s < 4; s++) {
      var a = s * Math.PI / 2 + (S.settings.motion ? 0 : now / 4000);
      ctx.beginPath(); ctx.moveTo(0, -20);
      ctx.lineTo(Math.cos(a) * 72, -20 + Math.sin(a) * 72); ctx.stroke();
      ctx.fillStyle = "#c9962e";
      ctx.beginPath(); ctx.arc(Math.cos(a) * 78, -20 + Math.sin(a) * 78, 11, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#241708"; ctx.beginPath(); ctx.arc(0, 86, 16, 0, 7); ctx.fill();
    ctx.fillRect(-5, 86, 10, 30);
  }
  ctx.restore();
  lightShaft(160, 90, 620, 700);
}
function sceneTea(now) {
  roomBase(now, "#4c3620", "#3a2817");
  /* shelf with tins */
  wood(150, 110, 500, 190, "#4a2c14");
  ctx.fillStyle = "#2a180b"; ctx.fillRect(164, 124, 472, 162);
  var tinCols = ["#7a2e2e", "#2c4a52", "#8a6420", "#4a5d23", "#5d3a6e"];
  for (var shelf = 0; shelf < 2; shelf++) {
    for (var ti = 0; ti < 5; ti++) {
      var tx = 196 + ti * 92, ty = 196 + shelf * 82;
      ctx.fillStyle = tinCols[(ti + shelf) % 5];
      rr(tx - 30, ty - 56, 60, 56, 7); ctx.fill();
      ctx.fillStyle = "#c9962e"; rr(tx - 33, ty - 66, 66, 13, 5); ctx.fill();
      ctx.fillStyle = "#f0dcb2"; rr(tx - 20, ty - 42, 40, 26, 4); ctx.fill();
    }
    wood(164, 196 + shelf * 82, 472, 10, "#54371c");
  }
  drawClockFace(1120, 170, 56, 0, 7, false, now);
  /* table */
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath(); ctx.ellipse(520, 676, 350, 26, 0, 0, 7); ctx.fill();
  wood(190, 560, 660, 32, "#6b4423");
  wood(226, 592, 32, 84, "#4a2c14"); wood(782, 592, 32, 84, "#4a2c14");
  ctx.fillStyle = "#f6e8c8";
  ctx.beginPath(); ctx.ellipse(520, 560, 320, 26, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(520, 560, 320, 26, 0, 0, 7); ctx.stroke();
  /* teapot with steam */
  ctx.save(); ctx.translate(620, 452);
  var tg = ctx.createRadialGradient(-30, -40, 10, 0, 0, 110);
  tg.addColorStop(0, "#7fb2c9"); tg.addColorStop(0.6, "#33526e"); tg.addColorStop(1, "#1c3044");
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.ellipse(0, 26, 96, 76, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-84, 6); ctx.quadraticCurveTo(-150, -26, -158, -66);
  ctx.quadraticCurveTo(-116, -52, -78, -34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#1c3044"; ctx.lineWidth = 15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(96, 14, 42, -1.1, 1.2); ctx.stroke();
  ctx.fillStyle = "#c9962e";
  ctx.beginPath(); ctx.ellipse(0, -46, 44, 15, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -64, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#e9c46a"; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center";
  ctx.fillText("✦", 0, 44);
  if (!S.settings.motion) {
    ctx.strokeStyle = "rgba(255,248,230,.65)"; ctx.lineWidth = 5;
    for (var st = 0; st < 3; st++) {
      var ph = now / 900 + st * 2.1;
      ctx.beginPath();
      ctx.moveTo(-158 + st * 8, -74);
      ctx.bezierCurveTo(-170 + Math.sin(ph) * 14, -116, -146 + Math.cos(ph) * 14, -146, -158 + Math.sin(ph + 1) * 10, -182);
      ctx.stroke();
    }
  }
  ctx.restore();
  /* four cups by size */
  var cupCols = { red: "#a83a3a", blue: "#3a6ea8", green: "#4a7a3a", gold: "#c9962e" };
  TEA_CUPS.forEach(function (cup, i) {
    var cx = 272 + i * 128, scale = 0.72 + cup.size * 0.16;
    ctx.save(); ctx.translate(cx, 548); ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath(); ctx.ellipse(0, 8, 52, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#e8dcc4";
    ctx.beginPath(); ctx.ellipse(0, 4, 54, 11, 0, 0, 7); ctx.fill();
    var cg = ctx.createLinearGradient(-44, -56, 44, 0);
    cg.addColorStop(0, cupCols[cup.id]); cg.addColorStop(1, "#241708");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-44, -54); ctx.quadraticCurveTo(-40, -4, -16, 0);
    ctx.lineTo(16, 0); ctx.quadraticCurveTo(40, -4, 44, -54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6e3418";
    ctx.beginPath(); ctx.ellipse(0, -54, 44, 9, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = cupCols[cup.id]; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(50, -32, 17, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = "#fff3d6"; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center";
    ctx.fillText(cup.shape, 0, -16);
    ctx.restore();
  });
  /* tea box */
  ctx.save(); ctx.translate(1030, 460);
  wood(-140, -110, 280, 220, "#5d3a1c");
  ctx.fillStyle = grad(-140, -110, 140, -30, [[0, "#7a4a20"], [1, "#4a2c14"]]);
  rr(-140, -110, 280, 62, 10); ctx.fill();
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 4; rr(-140, -110, 280, 220, 10); ctx.stroke();
  ctx.fillStyle = "#e9c46a"; ctx.font = "bold 34px Georgia"; ctx.textAlign = "center";
  ctx.fillText("🍵", 0, -62);
  if (S.flags.teaBoxOpen) {
    ctx.fillStyle = "#180e05"; rr(-112, -30, 224, 116, 10); ctx.fill();
    if (!S.flags.ironTaken) {
      ctx.strokeStyle = "#c9ccd4"; ctx.lineWidth = 10; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-40, 22, 24, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-20, 38); ctx.lineTo(52, 66); ctx.stroke();
      ctx.fillStyle = "#f6e8c8"; rr(28, -14, 76, 52, 4); ctx.fill();
    }
  } else {
    var lockCols = ["#a83a3a", "#3a6ea8", "#4a7a3a", "#c9962e"];
    var lockShapes = ["●", "▲", "■", "★"];
    for (var li = 0; li < 4; li++) {
      ctx.fillStyle = lockCols[li];
      ctx.beginPath(); ctx.arc(-78 + li * 52, 28, 22, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff3d6"; ctx.font = "bold 22px Georgia";
      ctx.fillText(lockShapes[li], -78 + li * 52, 36);
    }
    ctx.fillStyle = "#241708"; ctx.beginPath(); ctx.arc(0, 82, 13, 0, 7); ctx.fill();
  }
  ctx.restore();
  lightShaft(200, 90, 640, 700);
}
function sceneWindow(now) {
  roomBase(now, "#4a3421", "#3a2817");
  /* big window */
  wood(330, 50, 620, 400, "#54371c");
  ctx.fillStyle = grad(350, 70, 930, 430, [[0, "#ffe9b0"], [0.55, "#f7c873"], [1, "#d98e3e"]]);
  ctx.fillRect(350, 70, 580, 360);
  ctx.fillStyle = "rgba(255,255,240,.9)";
  ctx.beginPath(); ctx.arc(820, 140, 46, 0, 7); ctx.fill();
  var sunGlow = ctx.createRadialGradient(820, 140, 10, 820, 140, 190);
  sunGlow.addColorStop(0, "rgba(255,240,190,.8)"); sunGlow.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = sunGlow; ctx.beginPath(); ctx.arc(820, 140, 190, 0, 7); ctx.fill();
  /* rooftops + frozen bird */
  ctx.fillStyle = "rgba(122,78,36,.65)";
  ctx.beginPath();
  ctx.moveTo(350, 430); ctx.lineTo(350, 350); ctx.lineTo(470, 300); ctx.lineTo(590, 350);
  ctx.lineTo(700, 292); ctx.lineTo(820, 348); ctx.lineTo(930, 308); ctx.lineTo(930, 430);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(70,42,20,.8)";
  [[430, 356], [640, 330], [790, 366]].forEach(function (w) { ctx.fillRect(w[0], w[1], 34, 44); });
  ctx.strokeStyle = "#4a2c14"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(540, 176, 20, 3.4, 5.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(578, 176, 20, 3.7, 5.9); ctx.stroke();
  ctx.strokeStyle = "#3d2612"; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(640, 70); ctx.lineTo(640, 430);
  ctx.moveTo(350, 250); ctx.lineTo(930, 250);
  ctx.stroke();
  /* curtains */
  [300, 940].forEach(function (cx, idx) {
    ctx.fillStyle = "rgba(122,46,46,.92)";
    ctx.beginPath();
    ctx.moveTo(cx, 40);
    ctx.quadraticCurveTo(cx + (idx ? -46 : 46), 240, cx + (idx ? -18 : 18), 470);
    ctx.lineTo(cx + (idx ? 84 : -84), 470);
    ctx.quadraticCurveTo(cx + (idx ? 60 : -60), 240, cx + (idx ? 78 : -78), 40);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3;
    for (var i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + (idx ? 16 + i * 20 : -16 - i * 20), 60);
      ctx.quadraticCurveTo(cx + (idx ? 6 + i * 18 : -6 - i * 18), 260, cx + (idx ? 22 + i * 18 : -22 - i * 18), 450);
      ctx.stroke();
    }
    ctx.fillStyle = "#c9962e";
    ctx.beginPath(); ctx.arc(cx + (idx ? 30 : -30), 330, 12, 0, 7); ctx.fill();
  });
  lightShaft(380, 90, 760, 700);
  /* sill + stamp + chalk key */
  wood(320, 450, 640, 26, "#6b4423");
  drawStamp(880, 428, S.secretsFound.indexOf("stampWindow") >= 0);
  ctx.strokeStyle = "rgba(255,248,230,.8)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(470, 440, 12, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(480, 448); ctx.lineTo(516, 462); ctx.stroke();
  ctx.fillStyle = "#d9b48a";
  [560, 586, 606].forEach(function (x) { ctx.beginPath(); ctx.arc(x, 462, 6, 0, 7); ctx.fill(); });
  /* plant */
  ctx.save(); ctx.translate(240, 580);
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(0, 86, 92, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = grad(-70, -60, 70, 90, [[0, "#a85a36"], [1, "#6e3418"]]);
  ctx.beginPath();
  ctx.moveTo(-72, -58); ctx.lineTo(72, -58); ctx.lineTo(52, 86); ctx.lineTo(-52, 86);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a3d1e"; rr(-80, -78, 160, 30, 9); ctx.fill();
  for (var li = 0; li < 11; li++) {
    var la = -1.25 + li * 0.25, ll = 130 + ((li * 37) % 62);
    var sway = S.settings.motion ? 0 : Math.sin(now / 1400 + li) * 5;
    ctx.strokeStyle = li % 2 ? "#3f6e35" : "#548544"; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -70);
    ctx.quadraticCurveTo(Math.sin(la) * ll * 0.5 + sway, -70 - ll * 0.7,
      Math.sin(la) * ll + sway, -70 - ll);
    ctx.stroke();
    ctx.fillStyle = li % 2 ? "#548544" : "#6da35a";
    ctx.beginPath();
    ctx.ellipse(Math.sin(la) * ll + sway, -70 - ll, 21, 11, la, 0, 7); ctx.fill();
  }
  if (!has("smallKey") && !S.flags.drawerOpen) {
    ctx.save(); ctx.translate(84, 62); ctx.rotate(0.7);
    ctx.strokeStyle = "#e0aa3e"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(46, 32);
    ctx.moveTo(36, 24); ctx.lineTo(46, 16); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  /* small side table with clock + book */
  wood(1010, 520, 210, 24, "#6b4423");
  wood(1036, 544, 26, 110, "#4a2c14"); wood(1168, 544, 26, 110, "#4a2c14");
  drawClockFace(1115, 452, 52, 0, 7, false, now);
  ctx.fillStyle = "#2c4a52"; rr(1024, 492, 120, 26, 5); ctx.fill();
  ctx.fillStyle = "#e9c46a"; ctx.fillRect(1034, 502, 100, 4);
}
function drawTeacherFigure(now) {
  var awake = S.flags.teacherAwake;
  var breathe = S.settings.motion ? 0 : Math.sin(now / (awake ? 1100 : 2600)) * (awake ? 2.4 : 1);
  ctx.save(); ctx.translate(465, 640 + breathe * 0.3);
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath(); ctx.ellipse(0, 6, 150, 20, 0, 0, 7); ctx.fill();
  /* chair */
  wood(-118, -300, 236, 330, "#4a2c14");
  ctx.fillStyle = "#7a2e2e"; rr(-96, -278, 192, 250, 18); ctx.fill();
  /* body: waistcoat suit */
  var suit = ctx.createLinearGradient(-90, -330, 90, 0);
  suit.addColorStop(0, awake ? "#4a5d7a" : "#3d4a5e");
  suit.addColorStop(1, "#232c3a");
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.moveTo(-88, 0); ctx.quadraticCurveTo(-96, -220, -58, -318);
  ctx.lineTo(58, -318); ctx.quadraticCurveTo(96, -220, 88, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f0dcb2";
  ctx.beginPath();
  ctx.moveTo(-30, -318); ctx.lineTo(30, -318); ctx.lineTo(10, -150); ctx.lineTo(-10, -150);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a2e2e";
  ctx.beginPath();
  ctx.moveTo(-12, -312); ctx.lineTo(12, -312); ctx.lineTo(6, -210); ctx.lineTo(-6, -210);
  ctx.closePath(); ctx.fill();
  /* watch chain across waistcoat */
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-56, -196); ctx.quadraticCurveTo(0, -152, 56, -196); ctx.stroke();
  drawGear(0, -168, 13, 0.5, "#c9962e");
  /* left arm resting */
  ctx.strokeStyle = awake ? "#4a5d7a" : "#3d4a5e"; ctx.lineWidth = 42; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-72, -292); ctx.quadraticCurveTo(-128, -196, -104, -104); ctx.stroke();
  ctx.fillStyle = "#e8b48a";
  ctx.beginPath(); ctx.ellipse(-102, -92, 24, 18, 0.4, 0, 7); ctx.fill();
  /* right arm outstretched toward hand hotspot (650,410 scene) */
  ctx.strokeStyle = awake ? "#4a5d7a" : "#3d4a5e"; ctx.lineWidth = 42;
  ctx.beginPath(); ctx.moveTo(72, -292);
  ctx.quadraticCurveTo(150, -262, 186, -232 + breathe); ctx.stroke();
  ctx.fillStyle = "#e8b48a";
  ctx.beginPath(); ctx.ellipse(196, -230 + breathe, 30, 17, -0.25, 0, 7); ctx.fill();
  for (var fi = 0; fi < 4; fi++) {
    ctx.strokeStyle = "#e8b48a"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(214, -240 + fi * 8 + breathe);
    ctx.lineTo(238, -244 + fi * 9 + breathe); ctx.stroke();
  }
  if (awake) {
    ctx.save(); ctx.translate(198, -248 + breathe);
    ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -34, 10, 0, 7); ctx.stroke();
    drawClockFace(0, 0, 32, 7, 7, false, now);
    ctx.restore();
  }
  /* head */
  ctx.save(); ctx.translate(0, -392 + breathe);
  var skin = ctx.createRadialGradient(-16, -24, 10, 0, 0, 86);
  skin.addColorStop(0, awake ? "#f2c49a" : "#dfae84");
  skin.addColorStop(1, "#b97f52");
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(0, 0, 66, 78, 0, 0, 7); ctx.fill();
  /* grey hair + beard */
  ctx.fillStyle = "#cfd2d8";
  ctx.beginPath(); ctx.ellipse(0, -58, 62, 34, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-58, -6, 16, 52, 0.15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(58, -6, 16, 52, -0.15, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-44, 26); ctx.quadraticCurveTo(0, 128, 44, 26);
  ctx.quadraticCurveTo(0, 58, -44, 26); ctx.fill();
  /* eyes behind round glasses */
  [-26, 26].forEach(function (ex) {
    ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(ex, -12, 21, 0, 7); ctx.stroke();
    if (awake) {
      ctx.fillStyle = "#241708";
      ctx.beginPath(); ctx.arc(ex, -12, 5, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex - 2, -15, 2, 0, 7); ctx.fill();
    } else {
      ctx.strokeStyle = "#5d3a1c"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(ex - 9, -12); ctx.lineTo(ex + 9, -12); ctx.stroke();
    }
  });
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-5, -14); ctx.lineTo(5, -14); ctx.stroke();
  /* brows + smile */
  ctx.strokeStyle = "#e8eaee"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-44, -40); ctx.lineTo(-10, awake ? -46 : -38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, awake ? -46 : -38); ctx.lineTo(44, -40); ctx.stroke();
  ctx.strokeStyle = "#8a4a2e"; ctx.lineWidth = 4.4;
  ctx.beginPath();
  if (awake) ctx.arc(0, 26, 24, 0.3, Math.PI - 0.3);
  else ctx.arc(0, 34, 17, 0.4, Math.PI - 0.4);
  ctx.stroke();
  if (awake) {
    ctx.fillStyle = "rgba(217,122,90,.45)";
    ctx.beginPath(); ctx.ellipse(-42, 16, 13, 8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(42, 16, 13, 8, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}
function sceneTeacher(now) {
  roomBase(now, S.flags.teacherAwake ? "#5a4028" : "#43301f", "#352414");
  lightShaft(120, 80, 560, 700);
  drawBooks(70, 120, 200, 180);
  drawClockFace(190, 400, 48, S.flags.teacherAwake ? 7 : 0, 7, false, now);
  drawTeacherFigure(now);
  drawStamp(360, 300, S.secretsFound.indexOf("stampTeacher") >= 0);
  /* archive door */
  ctx.save(); ctx.translate(1020, 350);
  wood(-160, -280, 320, 560, "#3d2612");
  var doorG = ctx.createLinearGradient(-140, -260, 140, 260);
  doorG.addColorStop(0, "#54371c"); doorG.addColorStop(0.6, "#3d2612"); doorG.addColorStop(1, "#241708");
  ctx.fillStyle = doorG; rr(-140, -260, 280, 520, 16); ctx.fill();
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 4; rr(-140, -260, 280, 520, 16); ctx.stroke();
  ctx.strokeStyle = "rgba(201,155,69,.55)"; ctx.lineWidth = 3;
  rr(-112, -232, 224, 200, 12); ctx.stroke();
  rr(-112, 36, 224, 200, 12); ctx.stroke();
  /* seven sockets, first filled after ending */
  for (var i = 0; i < 7; i++) {
    var a = -Math.PI / 2 + i * Math.PI * 2 / 7;
    var sx = Math.cos(a) * 74, sy = -132 + Math.sin(a) * 74;
    var filled = i === 0 && S.flags.sealPlaced;
    ctx.fillStyle = filled ? "#ffd166" : "#180e05";
    ctx.beginPath(); ctx.arc(sx, sy, 21, 0, 7); ctx.fill();
    ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = filled ? "#7a4a12" : "#8a6420";
    ctx.font = "bold 19px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(filled ? "✦" : String(i + 1), sx, sy + 1);
  }
  ctx.fillStyle = "#e9c46a"; ctx.font = "bold 25px Georgia"; ctx.textAlign = "center";
  ctx.fillText("VII", 0, -128);
  /* seal socket / clock lock */
  var glow = ctx.createRadialGradient(0, 130, 6, 0, 130, 90);
  glow.addColorStop(0, S.flags.sealPlaced ? "rgba(255,214,140,.75)" : "rgba(255,214,140,.28)");
  glow.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 130, 90, 0, 7); ctx.fill();
  drawClockFace(0, 130, 52, S.flags.teacherAwake ? 7 : 0, 7, false, now);
  ctx.fillStyle = S.flags.sealPlaced ? "#ffd166" : "#180e05";
  ctx.font = "bold 34px Georgia";
  ctx.fillText("✦", 0, 216);
  ctx.restore();
  if (S.flags.teacherAwake && !S.settings.motion) {
    ctx.fillStyle = "rgba(255,233,176,.9)"; ctx.font = "20px Georgia"; ctx.textAlign = "center";
    ctx.fillText("♪", 640, 250 + Math.sin(now / 700) * 8);
    ctx.fillText("♫", 720, 200 + Math.cos(now / 800) * 8);
  }
}
var SCENES = { workbench: sceneWorkbench, clocks: sceneClocks, desk: sceneDesk,
  tea: sceneTea, window: sceneWindow, teacher: sceneTeacher };

function drawScene(now) {
  ctx.clearRect(0, 0, 1280, 720);
  ctx.save();
  ctx.translate(640, 360); ctx.scale(view.scale, view.scale);
  ctx.translate(-view.cx, -view.cy);
  (SCENES[S.zone] || sceneWorkbench)(now);
  /* cat (in grandfather clock when its secret is found and we are there) */
  var catInClock = S.zone === "clocks" && S.secretsFound.indexOf("catClock") >= 0 && S.flags.pendulumOn;
  if (!catInClock) drawCat(catPos.x, catPos.y, now, false);
  /* warm overlay + vignette + dust */
  if (warm()) {
    ctx.fillStyle = "rgba(255,200,110," + (0.05 + warm() * 0.07) + ")";
    ctx.fillRect(-300, -300, 1880, 1020);
  }
  var vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 860);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,5,2,.52)");
  ctx.fillStyle = vg; ctx.fillRect(-300, -300, 1880, 1020);
  motes.forEach(function (m) {
    var mx = m.x + (S.settings.motion ? 0 : Math.sin(now / 2400 + m.ph) * 16);
    var my = 40 + ((m.y + (S.settings.motion ? 0 : now * m.s / 90)) % 640);
    ctx.fillStyle = "rgba(255,232,180," + (0.16 + 0.14 * Math.sin(now / 700 + m.ph)) + ")";
    ctx.beginPath(); ctx.arc(mx, my, m.r, 0, 7); ctx.fill();
  });
  /* sparkles / assist arrow */
  var diff = S.settings.difficulty;
  var showSparkles = S.started && !anyPanelOpen() &&
    (diff === "assist" || (diff === "normal" && S.settings.sparkles));
  if (showSparkles) {
    var obj = OBJECTIVE_HOTSPOT[puzzle()];
    zoneHotspots().forEach(function (h, i) {
      var isObj = diff === "assist" && obj[0] === S.zone && h.id === obj[1];
      if (diff === "assist" && !isObj && h.id !== "cat") return;
      var hx = h.x + h.w / 2, hy = h.y + 16;
      var tw = 0.55 + 0.45 * Math.sin(now / 380 + i * 1.7);
      ctx.save(); ctx.translate(hx, hy);
      ctx.rotate(S.settings.motion ? 0 : now / 900 + i);
      ctx.fillStyle = "rgba(255,233,176," + ((isObj ? 0.95 : 0.5) * tw) + ")";
      var R = isObj ? 19 : 11;
      ctx.beginPath();
      for (var sp = 0; sp < 8; sp++) {
        var sr = sp % 2 ? R * 0.36 : R, sa = sp * Math.PI / 4;
        ctx.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
      if (isObj) {
        var bob = S.settings.motion ? 0 : Math.sin(now / 420) * 9;
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.moveTo(hx - 17, hy - 58 + bob); ctx.lineTo(hx + 17, hy - 58 + bob);
        ctx.lineTo(hx, hy - 32 + bob); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(20,13,7,.92)";
        var label = t().hs[h.id];
        ctx.font = "bold 19px Arial";
        var lw = ctx.measureText(label).width + 30;
        rr(hx - lw / 2, hy - 104 + bob, lw, 36, 18); ctx.fill();
        ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
        rr(hx - lw / 2, hy - 104 + bob, lw, 36, 18); ctx.stroke();
        ctx.fillStyle = "#ffe9b0"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(label, hx, hy - 85 + bob);
      }
    });
  }
  if (focusIdx >= 0) {
    var fh = zoneHotspots()[focusIdx];
    if (fh) {
      ctx.strokeStyle = "#ffe9b0"; ctx.lineWidth = 3.5; ctx.setLineDash([10, 7]);
      rr(fh.x - 5, fh.y - 5, fh.w + 10, fh.h + 10, 16); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

/* ================= input ================= */
function canvasPos(ev) {
  var r = cv.getBoundingClientRect();
  var cx = (ev.touches ? ev.touches[0].clientX : ev.clientX);
  var cy = (ev.touches ? ev.touches[0].clientY : ev.clientY);
  return { x: (cx - r.left) / r.width * 1280, y: (cy - r.top) / r.height * 720 };
}
cv.addEventListener("pointermove", function (ev) {
  var p = canvasPos(ev); pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
  if (!S.started || anyPanelOpen()) return;
  var s = toScene(p.x, p.y), id = hotspotAt(s.x, s.y);
  if (id) {
    var h = zoneHotspots().filter(function (x) { return x.id === id; })[0];
    showLabel(id, h); cv.style.cursor = "pointer";
  } else { hideLabel(); cv.style.cursor = "default"; }
});
cv.addEventListener("pointerdown", function (ev) {
  ev.preventDefault(); audio(); startPad();
  if (!S.started || anyPanelOpen()) return;
  var p = canvasPos(ev), s = toScene(p.x, p.y), id = hotspotAt(s.x, s.y);
  if (id) activate(id);
  else if (view.target.scale > 1) zoomOut();
});
cv.addEventListener("pointerleave", function () { pointer.inside = false; hideLabel(); });
/* swipe between zones on touch */
var swipeX = null;
cv.addEventListener("touchstart", function (ev) {
  swipeX = ev.touches[0].clientX;
}, { passive: true });
cv.addEventListener("touchend", function (ev) {
  if (swipeX === null || !S.started || anyPanelOpen()) return;
  var dx = ev.changedTouches[0].clientX - swipeX;
  swipeX = null;
  if (Math.abs(dx) > 90) stepZone(dx < 0 ? 1 : -1);
}, { passive: true });

$("btnBack").addEventListener("click", zoomOut);
var retryBtn = $("btnSceneRetry");
if (retryBtn) retryBtn.addEventListener("click", function () {
  $("sceneError").classList.add("hidden"); drawErrors = 0;
  try { refreshUI(); } catch (e) {}
});
$("btnHint").addEventListener("click", function () { audio(); hint(); });
$("btnJournal").addEventListener("click", function () { openPanel("journalPanel"); });
$("btnMap").addEventListener("click", function () { openPanel("mapPanel"); });
$("btnSettings").addEventListener("click", function () { openPanel("settingsPanel"); });
$("btnInventory").addEventListener("click", function () {
  toast(S.inventory.length ?
    t().selected + S.inventory.map(function (i) { return t().items[i]; }).join(", ") :
    t().emptyInv);
  var f = document.querySelector ? document.querySelector(".invItem") : null;
  if (f && f.focus) f.focus();
});
$("btnRestart").addEventListener("click", restart);
$("btnEpisodes").addEventListener("click", function () { openPanel("episodesPanel"); });
$("btnDialogueNext").addEventListener("click", advanceDialogue);
document.querySelectorAll(".closePanel").forEach(function (b) {
  b.addEventListener("click", function () { $(b.getAttribute("data-close")).classList.add("hidden"); });
});
$("btnLang").addEventListener("click", function () {
  S.settings.lang = S.settings.lang === "he" ? "en" : "he"; save(); refreshUI();
});
$("btnDifficulty").addEventListener("click", function () {
  var order = ["assist", "normal", "challenge"];
  var i = order.indexOf(S.settings.difficulty);
  S.settings.difficulty = order[(i + 1) % 3];
  catLead(); save(); refreshUI();
});
$("btnTextSize").addEventListener("click", function () {
  S.settings.textLarge = !S.settings.textLarge; save(); refreshUI();
});
$("chkSound").addEventListener("change", function (e) {
  S.settings.sound = e.target.checked; save();
  if (S.settings.sound) { audio(); startPad(); }
});
$("chkAssist").addEventListener("change", function (e) {
  S.settings.sparkles = e.target.checked; save(); refreshUI();
});
$("chkMotion").addEventListener("change", function (e) {
  S.settings.motion = e.target.checked; save(); refreshUI();
});
$("btnStart").addEventListener("click", function () { begin(false); });
$("btnContinue").addEventListener("click", function () { begin(true); });
$("btnFreeRoam").addEventListener("click", function () {
  $("completeScreen").classList.add("hidden"); toast(objective());
});
$("btnPlayAgain").addEventListener("click", restart);
$("btnNextEpisode").addEventListener("click", function () {
  toast(t().msg.nextLocked, 6400); openPanel("episodesPanel");
});
$("btnHourMinus").addEventListener("click", function () { adjustClock(-1, 0); });
$("btnHourPlus").addEventListener("click", function () { adjustClock(1, 0); });
$("btnMinMinus").addEventListener("click", function () { adjustClock(0, -1); });
$("btnMinPlus").addEventListener("click", function () { adjustClock(0, 1); });
$("btnClockConfirm").addEventListener("click", confirmClock);
$("btnClockCancel").addEventListener("click", function () {
  $("clockPanel").classList.add("hidden"); clockUI.mode = null;
});
$("btnCodeClear").addEventListener("click", function () {
  S.codeProgress = []; renderCode();
});

function panelButtons() {
  var open = PANELS.filter(function (id) { return !$(id).classList.contains("hidden"); })[0];
  if (!open) return [];
  var panel = $(open);
  if (!panel.querySelectorAll) return [];
  return Array.prototype.slice.call(panel.querySelectorAll("button")).filter(function (b) {
    return !b.disabled;
  });
}
function movePanelFocus(d) {
  var btns = panelButtons(); if (!btns.length) return;
  var idx = btns.indexOf(document.activeElement);
  idx = ((idx + d) % btns.length + btns.length) % btns.length;
  btns[idx].focus();
}
document.addEventListener("keydown", function (ev) {
  var k = ev.key;
  if (k === "Escape") {
    if (!$("dialoguePanel").classList.contains("hidden")) { advanceDialogue(); return; }
    if (anyPanelOpen() && $("startScreen").classList.contains("hidden")) {
      closePanels(); $("completeScreen").classList.add("hidden");
    } else zoomOut();
    return;
  }
  if (!S.started || !$("startScreen").classList.contains("hidden")) {
    if (k === "Enter") begin(hadSave);
    return;
  }
  if (!$("clockPanel").classList.contains("hidden")) {
    if (k === "ArrowUp") { ev.preventDefault(); adjustClock(1, 0); }
    else if (k === "ArrowDown") { ev.preventDefault(); adjustClock(-1, 0); }
    else if (k === "ArrowRight") { ev.preventDefault(); adjustClock(0, 1); }
    else if (k === "ArrowLeft") { ev.preventDefault(); adjustClock(0, -1); }
    else if (k === "Enter") { ev.preventDefault(); confirmClock(); }
    return;
  }
  if (anyPanelOpen()) {
    if (k === "Tab" || k === "ArrowDown" || k === "ArrowRight") {
      if (k !== "Tab") { ev.preventDefault(); movePanelFocus(1); }
    } else if (k === "ArrowUp" || k === "ArrowLeft") {
      ev.preventDefault(); movePanelFocus(-1);
    } else if ((k === "Enter" || k === " ") &&
               !$("dialoguePanel").classList.contains("hidden")) {
      ev.preventDefault(); advanceDialogue();
    }
    return;
  }
  if (k === "Tab") { ev.preventDefault(); moveFocus(ev.shiftKey ? -1 : 1); }
  else if (k === "ArrowRight" || k === "ArrowDown") { ev.preventDefault(); moveFocus(1); }
  else if (k === "ArrowLeft" || k === "ArrowUp") { ev.preventDefault(); moveFocus(-1); }
  else if (k === "Enter" || k === " ") {
    if (focusIdx >= 0) {
      ev.preventDefault(); audio(); startPad();
      activate(zoneHotspots()[focusIdx].id);
    }
  }
  else if (k === "i" || k === "I") $("btnInventory").click();
  else if (k === "j" || k === "J") openPanel("journalPanel");
  else if (k === "h" || k === "H") hint();
  else if (k === "m" || k === "M") openPanel("mapPanel");
});
/* gamepad: D-pad/stick focus, A confirm, B back, X bag, Y journal, Start settings */
var padPrev = [], padCooldown = 0;
window.addEventListener("gamepadconnected", function () {
  toast(S.settings.lang === "he" ? "ג׳ויסטיק מחובר 🎮" : "Gamepad connected 🎮");
});
window.addEventListener("gamepaddisconnected", function () {
  toast(S.settings.lang === "he" ?
    "הג׳ויסטיק התנתק. המשחק מחכה לכם, שום דבר לא אבד." :
    "Gamepad disconnected. The game waits for you, nothing is lost.");
});
function pollPad(now) {
  try {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    var gp = null;
    for (var i = 0; i < pads.length; i++) if (pads[i]) { gp = pads[i]; break; }
    if (!gp) return;
    var btn = function (n) { return gp.buttons[n] && gp.buttons[n].pressed; };
    var pressed = function (n) {
      var b = btn(n), was = padPrev[n]; padPrev[n] = b; return b && !was;
    };
    var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    var clockOpen = !$("clockPanel").classList.contains("hidden");
    if (now > padCooldown) {
      var dir = 0;
      if (btn(15) || ax > 0.6) dir = 1;
      else if (btn(14) || ax < -0.6) dir = -1;
      else if (btn(13) || ay > 0.6) dir = 2;
      else if (btn(12) || ay < -0.6) dir = -2;
      if (dir) {
        if (clockOpen) {
          if (dir === 1) adjustClock(0, 1); else if (dir === -1) adjustClock(0, -1);
          else if (dir === 2) adjustClock(1, 0); else adjustClock(-1, 0);
        } else if (anyPanelOpen()) movePanelFocus(dir > 0 ? 1 : -1);
        else if (S.started) moveFocus(dir > 0 ? 1 : -1);
        padCooldown = now + 230;
      }
    }
    if (pressed(0)) {
      audio(); startPad();
      if (!$("startScreen").classList.contains("hidden")) begin(hadSave);
      else if (!$("dialoguePanel").classList.contains("hidden")) advanceDialogue();
      else if (clockOpen) confirmClock();
      else if (anyPanelOpen()) {
        var btns = panelButtons();
        var focused = btns.indexOf(document.activeElement);
        if (focused >= 0 && btns[focused].click) btns[focused].click();
        else if (btns[0]) btns[0].focus();
      }
      else if (focusIdx >= 0) activate(zoneHotspots()[focusIdx].id);
      else moveFocus(1);
    }
    if (pressed(1)) {
      if (anyPanelOpen() && $("startScreen").classList.contains("hidden") &&
          $("dialoguePanel").classList.contains("hidden")) {
        closePanels(); $("completeScreen").classList.add("hidden");
      } else if (!$("dialoguePanel").classList.contains("hidden")) advanceDialogue();
      else zoomOut();
    }
    if (pressed(2) && S.started && !anyPanelOpen()) $("btnInventory").click();
    if (pressed(3) && S.started) openPanel("journalPanel");
    if (pressed(9) && S.started) openPanel("settingsPanel");
  } catch (e) {}
}
/* ================= main loop ================= */
var lastTickSecond = 0;
function frame(now) {
  requestAnimationFrame(frame);
  view.scale += (view.target.scale - view.scale) * 0.08;
  view.cx += (view.target.cx - view.cx) * 0.08;
  view.cy += (view.target.cy - view.cy) * 0.08;
  if (!S.settings.motion) {
    catPos.x += (catTarget.x - catPos.x) * 0.014;
    catPos.y += (catTarget.y - catPos.y) * 0.014;
  } else { catPos.x = catTarget.x; catPos.y = catTarget.y; }
  if (S.started && !S.completed && now - lastTickSecond >= 1000) {
    if (lastTickSecond) S.playSeconds++;
    lastTickSecond = now;
  }
  pollPad(now);
  try { drawScene(now); drawErrors = 0; }
  catch (e) {
    drawErrors++;
    drawFallbackScene();
    var se = $("sceneError");
    if (se && drawErrors > 2) se.classList.remove("hidden");
  }
}
/* ================= cloud sync wiring ================= */
try {
  if (window.ArchiveSync) {
    window.ArchiveSync.setHooks({
      getLocal: function (n) {
        if (n === slot) return S;
        var r = window.ArchiveSave.load(n);
        return r.state;
      },
      applyCloud: function (n, cloud) {
        var merged = Object.assign(freshState(), cloud);
        merged.settings = Object.assign(freshState().settings, cloud.settings || {});
        merged.flags = cloud.flags || {};
        merged.inventory = cloud.inventory || [];
        merged.journal = cloud.journal || ["start"];
        merged.secretsFound = cloud.secretsFound || [];
        merged.selected = null; merged.soundProgress = 0; merged.codeProgress = [];
        merged.started = true; merged.introSeen = true;
        if (n === slot) {
          var lang = S.settings.lang;
          S = merged; S.settings.lang = lang;
          lastPuzzle = puzzle();
          try { window.ArchiveSave.save(slot, S); } catch (e) {}
          catLead(); refreshUI(); toast(t().syncDownloaded, 5600);
        } else {
          try { window.ArchiveSave.save(n, merged); } catch (e) {}
        }
      }
    });
    window.ArchiveSync.onStatus(function () {
      try { refreshUI(); } catch (e) {}
    });
  }
} catch (e) {}
$("btnSync").addEventListener("click", function () {
  if (!window.ArchiveSync) return;
  var p = window.ArchiveSync.isSignedIn()
    ? window.ArchiveSync.signOut() : window.ArchiveSync.signIn();
  if (p && p.then) p.then(function () { refreshUI(); });
});

/* ================= init ================= */
if (hadSave) $("btnContinue").classList.remove("hidden");
catLead(); catPos = { x: catTarget.x, y: catTarget.y };
requestAnimationFrame(frame);
try { refreshUI(); } catch (e) { drawFallbackScene(); }
/* test hooks */
window.__archive = {
  getState: function () { return S; }, activate: activate, selectItem: selectItem,
  combine: combine, hint: hint, begin: begin, restart: restart, goZone: goZone,
  puzzle: puzzle, objective: objective, hotspotAt: hotspotAt,
  zoneHotspots: zoneHotspots, advanceDialogue: advanceDialogue,
  openClock: openClock, adjustClock: adjustClock, confirmClock: confirmClock,
  codeTap: codeTap, openCode: openCode, soundClockTap: soundClockTap,
  demoSoundOrder: demoSoundOrder, loadSlot: loadSlot, EPISODES: EPISODES,
  SOUND_ORDER: SOUND_ORDER, TEA_CODE: TEA_CODE, SECRET_IDS: SECRET_IDS,
  loadSource: function () { return loadSource; },
  drawScene: drawScene, canvasSize: function () { return [cv.width, cv.height]; },
  setDifficulty: function (d) { S.settings.difficulty = d; catLead(); save(); refreshUI(); }
};
})();
