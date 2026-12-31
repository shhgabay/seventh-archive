"use strict";
try { if (window.__ctStage) window.__ctStage("app-start"); } catch (e) {}
/* הארכיון השביעי — הסדרה המלאה (v2.1.1): פרק 1 חדר השען, פרק 2 קרון
   הרכבת של חצות, פרק 3 מצפה הכוכבים, פרק 4 חדר הילדים, פרק 5 החדר
   השביעי — סיום שבו כל החפצים העוברים מרכיבים מפתח אחד, סבא אליהו
   משתחרר, ובחירת סיום אחת משתי דרכים טובות פותחת שקע שמיני.
   Series foundation: EPISODES registry + zone/hotspot data + one engine.
   Episodes 2-5 unlock choice: playable after the previous episode AND by
   direct start with an intro recap (the chat bundle defaults to the new
   episode), so Shahar can play immediately. Chapter select: all five. */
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
  { id: "ep2", implemented: true, unlock: "ep1", directStart: true,
    title: { he: "פרק 2 · קרון הרכבת של חצות", en: "Episode 2 · The Midnight Train Car" },
    zones: ["platform", "carriage", "conductor", "luggage", "dining", "engine"],
    puzzles: ["blankTicket", "magnifierTicket", "seatWindow", "suitcaseCode",
              "lanternHandprints", "conductorCabin", "stationOrder", "crateClock",
              "setStationClock", "momentOfTruth", "sealDoor"],
    carryItem: "litLamp", metaClue: "grandfatherTicket",
    blurb: { he: "הרכבת נוסעת לרגעים, לא למקומות. יוצאת ב־00:07.",
             en: "The train travels to moments, not places. It leaves at 00:07." } },
  { id: "ep3", implemented: true, unlock: "ep2", directStart: true,
    title: { he: "פרק 3 · מצפה הכוכבים", en: "Episode 3 · The Observatory" },
    zones: ["telescope", "maps", "lenses", "globe", "balcony", "lensDoor"],
    puzzles: ["blurryTelescope", "lensShape", "lanternMap", "threeStars",
              "globeRings", "letterLock", "lockingNight", "mirrorBeam",
              "colorLenses", "momentOfTruth", "sealDoor"],
    carryItem: "starLens", metaClue: "lockingNight",
    blurb: { he: "כוכב חדש שאינו בשום מפה, והוא מתקרב.",
             en: "A new star on no map at all, and it is coming closer." } },
  { id: "ep4", implemented: true, unlock: "ep3", directStart: true,
    title: { he: "פרק 4 · חדר הילדים", en: "Episode 4 · The Children's Room" },
    zones: ["bed", "toyShelf", "drawingTable", "wardrobe", "moonWindow", "musicDoor"],
    puzzles: ["musicBoxStops", "teddyKey", "wardrobeTrain", "trainTrack",
              "hiddenAnimals", "animalOrder", "musicCylinder", "familyDrawing",
              "memoryClock", "momentOfTruth", "sealDoor"],
    carryItem: "musicCylinder", metaClue: "grandfatherLetter",
    blurb: { he: "צעצוע שעון שלא מודד זמן, אלא זיכרונות.",
             en: "A toy clock that measures memories, not time." } },
  { id: "ep5", implemented: true, unlock: "ep4", directStart: true,
    title: { he: "פרק 5 · החדר השביעי", en: "Episode 5 · The Seventh Room" },
    zones: ["mirrorWorkshop", "sealSockets", "handprintWall", "keyTable",
            "windowless", "greatClock"],
    puzzles: ["reverseRoom", "sealOrder", "sealSockets", "handprints",
              "toothlessKey", "assembleKey", "starWindow", "rhythm",
              "grandfatherAwakes", "choiceEnding", "finalTurn"],
    carryItem: "starKey", metaClue: "eighthSocket",
    blurb: { he: "סבא קפוא באמצע סיבוב מפתח, והשעון הגדול הולך אחורה. לקח לך זמן.",
             en: "Grandfather, frozen mid-turn of a key, and the great clock runs backward. Took you long enough." } }
];
var EP1 = EPISODES[0];
var ZONE_ORDER = EP1.zones.slice(); /* episode-1 order; zoneOrder() is live */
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
var SECRET_IDS_EP2 = ["stampDining", "stampLuggage", "stampEngine",
  "humPassenger", "noamWindow", "routeHidden"];
var SECRET_IDS_EP3 = ["stampMaps", "stampGlobe", "stampBalcony",
  "elephantConstellation", "catTelescope", "globeInitials"];
var SECRET_IDS_EP4 = ["stampBlocks", "stampWardrobe", "stampMoon",
  "elephantWallDrawing", "catPillow", "noamToy"];
var SECRET_IDS_EP5 = ["stampMirror", "stampSockets", "stampWindowless",
  "elephantReverse", "galleryStamps", "catGreatClock"];
/* ep5: five seal sockets in the engraved order (shape + symbol, never
   colour alone); the two empty sockets are Grandfather's and the Keeper's */
var SEAL_ORDER_EP5 = ["socketCircle", "socketStar", "socketMoon",
  "socketTriangle", "socketSquare"];
/* ep5: the great key's teeth are memories of every carry item, in
   episode order; the items themselves stay in the bag and keep working */
var KEY_TEETH = ["magnifier", "litLamp", "starLens", "musicCylinder"];
/* ep4: animal order from the hidden wall drawing, biggest to smallest */
var ANIMAL_TOYS = [
  { id: "animalElephant", freq: 392 }, { id: "animalBear", freq: 494 },
  { id: "animalCat", freq: 587 }, { id: "animalBird", freq: 784 }];
var ANIMAL_ORDER = ANIMAL_TOYS.map(function (a) { return a.id; });
/* ep4: full lullaby melody; colour+shape order completes the drawing */
var MELODY_COLOURS = [
  { id: "gold", shape: "★", freq: 784 }, { id: "blue", shape: "●", freq: 587 },
  { id: "rose", shape: "▲", freq: 659 }, { id: "green", shape: "■", freq: 523 }];
var MELODY_ORDER = MELODY_COLOURS.map(function (c) { return c.id; });
/* ep3: three missing stars (area order north/east/west): number + colour.
   Colours always pair with a shape, never colour alone. */
var STAR_AREAS = [
  { id: "North", num: 3, color: "gold", shape: "★", freq: 784 },
  { id: "East", num: 7, color: "blue", shape: "●", freq: 587 },
  { id: "West", num: 5, color: "rose", shape: "▲", freq: 659 }];
var GLOBE_CODE = STAR_AREAS.map(function (a) { return a.num; }); /* 3-7-5 */
var LETTER_CODE = ["L", "A", "C"]; /* Lyra, Aquila, Cygnus (gold on map) */
var LETTER_BUTTONS = ["L", "A", "C", "O", "P", "S", "T", "V"];
var LENS_SLOT_COLORS = ["gold", "blue", "rose"]; /* cycle order = solution */
var SUITCASE_CODE = ["4", "9", "6"]; /* seats young->old: boy 4, woman 9, elder 6 */
var STATION_ORDER = ["home", "school", "market", "seaside", "observatory"];
var STATION_FREQ = { home: 262, school: 330, market: 392, seaside: 494, observatory: 587 };
var ICONS = { magnifier: "🔍", smallKey: "🗝️", gear: "⚙️", oiledGear: "⚙️", oil: "🫙",
  note: "✉️", ironKey: "🔑", hand: "🕐", pocketWatch: "🕰️", photo: "🖼️",
  seal: "✦", ticket: "🎫", stamp: "📮", screw: "🔩",
  blankTicket: "🎫", homeTicket: "🏠", grandfatherTicket: "🎟️",
  conductorLamp: "🏮", litLamp: "🏮", triangleKey: "🔺", compassNeedle: "🧭",
  scissors: "✂️", stationClock: "🕛", stationClockReady: "🕛", pen: "🖊️",
  matches: "🔥", seal2: "✦", goldenPunch: "✨",
  lensRound: "🔵", lensSquare: "🟦", lensTriangle: "🔺", starKey: "⭐",
  astroJournal: "📓", cloth: "🧽", seal3: "✦", starLens: "🔭",
  silverComet: "☄️", woodenKey: "🗝️", trainParts: "🚂", storyBook: "📖",
  musicCylinder: "🎵", musicBox: "🎶", memoryClock: "🕰️",
  seal4: "✦", seal5: "✦", goldenLullaby: "🔔",
  toothlessKey: "🗝️", greatKey: "🔑", starKey: "⭐", goldenMinute: "⏳" };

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
  ],
  /* ---- episode 2 zones (generous rectangles, no pixel hunting) ---- */
  platform: [
    { id: "platformSign", x: 90, y: 60, w: 330, h: 210 },
    { id: "platformClock", x: 470, y: 50, w: 190, h: 210 },
    { id: "conductorFigure", x: 700, y: 130, w: 230, h: 430 },
    { id: "conductorHand", x: 880, y: 300, w: 190, h: 170 },
    { id: "archiveDoorTrain", x: 1060, y: 60, w: 200, h: 500 },
    { id: "bench", x: 110, y: 470, w: 360, h: 150 }
  ],
  carriage: [
    { id: "carriageWindow", x: 80, y: 60, w: 340, h: 280 },
    { id: "agePhotos", x: 450, y: 60, w: 330, h: 200 },
    { id: "bags", x: 820, y: 90, w: 360, h: 220 },
    { id: "passengerBoy", x: 90, y: 380, w: 210, h: 260 },
    { id: "passengerWoman", x: 330, y: 380, w: 210, h: 260 },
    { id: "passengerOld", x: 570, y: 380, w: 210, h: 260 },
    { id: "seat7", x: 820, y: 380, w: 200, h: 260 },
    { id: "otherSeats", x: 1040, y: 380, w: 170, h: 260 }
  ],
  conductor: [
    { id: "conductorDoor", x: 90, y: 90, w: 300, h: 470 },
    { id: "stationBoard", x: 430, y: 70, w: 520, h: 190 },
    { id: "stationBtnHome", x: 440, y: 280, w: 150, h: 150 },
    { id: "stationBtnSchool", x: 600, y: 280, w: 150, h: 150 },
    { id: "stationBtnMarket", x: 760, y: 280, w: 150, h: 150 },
    { id: "stationBtnSeaside", x: 920, y: 280, w: 150, h: 150 },
    { id: "stationBtnObservatory", x: 1080, y: 280, w: 150, h: 150 },
    { id: "routeMap", x: 430, y: 460, w: 330, h: 200 },
    { id: "conductorDesk", x: 800, y: 460, w: 380, h: 200 },
    { id: "conductorBell", x: 1060, y: 80, w: 160, h: 170 }
  ],
  luggage: [
    { id: "luggageWindow", x: 90, y: 60, w: 300, h: 240 },
    { id: "suitcase", x: 440, y: 300, w: 340, h: 280 },
    { id: "crate", x: 850, y: 280, w: 340, h: 320 },
    { id: "luggageTags", x: 110, y: 380, w: 280, h: 220 },
    { id: "parcels", x: 440, y: 90, w: 340, h: 180 }
  ],
  dining: [
    { id: "diningWindow", x: 90, y: 60, w: 380, h: 290 },
    { id: "roundWindow", x: 540, y: 60, w: 230, h: 230 },
    { id: "menuStand", x: 830, y: 90, w: 300, h: 240 },
    { id: "diningTable", x: 180, y: 420, w: 560, h: 220 },
    { id: "matchesBox", x: 830, y: 420, w: 300, h: 200 }
  ],
  engine: [
    { id: "engineWindow", x: 90, y: 60, w: 340, h: 260 },
    { id: "gauges", x: 480, y: 80, w: 360, h: 220 },
    { id: "brakeLever", x: 900, y: 180, w: 260, h: 380 },
    { id: "clockMount", x: 480, y: 360, w: 360, h: 260 },
    { id: "coalScuttle", x: 110, y: 420, w: 300, h: 220 }
  ],
  /* ---- episode 3 zones: deep purple / silver / gold ---- */
  telescope: [
    { id: "domeSlit", x: 430, y: 30, w: 420, h: 170 },
    { id: "aimWest", x: 90, y: 60, w: 260, h: 220 },
    { id: "aimNorth", x: 510, y: 40, w: 260, h: 200 },
    { id: "aimEast", x: 930, y: 60, w: 260, h: 220 },
    { id: "telescopeMain", x: 430, y: 230, w: 420, h: 300 },
    { id: "telescopeEyepiece", x: 400, y: 470, w: 240, h: 170 },
    { id: "telescopeMount", x: 640, y: 470, w: 240, h: 190 },
    { id: "shaonitTelescope", x: 760, y: 200, w: 220, h: 170 },
    { id: "astronomer", x: 80, y: 330, w: 260, h: 340 },
    { id: "astronomerHand", x: 300, y: 430, w: 190, h: 170 }
  ],
  maps: [
    { id: "starMap", x: 300, y: 60, w: 680, h: 360 },
    { id: "constellationChart", x: 60, y: 90, w: 220, h: 300 },
    { id: "mapCabinet", x: 1010, y: 110, w: 210, h: 300 },
    { id: "mapTable", x: 300, y: 450, w: 680, h: 150 },
    { id: "letterDrawer", x: 380, y: 590, w: 520, h: 100 },
    { id: "journalOnDesk", x: 820, y: 450, w: 220, h: 140 },
    { id: "lanternHook", x: 80, y: 440, w: 200, h: 200 }
  ],
  lenses: [
    { id: "lensRoundShelf", x: 110, y: 110, w: 300, h: 300 },
    { id: "lensSquareShelf", x: 490, y: 110, w: 300, h: 300 },
    { id: "lensTriangleShelf", x: 870, y: 110, w: 300, h: 300 },
    { id: "lensNotes", x: 110, y: 460, w: 320, h: 190 },
    { id: "polishingBench", x: 490, y: 460, w: 320, h: 190 },
    { id: "lensCabinet", x: 870, y: 460, w: 300, h: 190 }
  ],
  globe: [
    { id: "skyGlobe", x: 400, y: 60, w: 480, h: 400 },
    { id: "ringNorth", x: 120, y: 140, w: 240, h: 170 },
    { id: "ringEast", x: 120, y: 340, w: 240, h: 170 },
    { id: "ringWest", x: 920, y: 140, w: 240, h: 170 },
    { id: "globeCore", x: 920, y: 340, w: 240, h: 170 },
    { id: "globeBase", x: 440, y: 480, w: 400, h: 180 },
    { id: "starAtlas", x: 90, y: 540, w: 280, h: 140 }
  ],
  balcony: [
    { id: "moonView", x: 820, y: 40, w: 360, h: 280 },
    { id: "elephantSky", x: 90, y: 50, w: 420, h: 260 },
    { id: "mirror", x: 470, y: 280, w: 340, h: 340 },
    { id: "balconyRail", x: 60, y: 470, w: 360, h: 190 },
    { id: "windChime", x: 860, y: 350, w: 180, h: 220 },
    { id: "cityView", x: 1040, y: 430, w: 200, h: 220 }
  ],
  lensDoor: [
    { id: "doorInscription", x: 340, y: 50, w: 600, h: 130 },
    { id: "lensSlot1", x: 360, y: 220, w: 170, h: 220 },
    { id: "lensSlot2", x: 555, y: 220, w: 170, h: 220 },
    { id: "lensSlot3", x: 750, y: 220, w: 170, h: 220 },
    { id: "beamPrism", x: 90, y: 200, w: 220, h: 260 },
    { id: "lensDoorMain", x: 470, y: 470, w: 340, h: 200 },
    { id: "archiveDoorObs", x: 970, y: 130, w: 250, h: 520 }
  ],
  /* ---- episode 4 zones: warm pastel / gold children's room ---- */
  bed: [
    { id: "blanket", x: 110, y: 490, w: 580, h: 150 },
    { id: "bedMain", x: 90, y: 290, w: 610, h: 210 },
    { id: "underBed", x: 700, y: 540, w: 320, h: 120 },
    { id: "bedsideLamp", x: 980, y: 290, w: 240, h: 340 },
    { id: "sleepingChild", x: 170, y: 350, w: 380, h: 190 },
    { id: "teddy", x: 560, y: 390, w: 210, h: 240 },
    { id: "pillowCat", x: 700, y: 290, w: 300, h: 190 }
  ],
  toyShelf: [
    { id: "toyShelfMain", x: 80, y: 80, w: 730, h: 190 },
    { id: "blocksTower", x: 500, y: 90, w: 300, h: 180 },
    { id: "animalElephant", x: 100, y: 270, w: 180, h: 170 },
    { id: "animalBear", x: 280, y: 270, w: 170, h: 170 },
    { id: "animalCat", x: 450, y: 270, w: 170, h: 170 },
    { id: "animalBird", x: 620, y: 270, w: 180, h: 170 },
    { id: "musicBox", x: 840, y: 110, w: 350, h: 240 },
    { id: "secretDrawer", x: 840, y: 410, w: 350, h: 160 },
    { id: "rugMap", x: 150, y: 500, w: 800, h: 190 },
    { id: "fallenBook", x: 970, y: 560, w: 240, h: 140 }
  ],
  drawingTable: [
    { id: "drawingTableMain", x: 130, y: 420, w: 720, h: 240 },
    { id: "familyDrawing", x: 110, y: 90, w: 450, h: 340 },
    { id: "elephantWall", x: 575, y: 85, w: 230, h: 230 },
    { id: "hiddenWall", x: 820, y: 75, w: 400, h: 320 },
    { id: "colourPencils", x: 560, y: 380, w: 290, h: 140 },
    { id: "clockStand", x: 870, y: 390, w: 320, h: 280 }
  ],
  wardrobe: [
    { id: "wardrobeMirror", x: 85, y: 100, w: 220, h: 430 },
    { id: "wardrobeMain", x: 310, y: 70, w: 560, h: 550 },
    { id: "hangingClothes", x: 350, y: 130, w: 480, h: 220 },
    { id: "wardrobeShelf", x: 350, y: 350, w: 480, h: 90 },
    { id: "toyBox", x: 910, y: 380, w: 320, h: 260 }
  ],
  moonWindow: [
    { id: "curtainsChild", x: 80, y: 50, w: 240, h: 500 },
    { id: "moonWindowMain", x: 330, y: 45, w: 620, h: 440 },
    { id: "moonGlow", x: 720, y: 70, w: 260, h: 260 },
    { id: "windowSeat", x: 290, y: 520, w: 640, h: 170 },
    { id: "moonSill", x: 330, y: 460, w: 620, h: 80 },
    { id: "noamSill", x: 940, y: 380, w: 280, h: 240 }
  ],
  musicDoor: [
    { id: "familyPhoto", x: 85, y: 75, w: 295, h: 265 },
    { id: "sealSocketsChild", x: 85, y: 345, w: 295, h: 320 },
    { id: "musicDoorMain", x: 425, y: 75, w: 430, h: 560 },
    { id: "archiveDoorChild", x: 910, y: 75, w: 295, h: 560 },
    { id: "musicNotesWall", x: 380, y: 640, w: 560, h: 75 }
  ],
  /* ---- episode 5 zones: the seventh room, cold mirror of ep1 ---- */
  mirrorWorkshop: [
    { id: "reversedClocks", x: 80, y: 60, w: 330, h: 260 },
    { id: "mirrorTea", x: 440, y: 70, w: 300, h: 200 },
    { id: "reversedBooks", x: 790, y: 60, w: 390, h: 260 },
    { id: "reversedPlant", x: 90, y: 400, w: 250, h: 250 },
    { id: "mirrorBench", x: 390, y: 360, w: 440, h: 280 },
    { id: "mirrorElephant", x: 880, y: 380, w: 310, h: 260 }
  ],
  sealSockets: [
    { id: "sealFrameStamp", x: 90, y: 120, w: 230, h: 300 },
    { id: "sealDoorMain", x: 390, y: 60, w: 500, h: 580 },
    { id: "socketCircle", x: 450, y: 150, w: 130, h: 130 },
    { id: "socketStar", x: 610, y: 120, w: 130, h: 130 },
    { id: "socketMoon", x: 770, y: 150, w: 130, h: 130 },
    { id: "socketTriangle", x: 520, y: 330, w: 130, h: 130 },
    { id: "socketSquare", x: 700, y: 330, w: 130, h: 130 },
    { id: "socketGrandfather", x: 450, y: 500, w: 150, h: 130 },
    { id: "socketKeeper", x: 700, y: 500, w: 150, h: 130 },
    { id: "galleryWall", x: 960, y: 120, w: 240, h: 360 }
  ],
  handprintWall: [
    { id: "wallLamp", x: 90, y: 140, w: 180, h: 260 },
    { id: "handprintTrail", x: 300, y: 120, w: 680, h: 360 },
    { id: "wallPhotoSeven", x: 1020, y: 110, w: 190, h: 240 },
    { id: "floorPrints", x: 120, y: 500, w: 200, h: 160 },
    { id: "archiveTable", x: 350, y: 520, w: 580, h: 150 }
  ],
  keyTable: [
    { id: "keyTools", x: 100, y: 180, w: 280, h: 300 },
    { id: "keyBlankStand", x: 490, y: 180, w: 300, h: 220 },
    { id: "toothSlots", x: 860, y: 150, w: 320, h: 300 },
    { id: "lockedDrawer", x: 390, y: 430, w: 500, h: 190 },
    { id: "drawerShelf", x: 100, y: 520, w: 280, h: 130 },
    { id: "memoryFrames", x: 860, y: 500, w: 320, h: 150 }
  ],
  windowless: [
    { id: "starChart7", x: 90, y: 110, w: 210, h: 300 },
    { id: "windowlessMain", x: 330, y: 50, w: 620, h: 430 },
    { id: "approachingStar", x: 720, y: 80, w: 260, h: 240 },
    { id: "windowSill7", x: 330, y: 480, w: 620, h: 90 },
    { id: "curtainReverse", x: 990, y: 60, w: 200, h: 420 }
  ],
  greatClock: [
    { id: "grandfatherFigure", x: 120, y: 180, w: 300, h: 430 },
    { id: "grandfatherHand", x: 390, y: 360, w: 180, h: 170 },
    { id: "greatClockMain", x: 430, y: 40, w: 420, h: 430 },
    { id: "catPerch", x: 880, y: 60, w: 300, h: 140 },
    { id: "musicMechanism", x: 880, y: 220, w: 300, h: 220 },
    { id: "finalKeyStand", x: 470, y: 520, w: 340, h: 150 },
    { id: "eighthSocket", x: 880, y: 460, w: 300, h: 190 }
  ]
};
/* where the cat sits (per zone) when leading to the objective hotspot */
var OBJECTIVE_HOTSPOT = { 1: ["clocks", "wallClock"], 2: ["workbench", "pocketWatch"],
  3: ["workbench", "partsDrawer"], 4: ["clocks", "pendulum"], 5: ["clocks", "noteFloor"],
  6: ["tea", "teaBox"], 7: ["tea", "teaBox"], 8: ["desk", "safe"],
  9: ["teacher", "teacherHand"], 10: ["desk", "hiddenDrawer"], 11: ["teacher", "archiveDoor"] };
var OBJECTIVE_HOTSPOT_EP2 = { 1: ["carriage", "bags"], 2: ["carriage", "bags"],
  3: ["carriage", "seat7"], 4: ["luggage", "suitcase"], 5: ["conductor", "conductorDoor"],
  6: ["conductor", "conductorDoor"], 7: ["conductor", "stationBoard"],
  8: ["luggage", "crate"], 9: ["engine", "clockMount"],
  10: ["platform", "conductorHand"], 11: ["platform", "archiveDoorTrain"] };
var OBJECTIVE_HOTSPOT_EP3 = { 1: ["telescope", "telescopeEyepiece"],
  2: ["lenses", "lensRoundShelf"], 3: ["maps", "starMap"],
  4: ["telescope", "aimNorth"], 5: ["globe", "skyGlobe"],
  6: ["maps", "letterDrawer"], 7: ["maps", "journalOnDesk"],
  8: ["balcony", "mirror"], 9: ["lensDoor", "lensSlot1"],
  10: ["telescope", "astronomerHand"], 11: ["lensDoor", "archiveDoorObs"] };
var OBJECTIVE_HOTSPOT_EP4 = { 1: ["toyShelf", "musicBox"], 2: ["bed", "teddy"],
  3: ["wardrobe", "wardrobeMain"], 4: ["toyShelf", "rugMap"],
  5: ["drawingTable", "hiddenWall"], 6: ["toyShelf", "animalElephant"],
  7: ["toyShelf", "musicBox"], 8: ["drawingTable", "familyDrawing"],
  9: ["drawingTable", "familyDrawing"], 10: ["bed", "sleepingChild"],
  11: ["musicDoor", "archiveDoorChild"] };
var OBJECTIVE_HOTSPOT_EP5 = { 1: ["mirrorWorkshop", "reversedClocks"],
  2: ["mirrorWorkshop", "mirrorBench"], 3: ["sealSockets", "socketCircle"],
  4: ["handprintWall", "handprintTrail"], 5: ["keyTable", "lockedDrawer"],
  6: ["keyTable", "keyBlankStand"], 7: ["windowless", "windowlessMain"],
  8: ["greatClock", "musicMechanism"], 9: ["greatClock", "greatClockMain"],
  10: ["greatClock", "grandfatherFigure"], 11: ["greatClock", "finalKeyStand"] };
function objectiveHotspot() {
  var table = S.episode === "ep5" ? OBJECTIVE_HOTSPOT_EP5 :
    S.episode === "ep4" ? OBJECTIVE_HOTSPOT_EP4 :
    S.episode === "ep3" ? OBJECTIVE_HOTSPOT_EP3 :
    S.episode === "ep2" ? OBJECTIVE_HOTSPOT_EP2 : OBJECTIVE_HOTSPOT;
  return table[puzzle()] || ["telescope", "astronomerHand"];
}
function zoneOrder() {
  var ep = EPISODES.filter(function (e) { return e.id === S.episode; })[0];
  return ep ? ep.zones : ZONE_ORDER;
}

/* ================= texts ================= */
var T = {
he: { dir: "rtl", title: "הארכיון השביעי", room: "פרק 1 · חדר השען",
  objective: "המטרה:", inv: "🎒 תיק", journal: "📓 יומן", hint: "💡 רמז", map: "🗺️ מפה",
  settings: "⚙️ הגדרות", restart: "↻ התחלה מחדש", back: "↩ חזרה", close: "סגירה",
  startTitle: "הארכיון השביעי",
  startText: "מתחת לעיר שוכן ארכיון של חדרים שנעלמו מהזמן. החדר הראשון הוא סדנת השען של מורהו של סבא, וכל השעונים בו עומדים על 00:07. שעונית החתולה כבר מחכה בפנים. מצאו מה סבא השאיר כאן, והשלימו את הרגע הקפוא.",
  start: "🗝️ להיכנס לארכיון", cont: "המשך מאיפה שעצרנו", newGame: "משחק חדש מההתחלה",
  savedAt: "✓ נשמר", exportSave: "ייצוא שמירה", importSave: "ייבוא שמירה",
  importOk: "השמירה יובאה. ברוכים השבים לארכיון.", importBad: "הקובץ לא נראה כמו שמירה של הארכיון.",
  newGameConfirm: "להתחיל את הפרק הזה מההתחלה? ההתקדמות בפרק הזה תתאפס.", episodes: "🚪 פרקי הסדרה",
  episodesTitle: "דלתות הארכיון", locked: "נעול — הפרק עדיין בבנייה", directStart: "אפשר להתחיל גם ישר מכאן, עם תקציר", completedMark: "הושלם ✓", epShort: "פרק ",
  comingSoon: "הפרק בבנייה. החותם הקודם כבר בכיסכם.",
  playEp: "לשחק", bestTime: "הזמן המיטבי: ",
  controls: "עכבר או טאץ׳ לבחינה · חצים ו־Tab לניווט · Enter אישור · Esc חזרה · I תיק · J יומן · H רמז · M מפה · ג׳ויסטיק: D-pad/סטיק, A אישור, B חזרה, X תיק, Y יומן, Start הגדרות",
  journalTitle: "יומן השומר", settingsTitle: "הגדרות", mapTitle: "מפת החדר",
  lang: "שפה / Language", sound: "צלילי משחק", music: "מוזיקת רקע שקטה (כבויה כברירת מחדל)", assist: "סימון נצנוץ לנקודות עניין",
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
  start: "🗝️ Enter the archive", cont: "Continue where we left off", newGame: "New game from the start",
  savedAt: "✓ Saved", exportSave: "Export save", importSave: "Import save",
  importOk: "Save imported. Welcome back to the archive.", importBad: "That file does not look like an Archive save.",
  newGameConfirm: "Start this episode from the beginning? Progress in this episode will reset.", episodes: "🚪 Episodes",
  episodesTitle: "Doors of the Archive", locked: "Locked — still being built", directStart: "You can also start right here, with a recap", completedMark: "Completed ✓", epShort: "Ep. ",
  comingSoon: "This episode is being built. The previous seal is already in your pocket.",
  playEp: "Play", bestTime: "Best time: ",
  controls: "Mouse or touch to examine · Arrows and Tab to navigate · Enter confirm · Esc back · I bag · J journal · H hint · M map · Gamepad: D-pad/stick, A confirm, B back, X bag, Y journal, Start settings",
  journalTitle: "Keeper's Journal", settingsTitle: "Settings", mapTitle: "Room Map",
  lang: "Language / שפה", sound: "Game sounds", music: "Quiet background music (off by default)", assist: "Sparkle markers on hotspots",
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


/* ================= episode 2 texts (merged into T) ================= */
var EP2_TEXT = {
he: {
  zones: { platform: "רציף ודלת הארכיון", carriage: "קרון נוסעים", conductor: "תא כרטיסן",
    luggage: "קרון מטען", dining: "פינת אוכל", engine: "קטר ובלם" },
  hs: { platformSign: "שלט הרציף", platformClock: "שעון הרציף", conductorFigure: "הכרטיסן הקפוא",
    conductorHand: "ידו המושטת של הכרטיסן", archiveDoorTrain: "דלת הארכיון",
    bench: "ספסל הרציף", carriageWindow: "חלון המושב", agePhotos: "תמונות הנוסעים",
    bags: "תיקי הנוסעים", passengerBoy: "ילד קפוא · מושב 4", passengerWoman: "אישה קפואה · מושב 9",
    passengerOld: "זקן קפוא · מושב 6", seat7: "מושב 7", otherSeats: "מושבים אחרים",
    conductorDoor: "דלת תא הכרטיסן", stationBoard: "לוח התחנות",
    stationBtnHome: "תחנה: בית ילדות 🏠", stationBtnSchool: "תחנה: בית ספר 🎒",
    stationBtnMarket: "תחנה: שוק 🧺", stationBtnSeaside: "תחנה: חוף הים 🌊",
    stationBtnObservatory: "תחנה: גבעת המצפה 🔭", routeMap: "מפת הקו",
    conductorDesk: "שולחן הכרטיסן", conductorBell: "פעמון הכרטיסן",
    luggageWindow: "חלון המטען", suitcase: "מזוודה נעולה", crate: "ארגז עם חבלים",
    luggageTags: "תוויות מטען", parcels: "חבילות ישנות",
    diningWindow: "חלון פינת האוכל", roundWindow: "חלון עגול", menuStand: "תפריט הלילה",
    diningTable: "שולחן האוכל", matchesBox: "קופסת גפרורים",
    engineWindow: "חלון הקטר", gauges: "מדי לחץ", brakeLever: "ידית הבלם",
    clockMount: "תושבת שעון התחנה", coalScuttle: "דלי פחמים" },
  items: { blankTicket: "כרטיס ריק", homeTicket: "כרטיס: הביתה", grandfatherTicket: "הכרטיס של סבא",
    conductorLamp: "מנורת כרטיסן", litLamp: "מנורת כרטיסן דולקת", triangleKey: "מפתח משולש",
    compassNeedle: "מחט מצפן", scissors: "מספריים", stationClock: "שעון תחנה בלי מחוג",
    stationClockReady: "שעון תחנה עם מחט", pen: "עט כרטיסן", matches: "גפרורים",
    seal2: "החותם השני", goldenPunch: "מחורר זהב" },
  cap: { clack: "[נקישות גלגלי רכבת]", whistle: "[שריקת קטר]", brakes: "[חריקת בלמים]",
    bell: "[פעמון כרטיסן]", punch: "[חירור כרטיס]", suitcase: "[מנעול מזוודה]",
    hum: "[זמזום נוסעת]", station: "[צליל תחנה]" },
  msg: {
    conductorFrozen: "הכרטיסן קפוא באמצע צעד, ידו מושטת לכרטיס. הוא מחכה כבר שבע שנים, והחיוך שלו עדיין סבלני.",
    conductorHandEarly: "היד מושטת ומחכה לכרטיס. קודם צריך למצוא כרטיס — התיקים בקרון הנוסעים יודעים משהו.",
    platformClock: "שעון הרציף עומד על 00:07. מתחתיו שלט קטן: ״הרכבת נוסעת לרגעים, לא למקומות״.",
    bench: "על הספסל עיתון מלפני שבע שנים. הכותרת: ״כל שעוני העיר עצרו לדקה אחת״. מישהו סימן את התאריך בעיגול.",
    bagsSearch: "מחפשים בתיקים... צעיף, ספר, תפוח קפוא בזמן — וכרטיס רכבת ריק לגמרי. בלי יעד, בלי שם. מוזר.",
    bagsAgain: "התיקים כבר נבדקו. שעונית ישנה על אחד מהם כאילו הוא שלה.",
    ticketBlank: "הכרטיס ריק לגמרי. אבל הנייר מרגיש עבה מדי, כאילו משהו כתוב בתוכו.",
    ticketRead: "דרך זכוכית המגדלת של סבא מופיע כתב סמוי: ״מושב 7 · יציאה 00:07 · היעד ייכתב ביד השומר״. היומן רשם.",
    ticketReadAgain: "כתב סמוי: מושב 7, יציאה 00:07, היעד ייכתב ביד השומר.",
    seatEarly: "מושב 7 ליד החלון. אבל לאן נוסעים? הכרטיס עדיין לא אמר את שלו.",
    seatSat: "יושבים במושב 7... והחלון מתעורר! תחנה ראשונה: בית ילדות עם אור חם בחלון, והד של צחוק ילדים. היומן רשם את שם התחנה.",
    seatAgain: "מהמושב הזה החלונות מראים זיכרונות. תחנה ראשונה: בית הילדות.",
    otherSeats: "לא המושב שלכם. על כל מושב מספר קטן בזהב, ושעונית מסתכלת דווקא על מושב 7.",
    agePhotos: "שלוש תמונות על הקיר: ילד בן 8 במושב 4, אישה בת 31 במושב 9, זקן בן 78 במושב 6. מתחת כתוב: ״מהצעיר למבוגר, כמו שהזמן הולך״. היומן רשם.",
    passengerBoy: "ילד בן 8, מושב 4, קפוא באמצע חיוך עם חסר שן. בידו כרטיס מצויר בעיפרון.",
    passengerWoman: "אישה בת 31, מושב 9, עיניים עצומות וספר פתוח. היא כמעט מזמזמת משהו.",
    passengerOld: "זקן בן 78, מושב 6, מקל הליכה וצעיף סרוג. הוא נראה כמו מי שיודע לאן הרכבת נוסעת.",
    humSecret: "אור המנורה נוגע בנוסעת, והיא מזמזמת מנגינה רכה בלי לפקוח עיניים. כל הקרון מקשיב. (סוד)",
    suitcaseLocked: "מזוודה כבדה עם מנעול שלוש ספרות. הספרות כבר בקרון — על המושבים, לפי גיל.",
    suitcaseWrong: "המנעול משתעל ומתאפס. מהצעיר למבוגר — התמונות בקרון הנוסעים.",
    suitcaseOpen: "קליק-קליק-קליק! המזוודה נפתחת: מנורת כרטיסן, מפתח משולש, ומחט מצפן עטופה בבד.",
    suitcaseLoot: "מנורת הכרטיסן, המפתח המשולש ומחט המצפן בידכם. המנורה קרה — צריך להדליק אותה.",
    suitcaseEmpty: "המזוודה ריקה, אבל מריחה כמו נסיעות ארוכות ותה.",
    matches: "קופסת גפרורים עם ציור רכבת. בפנים גפרורים יבשים לגמרי.",
    lampLit: "הגפרור נדלק, והמנורה מתעוררת באור זהוב חם. אור כזה מגלה דברים שהחושך שומר.",
    lampNeedMatches: "המנורה צריכה גפרור. בפינת האוכל בדרך כלל יש.",
    handprints: "אור המנורה על דלת תא הכרטיסן מגלה טביעות ידיים זוהרות — ומנעול משולש בדיוק בצורת המפתח שבמזוודה!",
    conductorDoorLocked: "דלת תא הכרטיסן נעולה. יש עליה משהו שלא רואים בחושך רגיל.",
    conductorDoorNeedKey: "הטביעות זוהרות, והמנעול משולש. המפתח המשולש מהמזוודה יתאים בדיוק.",
    conductorOpen: "המפתח המשולש מסתובב בקליק עמוק. תא הכרטיסן נפתח: לוח תחנות, מפת קו, ושולחן מלא סודות קטנים.",
    conductorDesk: "על שולחן הכרטיסן: מספריים, עט כרטיסן, וכרטיס ישן בלי יעד — שעת יציאה 00:07. הכרטיס של סבא! היומן רשם את הרמז.",
    conductorDeskAgain: "השולחן כבר נבדק. לוח התחנות מחכה לסדר הנכון.",
    routeMap: "מפת קו חלקית: חמש תחנות מצוירות, בלי סדר. החלונות ברכבת זוכרים את הסדר.",
    routeHidden: "דרך הזכוכית, על מפת הקו מופיע קו סמוי בזהב וכתב ידו של סבא: ״הרכבת לא נוסעת למקום. היא נוסעת לרגע שבו צריך לחזור הביתה״. (סוד)",
    bell: "פעמון הכרטיסן מצלצל פעמיים, צלול וברור. מרחוק עונה לו שריקה חלשה.",
    stationEarly: "לוח התחנות כבוי. קודם צריך לפתוח את תא הכרטיסן כמו שצריך.",
    stationProgress: "אור תחנה נדלק וצליל חם נשמע. הסדר נכון עד כאן.",
    stationWrong: "האורות כבים בעדינות. לא זה הסדר — החלונות זוכרים, והיומן רשם כל תחנה שראיתם.",
    stationsDone: "חמשת האורות דולקים! הרכבת רועדת קלות, ובקרון המטען נשמע קליק של מנעול שמשתחרר.",
    crateLocked: "ארגז עץ קשור בחבלים עבים, ועליו מנעול מגנטי של לוח התחנות. קודם הסדר הנכון בתא הכרטיסן.",
    crateRopes: "המנעול שוחרר, אבל החבלים עדיין קושרים את הארגז. צריך משהו חד — על שולחן הכרטיסן היו מספריים.",
    crateCut: "המספריים חותכים את החבלים אחד אחד. בתוך הארגז, על קש: שעון תחנה קטן בלי מחוג דקות!",
    crateEmpty: "הארגז ריק. הקש עדיין שומר את צורת השעון.",
    clockNoNeedle: "שעון התחנה חסר מחוג דקות. מחט המצפן מהמזוודה בדיוק באורך הנכון.",
    needleFit: "מחט המצפן נכנסת כשעון דקות ומצביעה צפונה, כאילו היא יודעת לאן הבית. עכשיו לתושבת בקטר.",
    clockMountEarly: "תושבת ריקה בקטר, בצורת שעון תחנה. השעון מהארגז שייך לכאן.",
    clockPlaced: "שעון התחנה נכנס לתושבת. עכשיו לכוון אותו לשעת היציאה — הכרטיס אמר 00:07.",
    clockWrongTrain: "הרכבת רועדת ושותקת. לא זאת שעת היציאה שעל הכרטיס.",
    clockSet: "00:07! הרכבת רועדת, שורקת שריקה ארוכה, והבלמים נאנחים. עכשיו למשוך את ידית הבלם.",
    brakeEarly: "ידית הבלם תקועה לגמרי. הרכבת לא תזוז לפני שהזמן שלה יכוון.",
    brakePulled: "הבלם משתחרר בחריקה ארוכה! הרכבת מוכנה. נשאר רק הכרטיס — והיעד שייכתב ביד השומר.",
    brakeAgain: "הבלם משוחרר. הרכבת נושמת ומחכה לכרטיס.",
    gauges: "מדי הלחץ רוקדים לאט. אחד מהם מסומן בזהב: 00:07.",
    penWrite: "כותבים על הכרטיס ביד יציבה: ״הביתה״. המילה מתחממת על הנייר כאילו חיכתה שבע שנים.",
    penEarly: "הכרטיס עדיין לא מוכן ליעד. קודם שהרכבת תהיה מוכנה לנסוע.",
    momentEarly: "הכרטיסן מחכה, אבל הרכבת עדיין לא מוכנה. שעון התחנה והבלם קודם.",
    momentTruth: "הכרטיס נוחת ביד הכרטיסן... הוא פוקח עיניים, מחייך, ומחורר את הכרטיס בקליק מספק. ״הביתה. יעד טוב״.",
    sealGiven: "הכרטיסן מושיט את החותם השני. ״ומנורת הכרטיסן נשארת איתכם — במצפה הכוכבים יש כוכבים שרואים רק באור שלה״.",
    doorTrainLocked: "דלת הארכיון על הרציף, עם שני שקעים: הראשון מלא, השני מחכה לחותם השני.",
    doorTrainReady: "השקע השני בדיוק בצורת החותם שבידכם. בחרו את החותם ולחצו על הדלת.",
    stampStationFound: "בול תחנה ישן עם ציור רכבת! אחד משלושה. היומן רשם.",
    menuStand: "תפריט הלילה: מרק חם, תה, ועוגה של סבתא. מישהו כתב בשוליים: ״לשומר — על חשבון הבית״.",
    diningTable: "שולחן ערוך לשניים, תה חם קפוא בזמן. אחד הכיסאות מחכה למישהו שיחזור.",
    parcels: "חבילות עם כתובות ישנות. על אחת כתוב: ״לסבא אליהו, כשיָחזור״. היא קלה מאוד, כאילו בפנים רק זמן.",
    luggageTags: "תוויות מטען מכל התחנות. אחת מהן בצורת בול תחנה.",
    coalScuttle: "דלי פחמים, ובתוכו משהו מבריק שלא שייך לפחם.",
    goldenPunch: "מחורר כרטיסים מזהב, מוסתר בפחם. רק מי שמחפש באמת מוצא. (סוד אתגר)",
    windowBlurred: "בחלון רק גשם ואורות חולפים. משהו חסר כדי שהזיכרון יופיע — מושב נכון, למשל.",
    stationHome: "תחנה ראשונה: בית ילדות. אור חם, ריח עוגה, והד של צחוק. היומן רשם.",
    stationSchool: "תחנה שנייה: בית ספר בבוקר, תיק גדול מדי וחבר שמחכה בשער. היומן רשם.",
    stationMarket: "תחנה שלישית: שוק צבעוני, קולות וריח תבלינים, ויד קטנה אוחזת ביד גדולה. היומן רשם.",
    stationSeaside: "תחנה רביעית: חוף ים בשקיעה, גלים שרים, וצדף אחד בכיס. היומן רשם.",
    stationObservatory: "תחנה חמישית: גבעת מצפה הכוכבים בלילה, טלסקופ ענק וכוכב אחד שלא מופיע בשום מפה. היומן רשם.",
    noamWindow: "רגע — בחלון העגול עובר פיל חתיך עם משקפי שמש על אי מרחף, ומנופף בחדק! שעונית מעמידה פנים שזה רגיל. (סוד)",
    roundWindow: "חלון עגול אל הלילה. כוכבים, ירח, ואורות תחנות חולפים למרות שהרכבת עומדת.",
    completeText: "הכרטיסן ער, החותם השני במקומו, והשעון הגדול זז עוד דקה אחורה. בידכם מנורת הכרטיסן, הכרטיס של סבא בלי יעד, וכרטיס מחורר אחד שכתוב עליו ״הביתה״. בחלון האחרון: מצפה כוכבים על גבעה.",
    nextLockedEp3: "מצפה הכוכבים מחכה בפרק 3, שעדיין בבנייה. המנורה כבר בידכם." },
  journal: {
    trainStart: ["הרכבת של חצות", "״הרכבת יוצאת בחצות. אל תאחר״. כרטיס בלי יעד, יציאה 00:07, וזכוכית המגדלת של סבא בתיק."],
    ticketSeat: ["הכתב הסמוי", "על הכרטיס הריק: מושב 7 · יציאה 00:07 · היעד ייכתב ביד השומר."],
    station1: ["תחנה 1 · בית ילדות", "החלון במושב 7 הראה בית ילדות עם אור חם והד של צחוק."],
    station2: ["תחנה 2 · בית ספר", "מהרציף נראה בית ספר בבוקר וחבר שמחכה בשער."],
    station3: ["תחנה 3 · שוק", "מחלון פינת האוכל: שוק צבעוני ויד קטנה ביד גדולה."],
    station4: ["תחנה 4 · חוף הים", "מחלון המטען: חוף בשקיעה וצדף אחד בכיס."],
    station5: ["תחנה 5 · גבעת המצפה", "מחלון הקטר: מצפה כוכבים וכוכב שלא מופיע בשום מפה."],
    suitcaseCode: ["קוד המזוודה", "מושבי הנוסעים מהצעיר למבוגר: ילד בן 8 מושב 4, אישה בת 31 מושב 9, זקן בן 78 מושב 6. הקוד: 4-9-6."],
    handprints: ["טביעות ידיים", "אור המנורה גילה טביעות ידיים זוהרות ומנעול משולש על דלת תא הכרטיסן."],
    stationsOrder: ["סדר התחנות", "בית ילדות, בית ספר, שוק, חוף הים, גבעת המצפה — כמו שהחלונות הראו."],
    metaTicket: ["מסתורין סבא · הכרטיס", "הכרטיס של סבא בלי יעד, יציאה 00:07. הוא נסע ברכבת הזאת בליל ההיעלמות. הרכבת לא נוסעת למקום — היא נוסעת לרגע."],
    routeHidden: ["הקו הסמוי", "על מפת הקו בכתב ידו של סבא: ״היא נוסעת לרגע שבו צריך לחזור הביתה״."],
    stationStamps: ["בולי תחנות", "בולים עם ציור רכבת, אחד בכל פינה נסתרת של הקרון."],
    hum: ["הזמזום", "באור המנורה הנוסעת במושב 9 זמזמה מנגינה רכה בלי לפקוח עיניים."],
    noam: ["פיל בחלון", "פיל עם משקפי שמש עבר על אי מרחף בחלון העגול ונופף בחדק."],
    conductorAwake: ["הכרטיסן ער", "״הביתה. יעד טוב״. הוא חירר את הכרטיס ונתן את החותם השני ואת המנורה."],
    observatoryHook: ["המצפה", "בחלון האחרון נראה מצפה כוכבים על גבעה. המנורה תאיר שם כוכבים סמויים."] },
  ep2: {
    room: "פרק 2 · קרון הרכבת של חצות",
    startText: "הרכבת של חצות עומדת על רציף שאינו בשום מפה, וכל שעוניה על 00:07. הכרטיסן הקפוא מושיט יד לכרטיס, החלונות מראים זיכרונות, וסבא נסע כאן בליל ההיעלמות. זכוכית המגדלת שלו כבר בתיקכם.",
    start: "🚂 לעלות לרכבת של חצות",
    completeTitle: "החותם השני במקומו!",
    nextEp: "הפרק הבא: מצפה הכוכבים",
    clockTitle: "לכוון את שעון התחנה",
    clockText: "מחט המצפן היא מחוג הדקות. לאיזו שעה לכוון? הכרטיס והיומן זוכרים את שעת היציאה.",
    codeTitle: "מנעול המזוודה",
    codeText: "שלוש ספרות. הן כבר בקרון — מספרי המושבים של שלושת הנוסעים, מהצעיר למבוגר.",
    obj: ["", "הכרטיסן מחכה לכרטיס. חפשו בתיקים בקרון הנוסעים",
      "בחנּו את הכרטיס הריק בזכוכית המגדלת של סבא (שלבו אותם בתיק)",
      "שבו במושב שעל הכרטיס ובחנּו את החלון",
      "פתחו את המזוודה בקרון המטען: מושבי הנוסעים מהצעיר למבוגר",
      "קחו מהמזוודה מנורה ומפתח, הדליקו את המנורה ובחנּו את דלת תא הכרטיסן",
      "פתחו את תא הכרטיסן במפתח המשולש ובדקו את השולחן",
      "לחצו על לוח התחנות בסדר שהחלונות הראו (היומן רשם)",
      "חתכו את חבלי הארגז במספריים וקחו את שעון התחנה",
      "הרכיבו את מחט המצפן בשעון, כוונו ל־00:07 ומשכו את הבלם בקטר",
      "רגע האמת: כתבו יעד על הכרטיס והחזירו אותו לכרטיסן",
      "הכניסו את החותם השני לשקע בדלת הארכיון על הרציף"],
    intro: [
      ["תקציר", "בחדר השען שחררתם את המורה, מצאתם את החותם הראשון ותצלום של סבא צעיר: ״החותם הראשון הוא התחלה, לא סוף״. על הדלת הופיע פתק: ״הרכבת יוצאת בחצות. אל תאחר״."],
      ["הכרטיס", "כרטיס רכבת בלי יעד, שעת יציאה 00:07. וזכוכית המגדלת של סבא, עם הסרט הזהוב, עברה איתכם — היא מגלה כתב סמוי. גם אם התחלתם ישר כאן, היא בתיקכם."],
      ["הרציף", "רציף לילי כחול וזהוב, גשם על החלונות, ואורות תחנות חולפים בחוץ למרות שהרכבת עומדת. השעון על 00:07."],
      ["הכרטיסן", "כרטיסן קפוא מושיט יד לכרטיס, כאילו מחכה שבע שנים בלי להתעייף. שעונית כבר יושבת על מזוודה ומסתכלת עליכם."],
      ["קרון הרכבת של חצות", "הרכבת הזאת לא נוסעת למקומות. היא נוסעת לרגעים. סבא נסע בה בליל ההיעלמות — והכרטיס שלו עדיין כאן, בלי יעד."]],
    conductorTalk: [
      ["הכרטיסן", "״הביתה. יעד טוב. שבע שנים אני מחכה שמישהו יכתוב את זה״. הוא מחורר את הכרטיס בקליק מספק, והקרון כולו מתחמם."],
      ["הכרטיסן", "״סבא שלך נסע איתנו בלילה ההוא. לא אמר לאן. אמר רק: ׳הנכד יבין׳. קח את החותם השני, ואת המנורה — במצפה יש כוכבים שרואים רק באורה״."],
      ["שעונית", "מיאו. שעונית קופצת אל החלון האחרון. בחוץ, על גבעה, מצפה כוכבים וכוכב אחד בהיר מדי."]],
    ending: [
      ["החותם השני", "החותם השני נכנס לשקע בדלת הארכיון. שני שקעים מלאים, חמישה מחכים."],
      ["השעון הגדול", "השעון הגדול זז עוד דקה אחורה. תק. ואז שקט, וריח של גשם וכוכבים."],
      ["המצפה", "בחלון האחרון של הרכבת: מצפה כוכבים על גבעה, וטלסקופ מכוון לכוכב שאינו בשום מפה. המנורה בידכם כבר חמה."]],
    hints: {
      1: ["הכרטיסן מחכה לכרטיס. איפה נוסעים שומרים דברים?", "בקרון הנוסעים יש תיקים על המדף. חפשו בהם.", "קרון נוסעים ← תיקי הנוסעים ← כרטיס ריק."],
      2: ["הכרטיס ריק מדי. משהו מהפרק הקודם מגדיל כתב סמוי.", "שלבו בתיק את זכוכית המגדלת עם הכרטיס הריק.", "זכוכית מגדלת + כרטיס ריק = מושב 7, יציאה 00:07."],
      3: ["הכרטיס אמר מושב. שבו בו והסתכלו בחלון.", "מושב 7 בקרון הנוסעים, ליד החלון.", "לחצו על מושב 7 — החלון יראה את התחנה הראשונה."],
      4: ["הספרות כבר בקרון, על המושבים.", "שלושת הנוסעים הקפואים ותמונות הגיל שעל הקיר.", "מהצעיר למבוגר: מושב 4, מושב 9, מושב 6."],
      5: ["במזוודה יש אור ומפתח. האור מגלה מה שהחושך שומר.", "הדליקו את המנורה בגפרורים מפינת האוכל, ובחנּו איתה את דלת תא הכרטיסן.", "מנורה + גפרורים ← אור על דלת הכרטיסן ← טביעות ידיים."],
      6: ["המנעול משולש, והמפתח משולש.", "בחרו את המפתח המשולש מהתיק ולחצו על דלת תא הכרטיסן.", "מפתח משולש + דלת כרטיסן = התא נפתח. בדקו גם את השולחן."],
      7: ["החלונות הראו תחנות. היומן רשם את כולן.", "בית, בית ספר, שוק, חוף, מצפה — כמו שהחלונות הראו.", "לחצו בלוח: בית ילדות, בית ספר, שוק, חוף הים, גבעת המצפה."],
      8: ["בקרון המטען משהו קשור מחכה למספריים.", "המספריים על שולחן הכרטיסן. בחרו אותם ולחצו על הארגז.", "מספריים + ארגז חבלים = שעון תחנה בלי מחוג."],
      9: ["מחוג הדקות הוא מחט, ושעת היציאה על הכרטיס.", "שלבו מחט מצפן עם שעון התחנה, שימו בתושבת בקטר וכוונו.", "מחט + שעון ← תושבת בקטר ← 00:07 ← ידית הבלם."],
      10: ["היעד ייכתב ביד השומר. מה היעד האמיתי?", "כתבו על הכרטיס בעט הכרטיסן, והחזירו אותו ליד המושטת.", "עט + כרטיס = ״הביתה״. אז לכרטיסן על הרציף."],
      11: ["החותם שייך לדלת, כמו בפרק הקודם.", "בחרו את החותם השני מהתיק ולחצו על דלת הארכיון על הרציף.", "חותם שני + דלת הארכיון = סוף הפרק."] } }
},
en: {
  zones: { platform: "Platform & archive door", carriage: "Passenger carriage", conductor: "Conductor cabin",
    luggage: "Luggage car", dining: "Dining corner", engine: "Engine & brake" },
  hs: { platformSign: "Platform sign", platformClock: "Platform clock", conductorFigure: "The frozen conductor",
    conductorHand: "The conductor's outstretched hand", archiveDoorTrain: "Archive door",
    bench: "Platform bench", carriageWindow: "Seat window", agePhotos: "Passenger photos",
    bags: "Passengers' bags", passengerBoy: "Frozen boy · seat 4", passengerWoman: "Frozen woman · seat 9",
    passengerOld: "Frozen elder · seat 6", seat7: "Seat 7", otherSeats: "Other seats",
    conductorDoor: "Conductor cabin door", stationBoard: "Station board",
    stationBtnHome: "Station: childhood home 🏠", stationBtnSchool: "Station: school 🎒",
    stationBtnMarket: "Station: market 🧺", stationBtnSeaside: "Station: seaside 🌊",
    stationBtnObservatory: "Station: observatory hill 🔭", routeMap: "Route map",
    conductorDesk: "Conductor's desk", conductorBell: "Conductor's bell",
    luggageWindow: "Luggage window", suitcase: "Locked suitcase", crate: "Roped crate",
    luggageTags: "Luggage tags", parcels: "Old parcels",
    diningWindow: "Dining window", roundWindow: "Round window", menuStand: "Night menu",
    diningTable: "Dining table", matchesBox: "Matchbox",
    engineWindow: "Engine window", gauges: "Pressure gauges", brakeLever: "Brake lever",
    clockMount: "Station clock mount", coalScuttle: "Coal scuttle" },
  items: { blankTicket: "Blank ticket", homeTicket: "Ticket: Home", grandfatherTicket: "Grandfather's ticket",
    conductorLamp: "Conductor lantern", litLamp: "Lit conductor lantern", triangleKey: "Triangle key",
    compassNeedle: "Compass needle", scissors: "Scissors", stationClock: "Station clock, no hand",
    stationClockReady: "Station clock with needle", pen: "Conductor's pen", matches: "Matches",
    seal2: "The second seal", goldenPunch: "Golden punch" },
  cap: { clack: "[train wheel clacks]", whistle: "[engine whistle]", brakes: "[brake squeal]",
    bell: "[conductor's bell]", punch: "[ticket punch]", suitcase: "[suitcase lock]",
    hum: "[passenger humming]", station: "[station chime]" },
  msg: {
    conductorFrozen: "The conductor is frozen mid-step, hand outstretched for a ticket. He has waited seven years, and his smile is still patient.",
    conductorHandEarly: "The hand waits for a ticket. First find one — the bags in the passenger carriage know something.",
    platformClock: "The platform clock stands at 00:07. Beneath it, a small sign: \"The train travels to moments, not places.\"",
    bench: "On the bench, a newspaper from seven years ago. Headline: \"Every clock in the city stopped for one minute.\" Someone circled the date.",
    bagsSearch: "Searching the bags... a scarf, a book, an apple frozen in time — and a completely blank train ticket. No destination, no name. Strange.",
    bagsAgain: "The bags are already searched. Shaonit sleeps on one as if it were hers.",
    ticketBlank: "The ticket is completely blank. But the paper feels too thick, as if something is written inside it.",
    ticketRead: "Through Grandfather's magnifying glass, hidden writing appears: \"Seat 7 · departs 00:07 · destination to be written by the keeper's hand.\" The journal recorded it.",
    ticketReadAgain: "Hidden writing: seat 7, departs 00:07, destination to be written by the keeper.",
    seatEarly: "Seat 7 by the window. But where to? The ticket has not said its piece yet.",
    seatSat: "You sit in seat 7... and the window wakes! First station: a childhood home with warm light, and an echo of children's laughter. The journal recorded the station.",
    seatAgain: "From this seat the windows show memories. First station: the childhood home.",
    otherSeats: "Not your seat. Each seat has a small gold number, and Shaonit is looking at seat 7.",
    agePhotos: "Three photos on the wall: a boy of 8 in seat 4, a woman of 31 in seat 9, an elder of 78 in seat 6. Beneath: \"Young to old, as time goes.\" The journal recorded it.",
    passengerBoy: "A boy of 8, seat 4, frozen mid-grin with a missing tooth. In his hand, a ticket drawn in pencil.",
    passengerWoman: "A woman of 31, seat 9, eyes closed, book open. She is almost humming something.",
    passengerOld: "An elder of 78, seat 6, walking stick and knitted scarf. He looks like someone who knows where the train goes.",
    humSecret: "Lantern light touches the passenger, and she hums a soft tune without opening her eyes. The whole carriage listens. (secret)",
    suitcaseLocked: "A heavy suitcase with a three-digit lock. The digits are already in the carriage — on the seats, by age.",
    suitcaseWrong: "The lock coughs and resets. Young to old — the photos in the passenger carriage.",
    suitcaseOpen: "Click-click-click! The suitcase opens: a conductor lantern, a triangle key, and a compass needle wrapped in cloth.",
    suitcaseLoot: "The lantern, triangle key and compass needle are yours. The lantern is cold — it needs lighting.",
    suitcaseEmpty: "The suitcase is empty, but smells of long journeys and tea.",
    matches: "A matchbox with a train drawing. Inside, perfectly dry matches.",
    lampLit: "The match flares, and the lantern wakes in warm golden light. Light like this reveals what darkness keeps.",
    lampNeedMatches: "The lantern needs a match. The dining corner usually has some.",
    handprints: "Lantern light on the conductor cabin door reveals glowing handprints — and a triangle lock exactly the shape of the suitcase key!",
    conductorDoorLocked: "The conductor cabin door is locked. There is something on it you cannot see in ordinary darkness.",
    conductorDoorNeedKey: "The handprints glow, and the lock is triangular. The triangle key from the suitcase fits exactly.",
    conductorOpen: "The triangle key turns with a deep click. The conductor cabin opens: a station board, a route map, and a desk full of small secrets.",
    conductorDesk: "On the conductor's desk: scissors, a conductor's pen, and an old ticket with no destination — departing 00:07. Grandfather's ticket! The journal recorded the clue.",
    conductorDeskAgain: "The desk is already checked. The station board waits for the right order.",
    routeMap: "A partial route map: five stations drawn, no order. The train windows remember the order.",
    routeHidden: "Through the glass, a hidden gold line appears on the route map, in Grandfather's hand: \"The train does not travel to a place. It travels to the moment you must come home.\" (secret)",
    bell: "The conductor's bell rings twice, clear and bright. Far away, a faint whistle answers.",
    stationEarly: "The station board is dark. First open the conductor cabin properly.",
    stationProgress: "A station light kindles with a warm chime. The order is right so far.",
    stationWrong: "The lights go out gently. Not that order — the windows remember, and the journal recorded every station you saw.",
    stationsDone: "All five lights burn! The train trembles, and in the luggage car a lock clicks open.",
    crateLocked: "A wooden crate tied with thick ropes, with a magnetic lock from the station board. First the right order in the conductor cabin.",
    crateRopes: "The lock released, but ropes still bind the crate. Something sharp is needed — there were scissors on the conductor's desk.",
    crateCut: "The scissors cut the ropes one by one. Inside the crate, on straw: a small station clock with no minute hand!",
    crateEmpty: "The crate is empty. The straw still keeps the clock's shape.",
    clockNoNeedle: "The station clock has no minute hand. The compass needle from the suitcase is exactly the right length.",
    needleFit: "The compass needle clicks in as a minute hand and points north, as if it knows where home is. Now to the mount in the engine.",
    clockMountEarly: "An empty mount in the engine, shaped like a station clock. The crate clock belongs here.",
    clockPlaced: "The station clock settles into its mount. Now set it to departure time — the ticket said 00:07.",
    clockWrongTrain: "The train trembles and falls silent. That is not the departure time on the ticket.",
    clockSet: "00:07! The train trembles, whistles long, and the brakes sigh. Now pull the brake lever.",
    brakeEarly: "The brake lever is completely stuck. The train will not move before its time is set.",
    brakePulled: "The brake releases with a long squeal! The train is ready. Only the ticket remains — and the destination to be written by the keeper.",
    brakeAgain: "The brake is released. The train breathes and waits for the ticket.",
    gauges: "The pressure gauges dance slowly. One is marked in gold: 00:07.",
    penWrite: "You write on the ticket with a steady hand: \"Home.\" The word warms on the paper as if it waited seven years.",
    penEarly: "The ticket is not ready for a destination yet. First the train must be ready to travel.",
    momentEarly: "The conductor waits, but the train is not ready yet. Station clock and brake first.",
    momentTruth: "The ticket lands in the conductor's hand... he opens his eyes, smiles, and punches it with a satisfying click. \"Home. A good destination.\"",
    sealGiven: "The conductor holds out the second seal. \"And the lantern stays with you — at the observatory there are stars seen only by its light.\"",
    doorTrainLocked: "The archive door on the platform, with two sockets: the first full, the second waiting for the second seal.",
    doorTrainReady: "The second socket is exactly your seal's shape. Select the seal and tap the door.",
    stampStationFound: "An old station stamp with a train drawing! One of three. The journal recorded it.",
    menuStand: "The night menu: hot soup, tea, and grandmother's cake. Someone wrote in the margin: \"For the keeper — on the house.\"",
    diningTable: "A table set for two, hot tea frozen in time. One chair waits for someone to return.",
    parcels: "Parcels with old addresses. One says: \"For Grandfather Eliyahu, when he returns.\" It is very light, as if only time is inside.",
    luggageTags: "Luggage tags from every station. One is shaped like a station stamp.",
    coalScuttle: "A coal scuttle, and inside it something shiny that does not belong to coal.",
    goldenPunch: "A golden ticket punch, hidden in the coal. Only real searchers find it. (challenge secret)",
    windowBlurred: "Only rain and passing lights in the window. Something is missing for the memory to appear — the right seat, perhaps.",
    stationHome: "First station: childhood home. Warm light, smell of cake, an echo of laughter. The journal recorded it.",
    stationSchool: "Second station: school in the morning, an oversized bag and a friend waiting at the gate. The journal recorded it.",
    stationMarket: "Third station: a colorful market, voices and spice smells, and a small hand holding a big one. The journal recorded it.",
    stationSeaside: "Fourth station: seaside at sunset, singing waves, and one shell in a pocket. The journal recorded it.",
    stationObservatory: "Fifth station: observatory hill at night, a huge telescope and one star on no map at all. The journal recorded it.",
    noamWindow: "Wait — in the round window, a handsome elephant with sunglasses passes on a floating island, waving his trunk! Shaonit pretends this is normal. (secret)",
    roundWindow: "A round window onto the night. Stars, moon, and station lights passing although the train stands still.",
    completeText: "The conductor is awake, the second seal is in place, and the big clock moved another minute backward. In your hands: the conductor lantern, Grandfather's ticket with no destination, and one punched ticket that says \"Home.\" In the last window: an observatory on a hill.",
    nextLockedEp3: "The observatory waits in episode 3, still being built. The lantern is already in your hands." },
  journal: {
    trainStart: ["The midnight train", "\"The train leaves at midnight. Do not be late.\" A ticket with no destination, departing 00:07, and Grandfather's magnifying glass in your bag."],
    ticketSeat: ["The hidden writing", "On the blank ticket: seat 7 · departs 00:07 · destination to be written by the keeper's hand."],
    station1: ["Station 1 · Childhood home", "The seat 7 window showed a childhood home with warm light and an echo of laughter."],
    station2: ["Station 2 · School", "From the platform, a morning school and a friend waiting at the gate."],
    station3: ["Station 3 · Market", "From the dining window: a colorful market, a small hand in a big one."],
    station4: ["Station 4 · Seaside", "From the luggage window: a sunset shore and one shell in a pocket."],
    station5: ["Station 5 · Observatory hill", "From the engine window: an observatory and a star on no map."],
    suitcaseCode: ["The suitcase code", "Passenger seats young to old: boy of 8 seat 4, woman of 31 seat 9, elder of 78 seat 6. Code: 4-9-6."],
    handprints: ["Handprints", "Lantern light revealed glowing handprints and a triangle lock on the conductor cabin door."],
    stationsOrder: ["Station order", "Childhood home, school, market, seaside, observatory hill — as the windows showed."],
    metaTicket: ["Grandfather mystery · the ticket", "Grandfather's ticket has no destination, departing 00:07. He rode this train the night he vanished. The train travels not to a place — to a moment."],
    routeHidden: ["The hidden line", "On the route map in Grandfather's hand: \"It travels to the moment you must come home.\""],
    stationStamps: ["Station stamps", "Stamps with a train drawing, one in each hidden corner of the car."],
    hum: ["The humming", "By lantern light the passenger in seat 9 hummed a soft tune without opening her eyes."],
    noam: ["An elephant in the window", "An elephant with sunglasses passed on a floating island in the round window and waved his trunk."],
    conductorAwake: ["The conductor awake", "\"Home. A good destination.\" He punched the ticket and gave the second seal and the lantern."],
    observatoryHook: ["The observatory", "In the last window, an observatory on a hill. The lantern will reveal hidden stars there."] },
  ep2: {
    room: "Episode 2 · The Midnight Train Car",
    startText: "The midnight train stands at a platform on no map, and all its clocks read 00:07. The frozen conductor holds out his hand for a ticket, the windows show memories, and Grandfather rode here the night he vanished. His magnifying glass is already in your bag.",
    start: "🚂 Board the midnight train",
    completeTitle: "The second seal is in place!",
    nextEp: "Next episode: The Observatory",
    clockTitle: "Set the station clock",
    clockText: "The compass needle is the minute hand. What time? The ticket and journal remember the departure.",
    codeTitle: "The suitcase lock",
    codeText: "Three digits. They are already in the carriage — the three passengers' seat numbers, young to old.",
    obj: ["", "The conductor waits for a ticket. Search the bags in the passenger carriage",
      "Examine the blank ticket with Grandfather's magnifying glass (combine them in your bag)",
      "Sit in the seat on the ticket and examine the window",
      "Open the suitcase in the luggage car: passenger seats, young to old",
      "Take the lantern and key from the suitcase, light the lantern, examine the conductor cabin door",
      "Open the conductor cabin with the triangle key and check the desk",
      "Press the station board in the order the windows showed (the journal recorded it)",
      "Cut the crate ropes with the scissors and take the station clock",
      "Fit the compass needle into the clock, set 00:07, and pull the brake in the engine",
      "The moment of truth: write a destination on the ticket and return it to the conductor",
      "Place the second seal into the archive door socket on the platform"],
    intro: [
      ["Recap", "In the clockmaker's room you released the teacher and found the first seal and a photograph of young Grandfather: \"The first seal is a beginning, not an end.\" On the door appeared a note: \"The train leaves at midnight. Do not be late.\""],
      ["The ticket", "A train ticket with no destination, departing 00:07. And Grandfather's magnifying glass, with its gold ribbon, travels with you — it reveals hidden writing. Even if you started right here, it is in your bag."],
      ["The platform", "A blue-and-gold night platform, rain on the windows, and station lights passing outside although the train stands still. The clock reads 00:07."],
      ["The conductor", "A frozen conductor holds out his hand for a ticket, as if waiting seven years without tiring. Shaonit already sits on a suitcase, watching you."],
      ["The midnight train car", "This train does not travel to places. It travels to moments. Grandfather rode it the night he vanished — and his ticket is still here, with no destination."]],
    conductorTalk: [
      ["The conductor", "\"Home. A good destination. Seven years I have waited for someone to write that.\" He punches the ticket with a satisfying click, and the whole car warms."],
      ["The conductor", "\"Your grandfather rode with us that night. He did not say where. Only: 'The grandchild will understand.' Take the second seal, and the lantern — at the observatory there are stars seen only by its light.\""],
      ["Shaonit", "Meow. Shaonit leaps to the last window. Outside, on a hill, an observatory and one star that is far too bright."]],
    ending: [
      ["The second seal", "The second seal settles into the archive door socket. Two sockets full, five waiting."],
      ["The big clock", "The big clock moves another minute backward. Tick. Then quiet, and the smell of rain and stars."],
      ["The observatory", "In the train's last window: an observatory on a hill, and a telescope aimed at a star on no map. The lantern in your hands is already warm."]],
    hints: {
      1: ["The conductor waits for a ticket. Where do passengers keep things?", "In the passenger carriage there are bags on the rack. Search them.", "Passenger carriage → passengers' bags → blank ticket."],
      2: ["The ticket is too blank. Something from the last episode reveals hidden writing.", "Combine the magnifying glass with the blank ticket in your bag.", "Magnifying glass + blank ticket = seat 7, departs 00:07."],
      3: ["The ticket named a seat. Sit in it and look out the window.", "Seat 7 in the passenger carriage, by the window.", "Tap seat 7 — the window shows the first station."],
      4: ["The digits are already in the carriage, on the seats.", "The three frozen passengers and the age photos on the wall.", "Young to old: seat 4, seat 9, seat 6."],
      5: ["In the suitcase: light and a key. Light reveals what darkness keeps.", "Light the lantern with matches from the dining corner, then examine the conductor cabin door with it.", "Lantern + matches → light on the cabin door → handprints."],
      6: ["The lock is triangular, and so is the key.", "Select the triangle key in your bag and tap the conductor cabin door.", "Triangle key + cabin door = cabin opens. Check the desk too."],
      7: ["The windows showed stations. The journal recorded them all.", "Home, school, market, seaside, observatory — as the windows showed.", "Press: childhood home, school, market, seaside, observatory hill."],
      8: ["In the luggage car something tied waits for scissors.", "The scissors are on the conductor's desk. Select them and tap the crate.", "Scissors + roped crate = station clock with no hand."],
      9: ["The minute hand is a needle, and the departure time is on the ticket.", "Combine the compass needle with the station clock, mount it in the engine, set it.", "Needle + clock → engine mount → 00:07 → brake lever."],
      10: ["The destination is written by the keeper. What is the true destination?", "Write on the ticket with the conductor's pen, and return it to the outstretched hand.", "Pen + ticket = \"Home.\" Then to the conductor on the platform."],
      11: ["The seal belongs to the door, as in the last episode.", "Select the second seal in your bag and tap the archive door on the platform.", "Second seal + archive door = end of episode."] } }
}};
["he", "en"].forEach(function (lang) {
  var src = EP2_TEXT[lang], dst = T[lang];
  ["zones", "hs", "items", "cap"].forEach(function (k) {
    Object.keys(src[k]).forEach(function (id) { dst[k][id] = src[k][id]; });
  });
  Object.keys(src.msg).forEach(function (id) { dst.msg[id] = src.msg[id]; });
  Object.keys(src.journal).forEach(function (id) { dst.journalData[id] = src.journal[id]; });
  dst.ep2 = src.ep2;
});

/* ================= episode 3 texts (merged into T) ================= */
var EP3_TEXT = {
he: {
  zones: { telescope: "הטלסקופ והכיפה", maps: "שולחן המפות", lenses: "מדפי העדשות",
    globe: "גלובוס השמיים", balcony: "המרפסת והירח", lensDoor: "דלת העדשות" },
  hs: { domeSlit: "חריץ הכיפה", aimNorth: "כוונת צפון", aimEast: "כוונת מזרח",
    aimWest: "כוונת מערב", telescopeMain: "הטלסקופ הגדול",
    telescopeEyepiece: "עינית הטלסקופ", telescopeMount: "תושבת העדשה",
    shaonitTelescope: "שעונית על הטלסקופ", astronomer: "האסטרונומית הקפואה",
    astronomerHand: "ידה המושטת של האסטרונומית", starMap: "מפת השמיים",
    constellationChart: "לוח קבוצות הכוכבים", mapCabinet: "ארון המפות",
    mapTable: "שולחן המפות", letterDrawer: "מגירה עם מנעול אותיות",
    journalOnDesk: "יומן האסטרונומית", lanternHook: "וו המנורה",
    lensRoundShelf: "עדשה עגולה ●", lensSquareShelf: "עדשה מרובעת ■",
    lensTriangleShelf: "עדשה משולשת ▲", lensNotes: "פתקי העדשות",
    polishingBench: "שולחן הליטוש", lensCabinet: "ארון העדשות הקטנות",
    skyGlobe: "גלובוס השמיים", ringNorth: "טבעת צפון", ringEast: "טבעת מזרח",
    ringWest: "טבעת מערב", globeCore: "לב הגלובוס", globeBase: "בסיס הגלובוס",
    starAtlas: "אטלס הכוכבים", moonView: "הירח מעל הגגות",
    elephantSky: "שמי המרפסת", mirror: "המראה הגדולה",
    balconyRail: "מעקה המרפסת", windChime: "פעמוני הרוח", cityView: "העיר למטה",
    doorInscription: "כתובת הדלת", lensSlot1: "עדשת דלת ראשונה",
    lensSlot2: "עדשת דלת שנייה", lensSlot3: "עדשת דלת שלישית",
    beamPrism: "מנסרת הקרן", lensDoorMain: "מנגנון דלת העדשות",
    archiveDoorObs: "דלת הארכיון" },
  items: { lensRound: "עדשה עגולה", lensSquare: "עדשה מרובעת",
    lensTriangle: "עדשה משולשת", starKey: "מפתח כוכב",
    astroJournal: "יומן האסטרונומית", cloth: "מטלית רכה",
    seal3: "החותם השלישי", starLens: "עדשת כוכב", silverComet: "שביט כסף" },
  cap: { dome: "[חריץ כיפה נפתח לאט]", star: "[צליל כוכב צלול]",
    beam: "[קרן ירח מזמזמת]", lens: "[קליק עדשה]", mirror: "[מראה מתנקה]",
    comet: "[שביט כסף מצלצל]" },
  msg: {
    domeSlit: "חריץ הכיפה פתוח בדיוק לכיוון כוכב אחד בהיר מדי. מישהו כיוון את כל המצפה אליו, ועצר באמצע.",
    telescopeBlurry: "מביטים בעינית... השמיים מטושטשים כמו ציור במים. בתושבת העדשה יש שקע עגול ריק — חסרה עדשה. היומן רשם.",
    telescopeSharp: "עכשיו השמיים חדים! אלפי כוכבים, וכוכב אחד חדש שבהיר מכולם. הוא לא מופיע בשום מפה.",
    telescopeMain: "טלסקופ ענק מברזל וכסף, מכוון דרך חריץ הכיפה. על הצינור חרוט: ״למי שמביט בסבלנות״.",
    mountEmpty: "תושבת העדשה ריקה. השקע עגול לגמרי, כמו טבעת. עדשה בצורה אחרת לא תיכנס.",
    mountFull: "העדשה העגולה יושבת בתושבת כאילו נולדה שם. הטלסקופ מוכן להביט.",
    lensWrongShape: "העדשה לא נכנסת. השקע עגול, והצורה הזאת לא. שעונית מסתכלת עליכם כאילו אמרה מראש.",
    lensInstalled: "קליק רך! העדשה העגולה נכנסת בדיוק. דרך העינית השמיים מתחדדים בבת אחת — כוכבים, ערפיליות, וכוכב חדש אחד. היומן רשם.",
    lensTaken: "לקחתם את העדשה מהמדף. היא קרה וכבדה, ומחזירה את אור המנורות.",
    lensAlready: "המדף הזה כבר נבדק. העדשה אצלכם או בטלסקופ.",
    lensNotes: "פתקים בכתב יד מסודר: ״עגולה לטלסקופ הגדול. מרובעת למצלמה. משולשת — לא לגעת, היא של סבא אליהו״.",
    polishingBench: "שולחן ליטוש עם אבק כוכבים אמיתי? לא, אבק זכוכית. ובצד, טביעת אצבע אחת בזהב.",
    lensCabinet: "ארון עדשות קטנות, כל אחת עטופה בנייר עם שם של כוכב.",
    silverComet: "מאחורי העדשות הקטנות, שביט כסף קטן עם זנב מצלצל. רק מי שמחפש באמת מוצא. (סוד אתגר)",
    starMapMissing: "מפת שמיים ענקית, מצוירת ביד. שלושה כוכבים חסרים בה — שלושה חורים קטנים בצורת כוכב. בצד, שלוש קבוצות כוכבים מוזהבות וממוספרות: 1 Lyra, 2 Aquila, 3 Cygnus. היומן רשם את ראשי התיבות.",
    starMapMarks: "אור מנורת הכרטיסן נוגע במפה, וסימונים סמויים זוהרים בזהב: שלושה אזורים — צפון, מזרח, מערב — ובכל אחד כוכב חסר מחכה. היומן רשם.",
    starMapAgain: "הסימונים הסמויים עדיין זוהרים: צפון, מזרח, מערב. שלושה כוכבים חסרים, שלושה צלילים, שלושה מספרים.",
    mapNeedLantern: "המפה חשוכה מדי בחלקים. אור מיוחד מהפרק הקודם יכול לגלות כאן סימונים סמויים.",
    constellationChart: "לוח קבוצות כוכבים: דוב, צייד, ברבור... וקבוצה אחת שצוירה בעיפרון ולא נמחקה: פיל קטן עם משקפי שמש?",
    mapCabinet: "ארון מפות מגולגלות, כל אחת עם תאריך. המפה האחרונה מהלילה שבו סבא נעלם.",
    mapTable: "שולחן מפות רחב, סרגלים, מחוגה, וכוס תה קפואה בזמן ליד היומן.",
    lanternHook: "וו ריק למנורה. המנורה שלכם כבר דולקת בתיק, חמה ומוכנה.",
    aimEarlyLens: "מכוונים את הטלסקופ... אבל בלי עדשה הכול מטושטש. קודם העדשה הנכונה מהמדף.",
    aimEarlyMap: "לאן לכוון? המפה צריכה לומר. שלושה כוכבים חסרים בה, ומשהו סמוי מחכה לאור המנורה.",
    starFoundNorth: "בצפון, כוכב זהב ★ מצלצל בצליל צלול, והמספר 3 נרשם ביומן. צבע זהב, צורת כוכב, מספר שלוש.",
    starFoundEast: "במזרח, כוכב כחול ● מצלצל בצליל עמוק, והמספר 7 נרשם ביומן. צבע כחול, צורת עיגול, מספר שבע.",
    starFoundWest: "במערב, כוכב ורוד ▲ מצלצל בצליל חם, והמספר 5 נרשם ביומן. צבע ורוד, צורת משולש, מספר חמש.",
    starAgain: "הכוכב הזה כבר נרשם ביומן, עם הצבע, הצורה והמספר שלו.",
    starsDone: "שלושת הכוכבים החסרים נמצאו וצלצלו! היומן רשם: צפון 3 זהב ★, מזרח 7 כחול ●, מערב 5 ורוד ▲.",
    globeEarly: "גלובוס שמיים עם שלוש טבעות ממוספרות. בלי שלושת המספרים מהכוכבים, הטבעות לא יודעות לאן להסתובב.",
    ringTurn: "הטבעת מסתובבת בקליק כסוף. המספר עכשיו",
    globeWrong: "לב הגלובוס משתעל בעדינות ולא נפתח. המספרים ביומן, לפי סדר האזורים: צפון, מזרח, מערב.",
    globeOpen: "שלוש הטבעות נעצרות ביחד — 3, 7, 5 — ולב הגלובוס נפתח! בפנים, על קטיפה סגולה, מפתח כוכב מזהב. היומן רשם.",
    globeEmpty: "לב הגלובוס פתוח וריק. מפתח הכוכב כבר אצלכם.",
    globeBase: "בסיס עץ כהה עם חריטות של כוכבים. מישהו חרט כאן ראשי תיבות קטנים.",
    globeInitials: "דרך זכוכית המגדלת, בבסיס הגלובוס חרוט בכתב ידו של סבא: ״א.א. — חישבתי. שלושה ימים. אל תפחדו״. (סוד)",
    starAtlas: "אטלס כוכבים כבד. בעמוד האחרון מישהו כתב: ״הכוכב החדש מתקרב. הוא לא בא להרוס. הוא בא להיפגש״.",
    letterDrawerLocked: "מגירת שולחן המפות נעולה במנעול שלוש אותיות. האותיות הן ראשי התיבות של קבוצות הכוכבים המוזהבות במפה, לפי המספרים.",
    letterWrong: "המנעול מצלצל ומתאפס. שלוש הקבוצות המוזהבות במפה, לפי הסדר 1, 2, 3 — היומן רשם אותן.",
    letterOpen: "L-A-C! המגירה נפתחת: יומן האסטרונומית, מטלית רכה, וריח של נייר ישן וכוכבים. היומן רשם.",
    drawerAgain: "המגירה פתוחה. היומן והמטלית כבר אצלכם.",
    journalEarly: "היומן נעול במגירה עם מנעול האותיות. קודם המפה והקבוצות המוזהבות.",
    calcRead: "ביומן האסטרונומית, בין חישובי כוכבים, כתב ידו של סבא: מעגלים, מספרים, ותאריך מוקף בעיגול זהב. זה ליל הנעילה — בעוד שלושה ימים. השעון הגדול לא סופר לסוף. הוא סופר למפגש. היומן רשם את הרמז.",
    calcAgain: "החישוב של סבא: ליל הנעילה בעוד שלושה ימים. הכוכב החדש מתקרב, והשעון הגדול סופר למפגש, לא לסוף.",
    mirrorCovered: "מראה גדולה במרפסת, מכוסה באבק של שבע שנים. מתחת לאבק היא בדיוק בזווית לאור הירח.",
    mirrorNeedCloth: "האבק עבה מדי לידיים. מטלית רכה ממגירת המפות תעשה את העבודה.",
    mirrorCleaned: "מנקים את המראה במטלית, והיא מתעוררת כמו אגם כסף. עכשיו לכוון אותה לאור הירח — לחצו עליה שוב ושוב עד שהקרן תיפול על דלת העדשות.",
    mirrorAimSky: "המראה מכוונת לשמיים. קרן הירח בורחת למעלה, בין הכוכבים.",
    mirrorAimWall: "המראה מכוונת לקיר. קרן הירח נופלת על האבנים ומתפזרת.",
    mirrorAimDoor: "המראה נעצרת בדיוק בזווית הנכונה! קרן ירח כסופה נופלת ישר על דלת העדשות, והעדשות הצבעוניות בה מתחילות לזהור. היומן רשם.",
    mirrorAgain: "קרן הירח עדיין נופלת בדיוק על דלת העדשות. יפה כמו ציור.",
    moonView: "ירח מלא מעל גגות העיר. האור שלו קר, כסוף, ומחכה למראה נקייה.",
    balconyRail: "מעקה אבן קר, ועליו חריטות של תאריכים. האחרון מלפני שבע שנים.",
    elephantSky: "בשמי המרפסת, הכוכבים מסתדרים... רגע. זאת קבוצת כוכבים בצורת פיל, עם משקפי שמש מכוכבים! שעונית מעמידה פנים שזה רגיל. (סוד)",
    elephantEarly: "שמי המרפסת מלאים כוכבים. משהו שם כמעט מסתדר לצורה מוכרת, אבל עוד לא.",
    windChime: "פעמוני רוח כסופים מצלצלים מנגינה קטנה של כוכבים. כתובית: גם הרוח שרה כאן.",
    cityView: "העיר למטה ישנה, חלונות חמים אחד אחד. איפשהו שם בית ילדות אחד מחכה.",
    doorInscription: "על דלת העדשות חרוט: ״שלושה צבעים, שלוש צורות, כמו שהכוכבים שרו: צפון, מזרח, מערב״. לחצו על כל עדשה כדי להחליף צבע וצורה.",
    slotTurn: "העדשה מסתובבת בקליק. עכשיו היא",
    doorNeedBeam: "דלת העדשות חשוכה. בלי קרן ירח מהמרפסת, העדשות לא יודעות מה לעשות.",
    doorWrong: "הקרן נשברת לצבעים לא נכונים ומתפזרת. היומן זוכר את צבעי הכוכבים: צפון, מזרח, מערב — עם הצורות.",
    doorOpen: "זהב ★, כחול ●, ורוד ▲ — הקרן נשברת לשלושה צבעים בדיוק, והמנעול נפתח בקליק של כוכב! דלת העדשות פתוחה. היומן רשם.",
    doorAgain: "דלת העדשות פתוחה, והקרן עדיין רוקדת בה בשלושה צבעים.",
    beamPrism: "מנסרה גדולה על כן כסף. קרן הירח עוברת בה ומתפצלת לצבעי הכוכבים.",
    archiveDoorLocked: "דלת הארכיון עם שלושה שקעים: שניים מלאים, השלישי מחכה לחותם השלישי.",
    archiveDoorReady: "השקע השלישי בדיוק בצורת החותם שבידכם. בחרו את החותם ולחצו על הדלת.",
    astronomerFrozen: "אסטרונומית צעירה קפואה באמצע צחוק, יד אחת מושטת למפתח, עיניים על הכוכב החדש. היא גילתה אותו ראשונה.",
    astronomerHandEarly: "היד מושטת ומחכה למפתח כוכב. קודם הגלובוס, הטבעות והמספרים.",
    keyEarlyDoor: "מפתח הכוכב חם ביד, אבל דלת העדשות עדיין סגורה. הרגע הקפוא לא שלם בלי קרן הירח והעדשות הצבעוניות.",
    keyGiven: "מפתח הכוכב נוחת ביד האסטרונומית. עכשיו לכוון את הטלסקופ לכוכב החדש — לחצו על העינית.",
    aimNewStarEarly: "הכוכב החדש בהיר בעינית, אבל יד האסטרונומית עדיין ריקה. מפתח הכוכב קודם.",
    momentTruth: "הטלסקופ מתכוון לכוכב החדש... והזמן חוזר! האסטרונומית צוחקת, רושמת ביומן שם לכוכב: ״כוכב השומר״, ומושיטה את החותם השלישי ועדשת כוכב קטנה.",
    sealGiven: "החותם השלישי ועדשת הכוכב אצלכם. העדשה תגלה ציורים סמויים בחדר הילדים.",
    catTelescope: "שעונית ישנה על צינור הטלסקופ, עין אחת זהובה ואחת כחולה, כאילו היא שומרת על הכוכבים בעצמה. (סוד)",
    stampStarFound: "בול כוכבים ישן עם ציור טלסקופ! אחד משלושה. היומן רשם.",
    completeText: "האסטרונומית ערה, הכוכב החדש קיבל שם, והחותם השלישי במקומו. השעון הגדול זז עוד דקה אחורה. נשארו שלושה ימים לליל הנעילה — והדרך הביתה, לחדר הילדים.",
    nextLockedEp4: "חדר הילדים מחכה בפרק 4, עדיין בבנייה. עדשת הכוכב כבר בידכם." },
  journal: {
    obsStart: ["מצפה הכוכבים", "כיפה פתוחה לשמיים, טלסקופ ענק, ואסטרונומית קפואה ברגע שגילתה כוכב חדש. מנורת הכרטיסן וזכוכית המגדלת בתיק."],
    telescopeBlur: ["עדשה חסרה", "הטלסקופ מטושטש. בתושבת שקע עגול ריק — רק עדשה עגולה תתאים."],
    lensShape: ["העדשה העגולה", "העדשה העגולה מהמדף נכנסה בדיוק. השמיים חדים, והכוכב החדש בהיר מכולם."],
    mapMissing: ["שלושה כוכבים חסרים", "במפת השמיים שלושה חורים. קבוצות מוזהבות ממוספרות: 1 Lyra, 2 Aquila, 3 Cygnus — ראשי תיבות L-A-C."],
    mapMarks: ["סימונים סמויים", "אור מנורת הכרטיסן גילה במפה שלושה אזורים: צפון, מזרח, מערב. בכל אחד כוכב חסר."],
    starNorth: ["כוכב צפון", "זהב ★, מספר 3, צליל צלול."],
    starEast: ["כוכב מזרח", "כחול ●, מספר 7, צליל עמוק."],
    starWest: ["כוכב מערב", "ורוד ▲, מספר 5, צליל חם."],
    starsAll: ["שלושת הכוכבים", "צפון 3 זהב ★, מזרח 7 כחול ●, מערב 5 ורוד ▲. המספרים לטבעות הגלובוס, הצבעים לדלת העדשות."],
    globeKey: ["מפתח הכוכב", "טבעות הגלובוס 3-7-5 פתחו את הלב. מפתח כוכב מזהב בפנים."],
    letterLock: ["מנעול האותיות", "L-A-C פתח את מגירת המפות: יומן האסטרונומית ומטלית רכה."],
    metaCalc: ["מסתורין סבא · החישוב", "בכתב ידו של סבא ביומן האסטרונומית: ליל הנעילה בעוד שלושה ימים. הכוכב החדש מתקרב, והשעון הגדול סופר למפגש, לא לסוף."],
    mirrorBeam: ["קרן הירח", "המראה הנקייה במרפסת מכוונת את קרן הירח ישר על דלת העדשות."],
    colorLenses: ["עדשות הצבע", "זהב ★, כחול ●, ורוד ▲ — כמו הכוכבים, צפון מזרח מערב. הדלת נפתחה."],
    astronomerAwake: ["האסטרונומית ערה", "היא צחקה, רשמה לכוכב החדש שם — כוכב השומר — ונתנה את החותם השלישי ועדשת כוכב."],
    childrenHook: ["חדר הילדים", "בהקלטה סבא אמר: ״אם הגעת לכאן, נשארו שלושה ימים. לך הביתה, לחדר שבו גדלת״."],
    starStamps: ["בולי כוכבים", "בולים עם ציור טלסקופ, אחד בכל פינה נסתרת של המצפה."],
    elephant: ["קבוצת הפיל", "בשמי המרפסת קבוצת כוכבים בצורת פיל עם משקפי שמש. שעונית מעמידה פנים שזה רגיל."],
    catObs: ["שעונית על הטלסקופ", "שעונית ישנה על צינור הטלסקופ, שומרת על הכוכבים."],
    globeSecret: ["חריטת סבא", "בבסיס הגלובוס: ״א.א. — חישבתי. שלושה ימים. אל תפחדו״."] },
  ep3: {
    room: "פרק 3 · מצפה הכוכבים",
    startText: "כיפה פתוחה לשמיים סגולים, טלסקופ ענק מכוון לכוכב שאינו בשום מפה, ואסטרונומית צעירה קפואה ברגע שגילתה אותו. סבא חישב כאן את ליל הנעילה. מנורת הכרטיסן וזכוכית המגדלת כבר בתיק.",
    start: "🔭 לעלות למצפה הכוכבים",
    completeTitle: "החותם השלישי במקומו!",
    nextEp: "הפרק הבא: חדר הילדים",
    codeTitle: "מנעול האותיות",
    codeText: "שלוש אותיות. הן ראשי התיבות של קבוצות הכוכבים המוזהבות במפת השמיים, לפי המספרים 1, 2, 3.",
    obj: ["", "הביטו בעינית הטלסקופ ולמדו מה חסר לו",
      "בחרו ממדפי העדשות את העדשה שמתאימה לצורת התושבת והרכיבו אותה",
      "בחנו את מפת השמיים, והאירו אותה במנורת הכרטיסן כדי לגלות סימונים סמויים",
      "כוונו את הטלסקופ לשלושת האזורים מהמפה: צפון, מזרח, מערב",
      "סובבו את טבעות גלובוס השמיים לפי שלושת המספרים וקחו את מפתח הכוכב",
      "פתחו את מגירת המפות במנעול האותיות: ראשי התיבות של הקבוצות המוזהבות",
      "קראו ביומן האסטרונומית את החישוב של סבא",
      "נקו את מראת המרפסת במטלית וכוונו אותה לאור הירח, אל דלת העדשות",
      "סדרו את שלוש עדשות הדלת לפי צבעי וצורות הכוכבים: צפון, מזרח, מערב",
      "רגע האמת: הניחו את מפתח הכוכב ביד האסטרונומית וכוונו את הטלסקופ לכוכב החדש",
      "הכניסו את החותם השלישי לשקע בדלת הארכיון"],
    intro: [
      ["תקציר", "בחדר השען שחררתם את המורה ומצאתם את החותם הראשון ואת התצלום של סבא הצעיר. ברכבת של חצות החזרתם לכרטיסן כרטיס עם יעד אחד — הביתה — וקיבלתם את החותם השני ואת מנורת הכרטיסן."],
      ["המנורה", "מנורת הכרטיסן דולקת בתיק, וגם זכוכית המגדלת של סבא. הכרטיסן אמר: במצפה הכוכבים יש כוכבים שרואים רק באור שלה. גם אם התחלתם ישר מכאן, שתיהן אצלכם."],
      ["המצפה", "כיפה פתוחה לשמיים סגולים וכסף וזהב. טלסקופ ענק, מפות כוכבים, אור ירח קר מול מנורות חמות, וכוכב אחד בהיר מדי שאינו בשום מפה."],
      ["האסטרונומית", "אסטרונומית צעירה קפואה באמצע צחוק, יד מושטת למפתח, עיניים על הכוכב החדש. היא גילתה אותו ראשונה, לפני שבע שנים."],
      ["מצפה הכוכבים", "סבא ביקר כאן כדי לחשב את ליל הנעילה. שעונית כבר ישנה על הטלסקופ. שלושה ימים, אולי. קודם — העינית."]],
    astroTalk: [
      ["האסטרונומית", "״ראית את זה?! כוכב חדש! הוא לא היה שם אתמול, והוא מתקרב!״ היא צוחקת, רושמת ביומן שם לכוכב: כוכב השומר."],
      ["האסטרונומית", "״סבא שלך היה כאן. הוא חישב הכול ואמר: השעון לא סופר לסוף, הוא סופר למפגש. קח את החותם השלישי, ועדשת כוכב קטנה — היא מגלה ציורים סמויים.״"],
      ["שעונית", "מיאו. שעונית קופצת מהטלסקופ ומסתכלת על דלת הארכיון, כאילו היא יודעת לאן הולכים עכשיו. הביתה."]],
    ending: [
      ["החותם השלישי", "החותם השלישי נכנס לשקע בדלת הארכיון. שלושה שקעים מלאים, ארבעה מחכים."],
      ["השעון הגדול", "השעון הגדול זז עוד דקה אחורה. תקתוק. ואז שקט, וריח של כוכבים וירח."],
      ["הקלטה של סבא", "מהיומן נופל מכשיר הקלטה קטן, וקולו של סבא נשמע: ״אם הגעת לכאן, נשארו שלושה ימים. לך הביתה, לחדר שבו גדלת״."]],
    hints: {
      1: ["הטלסקופ הוא הלב של החדר. מה רואים דרכו?", "לחצו על עינית הטלסקופ באזור הטלסקופ והכיפה.", "עינית → שמיים מטושטשים → חסרה עדשה, והשקע עגול."],
      2: ["שלוש עדשות במדפים, שלוש צורות. התושבת כבר אמרה איזו.", "השקע בתושבת עגול. קחו את העדשה העגולה מהמדף.", "עדשה עגולה מהמדף, בחרו אותה בתיק ולחצו על תושבת העדשה."],
      3: ["במפת השמיים חסרים שלושה כוכבים, ומשהו סמוי מחכה לאור.", "בחנו את המפה בשולחן המפות, ואז האירו אותה במנורת הכרטיסן מהתיק.", "מפת שמיים + מנורת כרטיסן = סימונים: צפון, מזרח, מערב."],
      4: ["המפה סימנה שלושה אזורים. הטלסקופ חד עכשיו.", "כוונו צפון, מזרח ומערב באזור הטלסקופ. כל כוכב מצלצל ומספר נרשם ביומן.", "צפון 3 זהב ★, מזרח 7 כחול ●, מערב 5 ורוד ▲."],
      5: ["לגלובוס שלוש טבעות, וליומן שלושה מספרים.", "לחצו על טבעות צפון, מזרח, מערב עד המספרים מהכוכבים, ואז על לב הגלובוס.", "טבעות 3-7-5 → לב הגלובוס → מפתח כוכב."],
      6: ["המגירה נעולה באותיות, והמפה מוזהבת בשלוש קבוצות.", "הקבוצות המוזהבות במפה ממוספרות 1, 2, 3. ראשי התיבות של שמותיהן הלטיניים.", "Lyra, Aquila, Cygnus → L-A-C."],
      7: ["היומן מהמגירה לא רק של האסטרונומית. מישהו כתב בו.", "לחצו על יומן האסטרונומית בשולחן המפות, או שלבו אותו עם זכוכית המגדלת.", "יומן → החישוב של סבא → ליל הנעילה בעוד שלושה ימים."],
      8: ["במרפסת מראה גדולה ואבק של שבע שנים. וירח מלא.", "נקו את המראה במטלית מהמגירה, ואז לחצו עליה לכוון את קרן הירח.", "מטלית + מראה, ואז כיוון עד שהקרן נופלת על דלת העדשות."],
      9: ["שלוש עדשות בדלת, שלושה כוכבים שרו צבעים וצורות.", "לחצו על כל עדשת דלת להחליף צבע וצורה, לפי צפון, מזרח, מערב מהיומן.", "זהב ★, כחול ●, ורוד ▲, ואז מנגנון הדלת."],
      10: ["היד של האסטרונומית מחכה, והכוכב החדש מחכה בעינית.", "הניחו את מפתח הכוכב בידה, ואז לחצו על עינית הטלסקופ.", "מפתח כוכב + יד האסטרונומית, ואז עינית → היא מתעוררת."],
      11: ["החותם שייך לדלת, כמו בפרקים הקודמים.", "בחרו את החותם השלישי בתיק ולחצו על דלת הארכיון באזור דלת העדשות.", "חותם שלישי + דלת הארכיון = סוף הפרק."] } }
},
en: {
  zones: { telescope: "Telescope & dome", maps: "Map table", lenses: "Lens shelves",
    globe: "Sky globe", balcony: "Balcony & moon", lensDoor: "Lens door" },
  hs: { domeSlit: "Dome slit", aimNorth: "Aim north", aimEast: "Aim east",
    aimWest: "Aim west", telescopeMain: "The great telescope",
    telescopeEyepiece: "Telescope eyepiece", telescopeMount: "Lens mount",
    shaonitTelescope: "Shaonit on the telescope", astronomer: "The frozen astronomer",
    astronomerHand: "The astronomer's outstretched hand", starMap: "Star map",
    constellationChart: "Constellation chart", mapCabinet: "Map cabinet",
    mapTable: "Map table", letterDrawer: "Letter-lock drawer",
    journalOnDesk: "The astronomer's journal", lanternHook: "Lantern hook",
    lensRoundShelf: "Round lens ●", lensSquareShelf: "Square lens ■",
    lensTriangleShelf: "Triangle lens ▲", lensNotes: "Lens notes",
    polishingBench: "Polishing bench", lensCabinet: "Small-lens cabinet",
    skyGlobe: "Sky globe", ringNorth: "North ring", ringEast: "East ring",
    ringWest: "West ring", globeCore: "Globe core", globeBase: "Globe base",
    starAtlas: "Star atlas", moonView: "Moon over the roofs",
    elephantSky: "Balcony sky", mirror: "The great mirror",
    balconyRail: "Balcony rail", windChime: "Wind chimes", cityView: "The city below",
    doorInscription: "Door inscription", lensSlot1: "First door lens",
    lensSlot2: "Second door lens", lensSlot3: "Third door lens",
    beamPrism: "Beam prism", lensDoorMain: "Lens-door mechanism",
    archiveDoorObs: "Archive door" },
  items: { lensRound: "Round lens", lensSquare: "Square lens",
    lensTriangle: "Triangle lens", starKey: "Star key",
    astroJournal: "Astronomer's journal", cloth: "Soft cloth",
    seal3: "Third seal", starLens: "Star lens", silverComet: "Silver comet" },
  cap: { dome: "[dome slit opening slowly]", star: "[clear star chime]",
    beam: "[moonbeam humming]", lens: "[lens click]", mirror: "[mirror being cleaned]",
    comet: "[silver comet chiming]" },
  msg: {
    domeSlit: "The dome slit stands open toward exactly one too-bright star. Someone aimed the whole observatory at it, and stopped mid-motion.",
    telescopeBlurry: "You look through the eyepiece... the sky is blurry as a painting in water. The lens mount holds an empty round socket — a lens is missing. The journal recorded it.",
    telescopeSharp: "Now the sky is sharp! Thousands of stars, and one new star brighter than all. It appears on no map.",
    telescopeMain: "A huge telescope of iron and silver, aimed through the dome slit. Engraved on the tube: \"For whoever looks with patience.\"",
    mountEmpty: "The lens mount is empty. The socket is perfectly round, like a ring. A lens of another shape will not fit.",
    mountFull: "The round lens sits in the mount as if born there. The telescope is ready to look.",
    lensWrongShape: "The lens does not fit. The socket is round, and this shape is not. Shaonit looks at you as if she said so first.",
    lensInstalled: "A soft click! The round lens fits exactly. Through the eyepiece the sky sharpens at once — stars, nebulae, and one new star. The journal recorded it.",
    lensTaken: "You took the lens from the shelf. It is cold and heavy, and returns the lamplight.",
    lensAlready: "This shelf was already checked. The lens is with you or in the telescope.",
    lensNotes: "Notes in tidy handwriting: \"Round for the great telescope. Square for the camera. Triangle — do not touch, it is Grandfather Eliyahu's.\"",
    polishingBench: "A polishing bench with real stardust? No, glass dust. And at the side, one fingerprint in gold.",
    lensCabinet: "A cabinet of small lenses, each wrapped in paper with a star's name.",
    silverComet: "Behind the small lenses, a little silver comet with a chiming tail. Only real searchers find it. (challenge secret)",
    starMapMissing: "A huge hand-drawn star map. Three stars are missing — three small star-shaped holes. At the side, three gold numbered constellations: 1 Lyra, 2 Aquila, 3 Cygnus. The journal recorded their initials.",
    starMapMarks: "Lantern light touches the map, and hidden marks glow gold: three areas — north, east, west — each with a missing star waiting. The journal recorded it.",
    starMapAgain: "The hidden marks still glow: north, east, west. Three missing stars, three chimes, three numbers.",
    mapNeedLantern: "Parts of the map are too dark. A special light from the last episode can reveal hidden marks here.",
    constellationChart: "A constellation chart: bear, hunter, swan... and one constellation drawn in pencil and never erased: a small elephant with sunglasses?",
    mapCabinet: "A cabinet of rolled maps, each dated. The last map is from the night Grandfather vanished.",
    mapTable: "A wide map table, rulers, a compass, and a cup of tea frozen in time beside the journal.",
    lanternHook: "An empty lantern hook. Your lantern already burns in your bag, warm and ready.",
    aimEarlyLens: "You aim the telescope... but without a lens everything is blur. First the right lens from the shelf.",
    aimEarlyMap: "Aim where? The map must say. Three stars are missing from it, and something hidden waits for lantern light.",
    starFoundNorth: "In the north, a gold star ★ chimes clear, and the number 3 is recorded in the journal. Gold color, star shape, number three.",
    starFoundEast: "In the east, a blue star ● chimes deep, and the number 7 is recorded in the journal. Blue color, circle shape, number seven.",
    starFoundWest: "In the west, a rose star ▲ chimes warm, and the number 5 is recorded in the journal. Rose color, triangle shape, number five.",
    starAgain: "This star is already recorded in the journal, with its color, shape and number.",
    starsDone: "All three missing stars found and chiming! The journal recorded: north 3 gold ★, east 7 blue ●, west 5 rose ▲.",
    globeEarly: "A sky globe with three numbered rings. Without the three star numbers, the rings do not know where to turn.",
    ringTurn: "The ring turns with a silver click. The number is now",
    globeWrong: "The globe core coughs gently and stays shut. The numbers are in the journal, in area order: north, east, west.",
    globeOpen: "The three rings stop together — 3, 7, 5 — and the globe core opens! Inside, on purple velvet, a golden star key. The journal recorded it.",
    globeEmpty: "The globe core is open and empty. The star key is already yours.",
    globeBase: "A dark wooden base engraved with stars. Someone carved small initials here.",
    globeInitials: "Through the magnifying glass, carved in Grandfather's hand on the globe base: \"E.E. — I calculated. Three days. Do not be afraid.\" (secret)",
    starAtlas: "A heavy star atlas. On the last page someone wrote: \"The new star is coming closer. It does not come to destroy. It comes to meet.\"",
    letterDrawerLocked: "The map-table drawer is locked with a three-letter lock. The letters are the initials of the gold constellations on the map, in number order.",
    letterWrong: "The lock chimes and resets. The three gold constellations on the map, in order 1, 2, 3 — the journal recorded them.",
    letterOpen: "L-A-C! The drawer opens: the astronomer's journal, a soft cloth, and the smell of old paper and stars. The journal recorded it.",
    drawerAgain: "The drawer is open. The journal and cloth are already yours.",
    journalEarly: "The journal is locked in the letter-lock drawer. First the map and the gold constellations.",
    calcRead: "In the astronomer's journal, among star calculations, Grandfather's handwriting: circles, numbers, and a date circled in gold. It is the locking night — in three days. The big clock is not counting to an end. It is counting to a meeting. The journal recorded the clue.",
    calcAgain: "Grandfather's calculation: the locking night is in three days. The new star is coming closer, and the big clock counts to a meeting, not an end.",
    mirrorCovered: "A great mirror on the balcony, covered in seven years of dust. Under the dust it stands at exactly the moonlight angle.",
    mirrorNeedCloth: "The dust is too thick for hands. A soft cloth from the map drawer will do the work.",
    mirrorCleaned: "You clean the mirror with the cloth, and it wakes like a silver lake. Now aim it at the moonlight — tap it again and again until the beam falls on the lens door.",
    mirrorAimSky: "The mirror aims at the sky. The moonbeam escapes upward, among the stars.",
    mirrorAimWall: "The mirror aims at the wall. The moonbeam falls on the stones and scatters.",
    mirrorAimDoor: "The mirror stops at exactly the right angle! A silver moonbeam falls straight onto the lens door, and its colored lenses begin to glow. The journal recorded it.",
    mirrorAgain: "The moonbeam still falls exactly on the lens door. Beautiful as a painting.",
    moonView: "A full moon over the city roofs. Its light is cold, silver, and waiting for a clean mirror.",
    balconyRail: "A cold stone rail, engraved with dates. The last is from seven years ago.",
    elephantSky: "In the balcony sky the stars arrange themselves... wait. That is a constellation shaped like an elephant, with star sunglasses! Shaonit pretends this is normal. (secret)",
    elephantEarly: "The balcony sky is full of stars. Something there almost forms a familiar shape, but not yet.",
    windChime: "Silver wind chimes ring a small star melody. Caption: the wind sings here too.",
    cityView: "The city below sleeps, warm windows one by one. Somewhere there a childhood home is waiting.",
    doorInscription: "Engraved on the lens door: \"Three colors, three shapes, as the stars sang: north, east, west.\" Tap each lens to change its color and shape.",
    slotTurn: "The lens turns with a click. Now it is",
    doorNeedBeam: "The lens door is dark. Without a moonbeam from the balcony, the lenses do not know what to do.",
    doorWrong: "The beam breaks into the wrong colors and scatters. The journal remembers the star colors: north, east, west — with their shapes.",
    doorOpen: "Gold ★, blue ●, rose ▲ — the beam breaks into exactly three colors, and the lock opens with a star click! The lens door is open. The journal recorded it.",
    doorAgain: "The lens door is open, and the beam still dances in it in three colors.",
    beamPrism: "A great prism on a silver stand. The moonbeam passes through it and splits into star colors.",
    archiveDoorLocked: "The archive door with three sockets: two full, the third waiting for the third seal.",
    archiveDoorReady: "The third socket is exactly your seal's shape. Select the seal and tap the door.",
    astronomerFrozen: "A young astronomer frozen mid-laugh, one hand outstretched for a key, eyes on the new star. She discovered it first.",
    astronomerHandEarly: "The hand waits for a star key. First the globe, the rings and the numbers.",
    keyEarlyDoor: "The star key is warm in your hand, but the lens door is still shut. The frozen moment is not complete without the moonbeam and colored lenses.",
    keyGiven: "The star key lands in the astronomer's hand. Now aim the telescope at the new star — tap the eyepiece.",
    aimNewStarEarly: "The new star is bright in the eyepiece, but the astronomer's hand is still empty. The star key first.",
    momentTruth: "The telescope aims at the new star... and time returns! The astronomer laughs, writes a name for the star in her journal — \"the Keeper's Star\" — and holds out the third seal and a small star lens.",
    sealGiven: "The third seal and the star lens are yours. The lens will reveal hidden drawings in the children's room.",
    catTelescope: "Shaonit sleeps on the telescope tube, one eye gold and one blue, as if guarding the stars herself. (secret)",
    stampStarFound: "An old star stamp with a telescope drawing! One of three. The journal recorded it.",
    completeText: "The astronomer is awake, the new star has a name, and the third seal is in place. The big clock moved another minute backward. Three days remain to the locking night — and the way home, to the children's room.",
    nextLockedEp4: "The children's room waits in episode 4, still being built. The star lens is already in your hands." },
  journal: {
    obsStart: ["The observatory", "A dome open to the sky, a huge telescope, and an astronomer frozen at the moment she discovered a new star. The conductor lantern and magnifying glass are in your bag."],
    telescopeBlur: ["A missing lens", "The telescope is blurry. In the mount an empty round socket — only a round lens fits."],
    lensShape: ["The round lens", "The round lens from the shelf fit exactly. The sky is sharp, and the new star is brightest of all."],
    mapMissing: ["Three missing stars", "Three holes in the star map. Gold numbered constellations: 1 Lyra, 2 Aquila, 3 Cygnus — initials L-A-C."],
    mapMarks: ["Hidden marks", "Conductor-lantern light revealed three areas on the map: north, east, west. A missing star in each."],
    starNorth: ["North star", "Gold ★, number 3, a clear chime."],
    starEast: ["East star", "Blue ●, number 7, a deep chime."],
    starWest: ["West star", "Rose ▲, number 5, a warm chime."],
    starsAll: ["The three stars", "North 3 gold ★, east 7 blue ●, west 5 rose ▲. Numbers for the globe rings, colors for the lens door."],
    globeKey: ["The star key", "Globe rings 3-7-5 opened the core. A golden star key inside."],
    letterLock: ["The letter lock", "L-A-C opened the map drawer: the astronomer's journal and a soft cloth."],
    metaCalc: ["Grandfather mystery · the calculation", "In Grandfather's hand in the astronomer's journal: the locking night is in three days. The new star is coming closer, and the big clock counts to a meeting, not an end."],
    mirrorBeam: ["The moonbeam", "The clean balcony mirror aims the moonbeam straight onto the lens door."],
    colorLenses: ["The color lenses", "Gold ★, blue ●, rose ▲ — as the stars, north east west. The door opened."],
    astronomerAwake: ["The astronomer awake", "She laughed, named the new star — the Keeper's Star — and gave the third seal and a star lens."],
    childrenHook: ["The children's room", "On the recording Grandfather said: \"If you reached here, three days remain. Go home, to the room where you grew up.\""],
    starStamps: ["Star stamps", "Stamps with a telescope drawing, one in each hidden corner of the observatory."],
    elephant: ["The elephant constellation", "In the balcony sky, a constellation shaped like an elephant with sunglasses. Shaonit pretends this is normal."],
    catObs: ["Shaonit on the telescope", "Shaonit sleeps on the telescope tube, guarding the stars."],
    globeSecret: ["Grandfather's carving", "On the globe base: \"E.E. — I calculated. Three days. Do not be afraid.\""] },
  ep3: {
    room: "Episode 3 · The Observatory",
    startText: "A dome open to a purple sky, a huge telescope aimed at a star on no map, and a young astronomer frozen at the moment she discovered it. Grandfather calculated the locking night here. The conductor lantern and magnifying glass are already in your bag.",
    start: "🔭 Climb to the observatory",
    completeTitle: "The third seal is in place!",
    nextEp: "Next episode: The Children's Room",
    codeTitle: "The letter lock",
    codeText: "Three letters. They are the initials of the gold constellations on the star map, in number order 1, 2, 3.",
    obj: ["", "Look through the telescope eyepiece and learn what it is missing",
      "Choose from the lens shelves the lens that fits the mount's shape and install it",
      "Examine the star map, and light it with the conductor lantern to reveal hidden marks",
      "Aim the telescope at the three map areas: north, east, west",
      "Turn the sky-globe rings by the three numbers and take the star key",
      "Open the map drawer with the letter lock: initials of the gold constellations",
      "Read Grandfather's calculation in the astronomer's journal",
      "Clean the balcony mirror with the cloth and aim it at the moonlight, onto the lens door",
      "Arrange the three door lenses by the stars' colors and shapes: north, east, west",
      "The moment of truth: place the star key in the astronomer's hand and aim the telescope at the new star",
      "Place the third seal into the archive door socket"],
    intro: [
      ["Recap", "In the clockmaker's room you released the teacher and found the first seal and young Grandfather's photograph. On the midnight train you returned a ticket with one destination — Home — and received the second seal and the conductor lantern."],
      ["The lantern", "The conductor lantern burns in your bag, and so does Grandfather's magnifying glass travel with you. The conductor said: at the observatory there are stars seen only by its light. Even if you started right here, both are yours."],
      ["The observatory", "A dome open to a purple, silver and gold sky. A huge telescope, star maps, cold moonlight against warm lamps, and one too-bright star on no map."],
      ["The astronomer", "A young astronomer frozen mid-laugh, hand outstretched for a key, eyes on the new star. She discovered it first, seven years ago."],
      ["The observatory", "Grandfather visited here to calculate the locking night. Shaonit already sleeps on the telescope. Three days, perhaps. First — the eyepiece."]],
    astroTalk: [
      ["The astronomer", "\"Did you see that?! A new star! It was not there yesterday, and it is coming closer!\" She laughs, and writes a name for the star in her journal: the Keeper's Star."],
      ["The astronomer", "\"Your grandfather was here. He calculated everything and said: the clock is not counting to an end, it is counting to a meeting. Take the third seal, and a small star lens — it reveals hidden drawings.\""],
      ["Shaonit", "Meow. Shaonit leaps from the telescope and looks at the archive door, as if she knows where we go now. Home."]],
    ending: [
      ["The third seal", "The third seal settles into the archive door socket. Three sockets full, four waiting."],
      ["The big clock", "The big clock moves another minute backward. Tick. Then quiet, and the smell of stars and moon."],
      ["Grandfather's recording", "A small recorder falls from the journal, and Grandfather's voice sounds: \"If you reached here, three days remain. Go home, to the room where you grew up.\""]],
    hints: {
      1: ["The telescope is the heart of the room. What do you see through it?", "Tap the telescope eyepiece in the telescope and dome area.", "Eyepiece → blurry sky → a lens is missing, and the socket is round."],
      2: ["Three lenses on the shelves, three shapes. The mount already said which.", "The mount socket is round. Take the round lens from the shelf.", "Round lens from the shelf, select it in your bag and tap the lens mount."],
      3: ["Three stars are missing from the star map, and something hidden waits for light.", "Examine the map at the map table, then light it with the conductor lantern from your bag.", "Star map + conductor lantern = marks: north, east, west."],
      4: ["The map marked three areas. The telescope is sharp now.", "Aim north, east and west in the telescope area. Each star chimes and a number is journaled.", "North 3 gold ★, east 7 blue ●, west 5 rose ▲."],
      5: ["The globe has three rings, and the journal three numbers.", "Tap the north, east, west rings up to the star numbers, then the globe core.", "Rings 3-7-5 → globe core → star key."],
      6: ["The drawer is letter-locked, and the map is gold in three constellations.", "The gold constellations on the map are numbered 1, 2, 3. The initials of their Latin names.", "Lyra, Aquila, Cygnus → L-A-C."],
      7: ["The drawer journal is not only the astronomer's. Someone wrote in it.", "Tap the astronomer's journal at the map table, or combine it with the magnifying glass.", "Journal → Grandfather's calculation → locking night in three days."],
      8: ["On the balcony a great mirror and seven years of dust. And a full moon.", "Clean the mirror with the cloth from the drawer, then tap it to aim the moonbeam.", "Cloth + mirror, then aim until the beam falls on the lens door."],
      9: ["Three lenses in the door, three stars sang colors and shapes.", "Tap each door lens to change color and shape, by north, east, west from the journal.", "Gold ★, blue ●, rose ▲, then the door mechanism."],
      10: ["The astronomer's hand waits, and the new star waits in the eyepiece.", "Place the star key in her hand, then tap the telescope eyepiece.", "Star key + astronomer's hand, then eyepiece → she wakes."],
      11: ["The seal belongs to the door, as in the last episodes.", "Select the third seal in your bag and tap the archive door in the lens-door area.", "Third seal + archive door = end of episode."] } }
}};
["he", "en"].forEach(function (lang) {
  var src = EP3_TEXT[lang], dst = T[lang];
  ["zones", "hs", "items", "cap"].forEach(function (k) {
    Object.keys(src[k]).forEach(function (id) { dst[k][id] = src[k][id]; });
  });
  Object.keys(src.msg).forEach(function (id) { dst.msg[id] = src.msg[id]; });
  Object.keys(src.journal).forEach(function (id) { dst.journalData[id] = src.journal[id]; });
  dst.ep3 = src.ep3;
});


/* ================= episode 4 texts (merged into T) ================= */
var EP4_TEXT = {
he: {
  zones: { bed: "המיטה והשמיכה", toyShelf: "מדף הצעצועים והשטיח",
    drawingTable: "שולחן הציור", wardrobe: "הארון", moonWindow: "חלון הירח",
    musicDoor: "דלת קופסת הנגינה" },
  hs: { blanket: "שמיכה חמה", bedMain: "מיטת הילד", bedsideLamp: "מנורת לילה",
    underBed: "מתחת למיטה", sleepingChild: "הילד הישן", teddy: "דובי עם כיס",
    pillowCat: "שעונית על הכרית", toyShelfMain: "מדף הצעצועים",
    blocksTower: "מגדל קוביות", animalElephant: "פיל צעצוע",
    animalBear: "דוב צעצוע", animalCat: "חתול צעצוע", animalBird: "ציפור צעצוע",
    musicBox: "קופסת נגינה", secretDrawer: "מגירה סודית במדף",
    rugMap: "שטיח מפת העיר", fallenBook: "ספר שנפל מהמדף",
    familyDrawing: "ציור המשפחה", elephantWall: "ציור פיל על הקיר",
    hiddenWall: "קיר ליד שולחן הציור", drawingTableMain: "שולחן הציור",
    colourPencils: "עפרונות צבעוניים", clockStand: "מעמד שעון הצעצוע",
    wardrobeMirror: "מראת הארון", wardrobeMain: "ארון עץ",
    hangingClothes: "בגדים תלויים", toyBox: "קופסת צעצועים",
    wardrobeShelf: "מדף הארון", curtainsChild: "וילונות עם כוכבים",
    moonWindowMain: "חלון הירח", moonGlow: "הירח בחלון",
    windowSeat: "ספסל החלון", moonSill: "אדן החלון", noamSill: "פיל עץ על האדן",
    familyPhoto: "תצלום משפחתי", sealSocketsChild: "שקעי החותמות",
    musicDoorMain: "מנגנון דלת הנגינה", archiveDoorChild: "דלת הארכיון",
    musicNotesWall: "ציורי תווים על הקיר" },
  items: { woodenKey: "מפתח עץ קטן", trainParts: "חלקי רכבת עץ",
    storyBook: "ספר סיפור לפני השינה", musicCylinder: "גלגל נגינה",
    musicBox: "קופסת נגינה", memoryClock: "צעצוע שעון הזיכרונות",
    seal4: "החותם הרביעי", seal5: "החותם החמישי",
    goldenLullaby: "פעמון שיר ערש זהוב" },
  cap: { musicBoxPartial: "[קופסת נגינה: שלושה צלילים ועוצרת]",
    lullaby: "[שיר ערש רך מקופסת הנגינה]", toyTrain: "[רכבת צעצוע נוסעת ומצפצפת בעדינות]",
    windClock: "[מפתח שעון צעצוע מסתובב]", reverseTick: "[תקתוק הפוך, מרחוק]" },
  msg: {
    musicBoxStops: "קופסת הנגינה מתעוררת, מנגנת שלושה צלילים יפים — ועוצרת באמצע. חסרים לה צלילים, כאילו מישהו לקח את הלב שלה. היומן רשם.",
    musicBoxNeedCylinder: "שלושה צלילים, ואז שקט. בתוך הקופסה חסר גלגל הנגינה שמסובב את המנגינה כולה.",
    cylinderInstalled: "גלגל הנגינה נכנס לקופסה בקליק רך, והמנגינה כולה מתעוררת: זהב ★, כחול ●, ורוד ▲, ירוק ■. היומן רשם את סדר הצבעים והסמלים. הגלגל נשאר אצלכם — הוא יעבור הלאה.",
    melodyReplay: "הדגמה חוזרת של המנגינה: זהב ★, כחול ●, ורוד ▲, ירוק ■. אפשר לשמוע שוב בכל זמן.",
    musicBoxTaken: "לקחתם את קופסת הנגינה מהמדף. היא חמה ומזמזמת בשקט, מוכנה לשיר ליד המיטה.",
    musicBoxShelfEmpty: "המקום של קופסת הנגינה על המדף ריק — היא כבר בתיק, מזמזמת.",
    teddyFound: "מתחת לשמיכה, דובי ותיק עם כיס קטן על הבטן. בכיס — מפתח עץ קטן! מישהו הסתיר אותו במקום הכי בטוח בחדר.",
    teddyAgain: "הדובי מחייך בעיניים של כפתורים. הכיס שלו ריק עכשיו, אבל הלב שלו מלא.",
    blanket: "שמיכה רכה עם כוכבים רקומים. היא עדיין שומרת צורת ילד ישן, חמה כאילו רק עכשיו כיסו אותו.",
    bedMain: "מיטת עץ קטנה עם ראש מיטה מצויר בירח וכוכבים. כאן גדל ההורה שלכם, וכאן סבא סיפר סיפורים.",
    sleepingChildFrozen: "ילד קטן ישן בשקט, קפוא באמצע חלום טוב. הוא לא מפחד. הוא פשוט מחכה שהשיר ייגמר והשעון יתקתק שוב.",
    sleepingChildSmiles: "הילד מחייך בשינה, נושם לאט ורגוע. החדר כולו חם ומואר בעדינות.",
    bedsideLamp: "מנורת לילה בצורת ירח. האור שלה רך וזהוב, בדיוק כמו שילדים אוהבים לפני השינה.",
    underBed: "מתחת למיטה: גרב אחד אבוד, כדור קטן, וציור של בית עם שמש. אוצרות של ילדים.",
    pillowCat: "שעונית ישנה על הכרית, עין זהובה ועין כחולה עצומות, ומגרגרת בשקט. היא שומרת על החלום. (סוד)",
    wardrobeLocked: "ארון עץ גדול ונעול. המנעול קטן ומעץ — מפתח עץ קטן יתאים בדיוק.",
    wardrobeOpen: "מפתח העץ מסתובב בלי מאמץ, והארון נפתח בריח של עץ ובגדים נקיים. בפנים קופסת צעצועים גדולה.",
    wardrobeAgain: "הארון פתוח. בגדים קטנים תלויים בשורה, וקופסת הצעצועים מחכה למטה.",
    hangingClothes: "בגדי ילדים קטנים, מסודרים לפי גודל. על אחד מהם תפור כוכב זהב.",
    wardrobeMirror: "במראה רואים את החדר כולו, ואתכם — שומר הארכיון, קצת עייף, קצת מחייך.",
    wardrobeShelf: "על מדף הארון כובעים קטנים וצעיף אחד ארוך מדי, כמו של סבא.",
    goldenLullaby: "מאחורי הכובעים, פעמון שיר ערש זהוב קטן. כשמנערים אותו הוא מצלצל את שלושת הצלילים הראשונים של הקופסה. רק מי שמחפש באמת מוצא. (סוד אתגר)",
    toyBoxLocked: "קופסת הצעצועים בתוך הארון הנעול. קודם צריך לפתוח את הארון במפתח העץ.",
    trainPartsTaken: "בקופסת הצעצועים: חלקי רכבת עץ — קטר קטן, קרונות, ומסילות מעוקלות. בדיוק מה שהשטיח מחכה לו.",
    trainPartsAgain: "קופסת הצעצועים פתוחה. נשארו בה קוביות, כדור, ורובוט עץ אחד שמחייך.",
    rugEarly: "שטיח גדול עם מפת עיר מצוירת: רחובות, גשר, תחנה קטנה. חסרה כאן רכבת שתיסע על המפה.",
    rugMapDetail: "המסילה בנויה על מפת העיר של השטיח, מהתחנה הקטנה ועד הגשר. הרכבת מוכנה לנסיעה נוספת.",
    trainRuns: "הרכבת נוסעת על המסילה שבניתם על מפת העיר — טו־טו בעדינות! היא עוברת ליד המדף ומפילה ספר סיפור אחד לרצפה. היומן רשם.",
    fallenBookEarly: "אין כאן ספר. רק שטיח, אבק, וציפייה לרכבת.",
    fallenBook: "ספר סיפור לפני השינה, עם ציור של ירח על הכריכה. הוא נפל מהמדף כשהרכבת עברה.",
    pageMissing: "בעמוד האחרון של הספר חסר עמוד אחד — נתלש בעדינות, לא בכעס. על השוליים כתוב בכתב ילדי: ״הסוף מצויר על הקיר״.",
    bookAgain: "הספר מספר על ילד, שעון, וסבא שיודע לתקן הכול. העמוד האחרון עדיין חסר — והקיר יודע את הסוף.",
    bookStarHint: "דרך עדשת הכוכב, שולי העמוד החסר זוהרים קלות. הציור הסמוי לא בספר — הוא על הקיר ליד שולחן הציור.",
    hiddenWallEarly: "קיר רגיל לגמרי, עם ציורי ילדים וטביעות אצבעות בצבע. משהו כאן כמעט נראה, אבל לא ממש.",
    hiddenWallNeedBook: "משהו סמוי על הקיר, אבל בלי לדעת מה מחפשים קשה לראות אותו. הספר עם העמוד החסר יגיד מה לחפש.",
    hiddenWallNeedLens: "הקיר שומר ציור סמוי. עין רגילה לא רואה אותו — עדשת הכוכב מהמצפה כן.",
    animalOrderSeen: "עדשת הכוכב מגלה ציור סמוי זוהר על הקיר: ארבע חיות בשורה — פיל, דוב, חתול, ציפור. מהגדולה לקטנה. היומן רשם את הסדר.",
    animalOrderAgain: "הציור הסמוי עדיין זוהר בעדשה: פיל, דוב, חתול, ציפור.",
    animalEarly: "צעצועי החיות עומדים על המדף בלי סדר. מישהו צייר את הסדר הנכון איפשהו בחדר.",
    animalProgress: "החיה נכנסת למקומה בשורה, והמדף רועד קלות משמחה.",
    animalWrong: "החיות מתערבבות ושותקות. לא נורא — מתחילים מהחיה הגדולה שוב. הציור על הקיר זוכר.",
    animalDone: "פיל, דוב, חתול, ציפור — השורה שלמה! מתחת למדף נפתחת מגירה סודית בקליק רך. היומן רשם.",
    secretDrawerLocked: "מתחת למדף הצעצועים יש מגירה בלי ידית. היא תיפתח כשהחיות יעמדו בסדר הנכון.",
    cylinderTaken: "במגירה הסודית: גלגל נגינה זהוב קטן, עם שיניים עדינות כמו כוכבים. זה הלב החסר של קופסת הנגינה!",
    secretDrawerEmpty: "המגירה הסודית פתוחה וריקה. גלגל הנגינה כבר אצלכם.",
    blocksTower: "מגדל קוביות גבוה, עם דגל קטן למעלה. מישהו בנה אותו בגאווה, ואף אחד לא העז להפיל.",
    toyShelfMain: "מדף צעצועים מלא: קוביות, ספרים, רובוט עץ, וחיות שמחכות לסדר.",
    familyDrawingEarly: "ציור לא גמור של משפחה: סבא, הורים, ילד קטן, ובית עם גג אדום. חסרים צבעים — והסדר שלהם חשוב.",
    familyDrawingNeedMelody: "הציור מחכה לצבעים, אבל באיזה סדר? המנגינה השלמה של קופסת הנגינה תגיד. קודם צריך לשמוע אותה כולה.",
    drawingWrong: "הצבעים לא מסתדרים, והציור מתבייש קצת. הסדר הוא סדר צלילי המנגינה — היומן רשם אותו, והקופסה יכולה להדגים שוב.",
    drawingDone: "הציור שלם! המשפחה מחייכת בצבעי המנגינה, ומאחורי הדף משהו נפתח בקליק — גומחה נסתרת בקיר. היומן רשם.",
    drawingAgain: "הציור השלם של המשפחה מחייך מהקיר. מאחוריו הגומחה פתוחה.",
    elephantWall: "על הקיר, בצבעי ילדים: פיל חתיך עם משקפי שמש, מחייך כאילו הוא בעל הבית. שעונית מעמידה פנים שזה רגיל. (סוד)",
    drawingTableMain: "שולחן ציור עם ניירות, צבעים, וציור אחד של שעון עם כנפיים. מישהו כאן חלם בגדול.",
    colourPencils: "עפרונות בכל הצבעים, מחודדים באהבה. הזהב ★, הכחול ●, הוורוד ▲ והירוק ■ בולטים במיוחד.",
    clockStandEarly: "מעמד עץ קטן בצורת בית. הוא מחכה לצעצוע שעון אחד מיוחד שיעמוד עליו וייסובב.",
    nicheFound: "מאחורי הציור השלם, גומחה קטנה — ובתוכה צעצוע השעון של סבא! שעון עץ קטן שלא מודד זמן, אלא זיכרונות. ובתוכו מכתב מקופל.",
    letterRead: "המכתב של סבא, בכתב ידו: ״נכנסתי כדי לקנות לכם זמן. אל תבזבזו אותו על פחד״. היומן רשם את הרמז בעמוד המסתורין.",
    windClock: "סיבוב אחד של המפתח, והשעון מצלצל צליל זיכרון קטן.",
    windDone: "שלושה סיבובים! צעצוע השעון מתקתק בעדינות, והמחוגים שלו מצביעים על שעת שיר ערש. עכשיו ליד הילד הישן, עם קופסת הנגינה.",
    windAgain: "צעצוע השעון כבר מסובב ומתקתק. הוא מוכן לעמוד ליד הילד.",
    clockPlaced: "צעצוע השעון עומד ליד הילד הישן ומתקתק בעדינות. עכשיו קופסת הנגינה — שתשיר לו את המנגינה כולה.",
    clockNeedWind: "צעצוע השעון שקט עדיין. צריך לסובב את המפתח שלו שלוש פעמים על המעמד בשולחן הציור.",
    boxPlayedEarly: "קופסת הנגינה שרה את המנגינה כולה, אבל משהו חסר: צעצוע השעון המסובב צריך לעמוד ליד הילד קודם.",
    momentTruthChild: "השעון מתקתק, קופסת הנגינה שרה, והחדר מתעורר לאט ובעדינות. הילד מחייך בשינה — לא מתעורר בבהלה, רק מחייך. הזמן חוזר כמו שמיכה חמה.",
    sealsGiven: "על השמיכה מונחים שני חותמות יחד — הרביעי והחמישי. החדר הזה שחרר שני רגעים. גלגל הנגינה נשאר אצלכם לפרק האחרון.",
    moonWindow: "חלון גדול עם ירח מלא וכוכבים. האור הכסוף נופל על המיטה כמו שמיכה שנייה.",
    moonGlow: "הירח מחייך מבעד לחלון. כוכב אחד בהיר במיוחד מתקרב, אבל לאט, בלי להפחיד.",
    curtainsChild: "וילונות עם כוכבים רקומים, מתנדנדים קלות ברוח שאין.",
    windowSeat: "ספסל חלון עם כריות וספר פתוח. כאן קראו סיפורים לאור הירח.",
    moonSill: "על אדן החלון: כוס מים, צדף, וציור קטן של בית.",
    noamSill: "על האדן עומד פיל עץ קטן עם משקפי שמש — נעם! מישהו גילף אותו באהבה, והוא שומר על החלון. (סוד)",
    familyPhoto: "תצלום משפחתי: סבא צעיר מחזיק ילד קטן על הכתפיים, שניהם צוחקים. על הגב: ״הזמן שלנו״.",
    sealSockets: "בדלת שבעה שקעים. שלושה מלאים, והרביעי והחמישי מחכים יחד — החדר הזה משחרר שני רגעים.",
    musicDoorLocked: "דלת עם מנגנון קופסת נגינה: גלגלים קטנים ותווים חרוטים. היא תיפתח כשהמנגינה תושלם והילד יחייך.",
    musicDoorReady: "מנגנון הדלת מזמזם את המנגינה כולה. החותמות בידכם — לדלת הארכיון.",
    musicDoorOpen: "הדלת פתוחה, והמנגינה עדיין מתנגנת בעדינות מאחוריכם.",
    archiveDoorLockedChild: "דלת הארכיון סגורה, עם שקעים רביעי וחמישי ריקים. היא מחכה לרגע הקפוא שישוחרר ולשני החותמות.",
    archiveDoorReadyChild: "שני השקעים בדיוק בצורת החותמות שבידכם. בחרו חותם מהתיק ולחצו על הדלת.",
    musicNotesWall: "תווים מצוירים על הקיר בצבעי ילדים: זהב ★, כחול ●, ורוד ▲, ירוק ■ — כמו המנגינה.",
    stampToyFound: "בול צעצועים ישן עם ציור דובי! אחד משלושה. היומן רשם.",
    completeTextEp4: "הילד מחייך בשינה, החדר חם, ושני חותמות — הרביעי והחמישי — במקומם יחד. הדלת השביעית נסדקת, ומרחוק שומעים תקתוק הפוך. גלגל הנגינה אצלכם, לפרק האחרון.",
    nextLockedEp5: "החדר השביעי מחכה בפרק 5, עדיין בבנייה. גלגל הנגינה כבר בידכם." },
  journal: {
    childStart: ["חדר הילדים", "החדר שבו גדל ההורה שלכם. צעצועים, ספרים, שטיח עם מפת עיר, וילד ישן שמחכה לשיר. זכוכית המגדלת, מנורת הכרטיסן ועדשת הכוכב בתיק."],
    musicStops: ["קופסת הנגינה עוצרת", "שלושה צלילים ואז שקט. חסר גלגל הנגינה שמסובב את המנגינה כולה."],
    teddyKey: ["מפתח העץ", "בכיס הדובי מתחת לשמיכה: מפתח עץ קטן לארון."],
    trainParts: ["חלקי הרכבת", "קופסת הצעצועים בארון נתנה חלקי רכבת עץ. השטיח הוא מפת עיר."],
    trainBook: ["הספר והעמוד החסר", "הרכבת הפילה ספר סיפור. העמוד האחרון חסר, ועל השוליים: ״הסוף מצויר על הקיר״."],
    animalOrder: ["סדר החיות", "עדשת הכוכב גילתה ציור סמוי על הקיר: פיל, דוב, חתול, ציפור — מהגדולה לקטנה."],
    secretDrawer: ["המגירה הסודית", "סידור החיות פתח מגירה סודית עם גלגל הנגינה."],
    melodyColours: ["סדר צלילי המנגינה", "המנגינה השלמה: זהב ★, כחול ●, ורוד ▲, ירוק ■. הצבעים לציור המשפחה, באותו סדר."],
    familyDrawingDone: ["ציור המשפחה שלם", "צבעי המנגינה השלימו את הציור, ומאחוריו נפתחה גומחה עם צעצוע השעון של סבא."],
    metaLetter: ["מסתורין סבא · המכתב", "בתוך צעצוע השעון, בכתב ידו של סבא: ״נכנסתי כדי לקנות לכם זמן. אל תבזבזו אותו על פחד״. הוא נכנס לחדר השביעי מרצונו, כדי לעצור את הנעילה מבפנים ולקנות שבע שנים."],
    childSmiles: ["הילד מחייך", "השעון ליד המיטה וקופסת הנגינה שרה — החדר התעורר בעדינות, והילד חייך בשינה. שני חותמות שוחררו יחד."],
    seventhCrack: ["הדלת השביעית נסדקת", "חותמות רביעי וחמישי במקומם. הדלת השביעית נפתחה סדק, ומרחוק תקתוק הפוך. גלגל הנגינה יעבור לפרק האחרון."],
    toyStamps: ["בולי צעצועים", "בולים עם ציור דובי, אחד בכל פינה נסתרת של חדר הילדים."],
    elephantDrawing: ["הפיל על הקיר", "ציור ילדים של פיל עם משקפי שמש על קיר חדר הילדים. שעונית מעמידה פנים שזה רגיל."],
    catPillow: ["שעונית על הכרית", "שעונית ישנה על הכרית ליד הילד, שומרת על החלום."],
    noamToy: ["נעם על האדן", "פיל עץ קטן עם משקפי שמש שומר על חלון הירח."],
    lullabySecret: ["פעמון שיר הערש", "פעמון זהוב קטן בארון מצלצל את שלושת הצלילים הראשונים של קופסת הנגינה."] },
  ep4: {
    room: "פרק 4 · חדר הילדים",
    startText: "חדר ילדים חם ובטוח, צבעי פסטל וזהב, אור ירח רך, צעצועים וספרים ושטיח עם מפת עיר. כאן גדל ההורה שלכם, וסבא בנה כאן צעצוע שעון שמודד זיכרונות. עדשת הכוכב, מנורת הכרטיסן וזכוכית המגדלת כבר בתיק.",
    start: "🧸 להיכנס לחדר הילדים",
    completeTitle: "החותם הרביעי והחמישי במקומם!",
    nextEp: "הפרק הבא: החדר השביעי",
    codeTitle: "ציור המשפחה",
    codeText: "ארבעה צבעים בסדר צלילי המנגינה של קופסת הנגינה. היומן רשם את הסדר, והקופסה יכולה להדגים שוב.",
    colourNames: { gold: "זהב ★", blue: "כחול ●", rose: "ורוד ▲", green: "ירוק ■" },
    obj: ["", "לחצו על קופסת הנגינה במדף הצעצועים ולמדו מה חסר לה",
      "חפשו מתחת לשמיכה במיטה: לדובי יש כיס, ובכיס מפתח",
      "פתחו את הארון במפתח העץ וקחו מקופסת הצעצועים את חלקי הרכבת",
      "בנו את מסילת הרכבת על שטיח מפת העיר במדף הצעצועים",
      "קראו את הספר שנפל, וגלו בעדשת הכוכב את הציור הסמוי על הקיר",
      "סדרו את צעצועי החיות על המדף לפי הציור הסמוי וקחו את גלגל הנגינה",
      "הרכיבו את גלגל הנגינה בקופסת הנגינה ושמעו את המנגינה כולה",
      "השלימו את ציור המשפחה בשולחן הציור בצבעים לפי סדר המנגינה",
      "קחו מהגומחה שמאחורי הציור את צעצוע השעון, קראו את המכתב וסובבו אותו שלוש פעמים",
      "רגע האמת: הניחו את צעצוע השעון ליד הילד הישן ונגנו בקופסת הנגינה",
      "הכניסו את החותם הרביעי והחמישי לשקעי דלת הארכיון"],
    intro: [
      ["תקציר", "בחדר השען שחררתם את המורה ומצאתם את החותם הראשון. ברכבת של חצות החזרתם כרטיס עם יעד אחד — הביתה — וקיבלתם את החותם השני ומנורת כרטיסן. במצפה הכוכבים האסטרונומית התעוררה, נתנה שם לכוכב החדש, ומסרה את החותם השלישי ועדשת כוכב."],
      ["החפצים שעברו", "בתיק שלכם: זכוכית המגדלת של סבא, מנורת הכרטיסן הדולקת, ועדשת הכוכב שמגלה ציורים סמויים. גם אם התחלתם ישר מכאן, שלושתם אצלכם."],
      ["ההקלטה", "סבא אמר בהקלטה: ״אם הגעת לכאן, נשארו שלושה ימים. לך הביתה, לחדר שבו גדלת״. אז הנה אתם. בבית."],
      ["חדר הילדים", "זה החדר שבו גדל ההורה שלכם. סבא בנה כאן צעצוע שעון שלא מודד זמן, אלא זיכרונות. ילד קטן ישן במיטה, קפוא באמצע חלום טוב."],
      ["שעונית", "שעונית כבר ישנה על הכרית ליד הילד. החדר חם ובטוח, ושום דבר כאן לא מפחיד. קודם — קופסת הנגינה על המדף."]],
    childTalk: [
      ["הילד", "הילד לא מתעורר בבהלה. הוא מחייך בשינה, מחבק את הדובי, וממשיך לחלום. החדר כולו נושם שוב."],
      ["קופסת הנגינה", "המנגינה מסתיימת בעדינות, ועל השמיכה מונחים שני חותמות יחד — הרביעי והחמישי. החדר הזה שחרר שני רגעים."],
      ["שעונית", "מיאו רך. שעונית קופצת מהכרית ומסתכלת על דלת הארכיון. מאחוריה, מרחוק מאוד, נשמע תקתוק הפוך."]],
    ending: [
      ["שני חותמות", "החותם הרביעי והחמישי נכנסים לשקעים יחד, בקליק כפול ורך. חמישה שקעים מלאים, שניים מחכים."],
      ["הדלת השביעית", "הדלת השביעית נפתחת סדק קטן. אור קר בוקע ממנה, ושומעים תקתוק הפוך — תק, תק, תק — כאילו הזמן שם הולך אחורה."],
      ["המכתב", "״נכנסתי כדי לקנות לכם זמן. אל תבזבזו אותו על פחד״. עכשיו אתם יודעים למה סבא נכנס. גלגל הנגינה אצלכם — הוא ישלים את מנגנון הדלת השביעית."]],
    hints: {
      1: ["על מדף הצעצועים משהו שר, אבל לא עד הסוף.", "לחצו על קופסת הנגינה במדף הצעצועים.", "קופסת נגינה → שלושה צלילים ועוצרת → חסר גלגל נגינה."],
      2: ["מתחת לשמיכה מסתתר חבר ותיק עם כיס.", "לחצו על הדובי במיטה, מתחת לשמיכה.", "דובי → כיס → מפתח עץ קטן."],
      3: ["מפתח עץ פותח דלת עץ גדולה.", "בחרו את מפתח העץ מהתיק ולחצו על הארון, ואז על קופסת הצעצועים.", "מפתח עץ + ארון → קופסת צעצועים → חלקי רכבת."],
      4: ["השטיח הוא מפת עיר, וחסרה בה רכבת.", "בחרו את חלקי הרכבת מהתיק ולחצו על שטיח מפת העיר.", "חלקי רכבת + שטיח → הרכבת נוסעת ומפילה ספר."],
      5: ["בספר חסר עמוד, והסוף מצויר איפשהו.", "לחצו על הספר שנפל, ואז האירו את הקיר ליד שולחן הציור בעדשת הכוכב מהתיק.", "ספר → עמוד חסר → עדשת כוכב + קיר → סדר החיות."],
      6: ["ארבע חיות, מהגדולה לקטנה, כמו בציור הסמוי.", "לחצו על צעצועי החיות במדף לפי הסדר מהיומן, ואז על המגירה הסודית.", "פיל, דוב, חתול, ציפור → מגירה סודית → גלגל נגינה."],
      7: ["לקופסה חסר לב, והלב אצלכם בתיק.", "בחרו את גלגל הנגינה מהתיק ולחצו על קופסת הנגינה במדף.", "גלגל נגינה + קופסה → מנגינה שלמה → סדר צבעים ביומן."],
      8: ["הציור מחכה לצבעים בסדר המנגינה.", "לחצו על ציור המשפחה בשולחן הציור והזינו את הצבעים מהיומן.", "זהב ★, כחול ●, ורוד ▲, ירוק ■ → הציור שלם."],
      9: ["מאחורי הציור השלם משהו מחכה כבר שבע שנים.", "לחצו על הציור לקחת את צעצוע השעון, ואז סובבו אותו על המעמד שלוש פעמים.", "גומחה → צעצוע שעון + מכתב → שלושה סיבובים על המעמד."],
      10: ["שעון מתקתק ושיר ערש, ליד מיטה אחת.", "קחו את קופסת הנגינה מהמדף, הניחו את השעון ליד הילד הישן, ונגנו בקופסה.", "שעון מסובב + ילד ישן, ואז קופסת נגינה + ילד → הוא מחייך."],
      11: ["שני חותמות, שני שקעים, דלת אחת.", "בחרו חותם מהתיק ולחצו על דלת הארכיון בדלת קופסת הנגינה.", "חותם רביעי וחמישי + דלת הארכיון = סוף הפרק."] } }
},
en: {
  zones: { bed: "Bed & blanket", toyShelf: "Toy shelf & rug",
    drawingTable: "Drawing table", wardrobe: "Wardrobe", moonWindow: "Moon window",
    musicDoor: "Music-box door" },
  hs: { blanket: "Warm blanket", bedMain: "The child's bed", bedsideLamp: "Night lamp",
    underBed: "Under the bed", sleepingChild: "The sleeping child", teddy: "Teddy with a pocket",
    pillowCat: "Shaonit on the pillow", toyShelfMain: "Toy shelf",
    blocksTower: "Block tower", animalElephant: "Toy elephant",
    animalBear: "Toy bear", animalCat: "Toy cat", animalBird: "Toy bird",
    musicBox: "Music box", secretDrawer: "Secret shelf drawer",
    rugMap: "City-map rug", fallenBook: "Book fallen from the shelf",
    familyDrawing: "Family drawing", elephantWall: "Elephant drawing on the wall",
    hiddenWall: "Wall by the drawing table", drawingTableMain: "Drawing table",
    colourPencils: "Colored pencils", clockStand: "Toy-clock stand",
    wardrobeMirror: "Wardrobe mirror", wardrobeMain: "Wooden wardrobe",
    hangingClothes: "Hanging clothes", toyBox: "Toy box",
    wardrobeShelf: "Wardrobe shelf", curtainsChild: "Star curtains",
    moonWindowMain: "Moon window", moonGlow: "The moon in the window",
    windowSeat: "Window seat", moonSill: "Windowsill", noamSill: "Wooden elephant on the sill",
    familyPhoto: "Family photograph", sealSocketsChild: "Seal sockets",
    musicDoorMain: "Music-door mechanism", archiveDoorChild: "Archive door",
    musicNotesWall: "Music notes on the wall" },
  items: { woodenKey: "Small wooden key", trainParts: "Wooden train parts",
    storyBook: "Bedtime story book", musicCylinder: "Music cylinder",
    musicBox: "Music box", memoryClock: "Memory-clock toy",
    seal4: "Fourth seal", seal5: "Fifth seal",
    goldenLullaby: "Golden lullaby bell" },
  cap: { musicBoxPartial: "[music box: three notes, then stops]",
    lullaby: "[soft lullaby from the music box]", toyTrain: "[toy train rolling, gentle whistle]",
    windClock: "[toy-clock key winding]", reverseTick: "[reverse ticking, far away]" },
  msg: {
    musicBoxStops: "The music box wakes, plays three beautiful notes — and stops mid-song. Notes are missing, as if someone took its heart. The journal recorded it.",
    musicBoxNeedCylinder: "Three notes, then quiet. Inside the box, the music cylinder that turns the whole melody is missing.",
    cylinderInstalled: "The music cylinder clicks softly into the box, and the whole melody wakes: gold star, blue circle, rose triangle, green square. The journal recorded the color and symbol order. The cylinder stays with you — it travels on.",
    melodyReplay: "Melody demo again: gold star, blue circle, rose triangle, green square. You can hear it again anytime.",
    musicBoxTaken: "You took the music box from the shelf. It is warm and humming quietly, ready to sing by the bed.",
    musicBoxShelfEmpty: "The music box's place on the shelf is empty — it is already in your bag, humming.",
    teddyFound: "Under the blanket, an old teddy with a little pocket on its belly. In the pocket — a small wooden key! Someone hid it in the safest place in the room.",
    teddyAgain: "The teddy smiles with button eyes. Its pocket is empty now, but its heart is full.",
    blanket: "A soft blanket with embroidered stars. It still keeps a sleeping child's shape, warm as if he was just tucked in.",
    bedMain: "A small wooden bed with a moon-and-stars headboard. Your parent grew up here, and Grandfather told stories here.",
    sleepingChildFrozen: "A little child sleeps quietly, frozen in the middle of a good dream. He is not afraid. He is just waiting for the song to finish and the clock to tick again.",
    sleepingChildSmiles: "The child smiles in his sleep, breathing slow and calm. The whole room is warm and softly lit.",
    bedsideLamp: "A moon-shaped night lamp. Its light is soft and golden, exactly as children love before sleep.",
    underBed: "Under the bed: one lost sock, a small ball, and a drawing of a house with a sun. Children's treasures.",
    pillowCat: "Shaonit sleeps on the pillow, gold eye and blue eye closed, purring quietly. She is guarding the dream. (secret)",
    wardrobeLocked: "A big locked wooden wardrobe. The lock is small and wooden — a small wooden key will fit exactly.",
    wardrobeOpen: "The wooden key turns effortlessly, and the wardrobe opens smelling of wood and clean clothes. Inside, a big toy box.",
    wardrobeAgain: "The wardrobe is open. Small clothes hang in a row, and the toy box waits below.",
    hangingClothes: "Small children's clothes, arranged by size. A gold star is sewn on one of them.",
    wardrobeMirror: "In the mirror you see the whole room, and yourself — the Archive Keeper, a little tired, a little smiling.",
    wardrobeShelf: "On the wardrobe shelf, small hats and one too-long scarf, like Grandfather's.",
    goldenLullaby: "Behind the hats, a little golden lullaby bell. Shaken, it chimes the music box's first three notes. Only real searchers find it. (challenge secret)",
    toyBoxLocked: "The toy box is inside the locked wardrobe. First open the wardrobe with the wooden key.",
    trainPartsTaken: "In the toy box: wooden train parts — a little engine, carriages, and curved tracks. Exactly what the rug is waiting for.",
    trainPartsAgain: "The toy box is open. Blocks, a ball, and one smiling wooden robot remain inside.",
    rugEarly: "A big rug with a painted city map: streets, a bridge, a little station. A train is missing to travel the map.",
    rugMapDetail: "The track is built on the rug's city map, from the little station to the bridge. The train is ready for another trip.",
    trainRuns: "The train rolls along the track you built on the city map — a gentle choo-choo! It passes the shelf and knocks one story book to the floor. The journal recorded it.",
    fallenBookEarly: "No book here. Just rug, dust, and waiting for a train.",
    fallenBook: "A bedtime story book, with a moon drawn on the cover. It fell from the shelf when the train passed.",
    pageMissing: "The book's last page is missing — torn out gently, not in anger. In the margin, in childish handwriting: \"The ending is drawn on the wall.\"",
    bookAgain: "The book tells of a child, a clock, and a grandfather who can fix everything. The last page is still missing — and the wall knows the ending.",
    bookStarHint: "Through the star lens, the missing page's margin glows faintly. The hidden drawing is not in the book — it is on the wall by the drawing table.",
    hiddenWallEarly: "A perfectly ordinary wall, with children's drawings and paint fingerprints. Something here almost shows, but not quite.",
    hiddenWallNeedBook: "Something hidden is on the wall, but without knowing what to look for it is hard to see. The book with the missing page will say what to seek.",
    hiddenWallNeedLens: "The wall keeps a hidden drawing. Ordinary eyes cannot see it — the observatory star lens can.",
    animalOrderSeen: "The star lens reveals a glowing hidden drawing on the wall: four animals in a row — elephant, bear, cat, bird. Biggest to smallest. The journal recorded the order.",
    animalOrderAgain: "The hidden drawing still glows in the lens: elephant, bear, cat, bird.",
    animalEarly: "The animal toys stand on the shelf in no order. Someone drew the right order somewhere in the room.",
    animalProgress: "The animal takes its place in the row, and the shelf trembles a little with joy.",
    animalWrong: "The animals get mixed up and fall quiet. Never mind — start again from the biggest animal. The wall drawing remembers.",
    animalDone: "Elephant, bear, cat, bird — the row is complete! Under the shelf, a secret drawer opens with a soft click. The journal recorded it.",
    secretDrawerLocked: "Under the toy shelf is a drawer with no handle. It will open when the animals stand in the right order.",
    cylinderTaken: "In the secret drawer: a little golden music cylinder, with delicate teeth like stars. This is the music box's missing heart!",
    secretDrawerEmpty: "The secret drawer is open and empty. The music cylinder is already yours.",
    blocksTower: "A tall block tower with a little flag on top. Someone built it proudly, and nobody dared knock it down.",
    toyShelfMain: "A full toy shelf: blocks, books, a wooden robot, and animals waiting for order.",
    familyDrawingEarly: "An unfinished family drawing: Grandfather, parents, a little child, and a house with a red roof. Colors are missing — and their order matters.",
    familyDrawingNeedMelody: "The drawing waits for colors, but in what order? The music box's whole melody will say. First you must hear it all.",
    drawingWrong: "The colors do not settle, and the drawing is a little shy. The order is the melody's note order — the journal recorded it, and the box can demo it again.",
    drawingDone: "The drawing is complete! The family smiles in melody colors, and behind the page something opens with a click — a hidden niche in the wall. The journal recorded it.",
    drawingAgain: "The completed family drawing smiles from the wall. Behind it, the niche stands open.",
    elephantWall: "On the wall, in children's colors: a handsome elephant with sunglasses, smiling as if he owns the place. Shaonit pretends this is normal. (secret)",
    drawingTableMain: "A drawing table with papers, colors, and one drawing of a clock with wings. Someone dreamed big here.",
    colourPencils: "Pencils in every color, sharpened with love. The gold star, blue circle, rose triangle and green square stand out especially.",
    clockStandEarly: "A little wooden stand shaped like a house. It waits for one special toy clock to stand on it and be wound.",
    nicheFound: "Behind the completed drawing, a little niche — and inside it, Grandfather's toy clock! A small wooden clock that measures not time, but memories. And inside it, a folded letter.",
    letterRead: "Grandfather's letter, in his handwriting: \"I went in to buy you time. Do not waste it on fear.\" The journal recorded the clue on the mystery page.",
    windClock: "One turn of the key, and the clock chimes a little memory note.",
    windDone: "Three turns! The toy clock ticks gently, and its hands point to lullaby time. Now beside the sleeping child, with the music box.",
    windAgain: "The toy clock is already wound and ticking. It is ready to stand beside the child.",
    clockPlaced: "The toy clock stands beside the sleeping child, ticking gently. Now the music box — let it sing him the whole melody.",
    clockNeedWind: "The toy clock is still quiet. Its key must be wound three times on the stand at the drawing table.",
    boxPlayedEarly: "The music box sings the whole melody, but something is missing: the wound toy clock must stand beside the child first.",
    momentTruthChild: "The clock ticks, the music box sings, and the room wakes slowly and gently. The child smiles in his sleep — not startled awake, just smiling. Time returns like a warm blanket.",
    sealsGiven: "On the blanket lie two seals together — the fourth and the fifth. This room released two moments. The music cylinder stays with you for the last episode.",
    moonWindow: "A big window with a full moon and stars. Silver light falls on the bed like a second blanket.",
    moonGlow: "The moon smiles through the window. One especially bright star is coming closer, but slowly, without frightening.",
    curtainsChild: "Curtains with embroidered stars, swaying gently in a wind that is not there.",
    windowSeat: "A window seat with cushions and an open book. Stories were read here by moonlight.",
    moonSill: "On the windowsill: a glass of water, a shell, and a little drawing of a house.",
    noamSill: "On the sill stands a little wooden elephant with sunglasses — Noam! Someone carved him with love, and he guards the window. (secret)",
    familyPhoto: "A family photograph: young Grandfather holding a little child on his shoulders, both laughing. On the back: \"Our time.\"",
    sealSockets: "Seven sockets in the door. Three are full, and the fourth and fifth wait together — this room releases two moments.",
    musicDoorLocked: "A door with a music-box mechanism: little gears and engraved notes. It will open when the melody is complete and the child smiles.",
    musicDoorReady: "The door mechanism hums the whole melody. The seals are in your hands — to the archive door.",
    musicDoorOpen: "The door is open, and the melody still plays gently behind you.",
    archiveDoorLockedChild: "The archive door is shut, with fourth and fifth sockets empty. It waits for the frozen moment to be released and for the two seals.",
    archiveDoorReadyChild: "The two sockets are exactly your seals' shape. Select a seal in your bag and tap the door.",
    musicNotesWall: "Notes painted on the wall in children's colors: gold star, blue circle, rose triangle, green square — like the melody.",
    stampToyFound: "An old toy stamp with a teddy drawing! One of three. The journal recorded it.",
    completeTextEp4: "The child smiles in his sleep, the room is warm, and two seals — the fourth and the fifth — are in place together. The seventh door cracks open, and far away, reverse ticking. The music cylinder is yours, for the last episode.",
    nextLockedEp5: "The seventh room waits in episode 5, still being built. The music cylinder is already in your hands." },
  journal: {
    childStart: ["The children's room", "The room where your parent grew up. Toys, books, a city-map rug, and a sleeping child waiting for a song. The magnifying glass, conductor lantern and star lens are in your bag."],
    musicStops: ["The music box stops", "Three notes, then quiet. The music cylinder that turns the whole melody is missing."],
    teddyKey: ["The wooden key", "In the teddy's pocket under the blanket: a small wooden key for the wardrobe."],
    trainParts: ["Train parts", "The toy box in the wardrobe gave wooden train parts. The rug is a city map."],
    trainBook: ["The book and missing page", "The train knocked down a story book. The last page is missing, and in the margin: \"The ending is drawn on the wall.\""],
    animalOrder: ["Animal order", "The star lens revealed a hidden wall drawing: elephant, bear, cat, bird — biggest to smallest."],
    secretDrawer: ["The secret drawer", "Arranging the animals opened a secret drawer with the music cylinder."],
    melodyColours: ["Melody note order", "The whole melody: gold star, blue circle, rose triangle, green square. The family-drawing colors, in the same order."],
    familyDrawingDone: ["Family drawing complete", "Melody colors completed the drawing, and behind it a niche opened with Grandfather's toy clock."],
    metaLetter: ["Grandfather mystery · the letter", "Inside the toy clock, in Grandfather's hand: \"I went in to buy you time. Do not waste it on fear.\" He entered the seventh room willingly, to stop the locking from inside and buy seven years."],
    childSmiles: ["The child smiles", "The clock beside the bed and the music box singing — the room woke gently, and the child smiled in his sleep. Two seals released together."],
    seventhCrack: ["The seventh door cracks", "Fourth and fifth seals in place. The seventh door opened a crack, and far away, reverse ticking. The music cylinder travels to the last episode."],
    toyStamps: ["Toy stamps", "Stamps with a teddy drawing, one in each hidden corner of the children's room."],
    elephantDrawing: ["The elephant on the wall", "A child's drawing of an elephant with sunglasses on the children's-room wall. Shaonit pretends this is normal."],
    catPillow: ["Shaonit on the pillow", "Shaonit sleeps on the pillow beside the child, guarding the dream."],
    noamToy: ["Noam on the sill", "A little wooden elephant with sunglasses guards the moon window."],
    lullabySecret: ["The lullaby bell", "A little golden bell in the wardrobe chimes the music box's first three notes."] },
  ep4: {
    room: "Episode 4 · The Children's Room",
    startText: "A warm, safe children's room, pastel colors and gold, soft moonlight, toys and books and a city-map rug. Your parent grew up here, and Grandfather built a toy clock here that measures memories. The star lens, conductor lantern and magnifying glass are already in your bag.",
    start: "🧸 Enter the children's room",
    completeTitle: "The fourth and fifth seals are in place!",
    nextEp: "Next episode: The Seventh Room",
    codeTitle: "The family drawing",
    codeText: "Four colors in the music box melody's note order. The journal recorded the order, and the box can demo it again.",
    colourNames: { gold: "Gold ★", blue: "Blue ●", rose: "Rose ▲", green: "Green ■" },
    obj: ["", "Tap the music box on the toy shelf and learn what it is missing",
      "Search under the blanket on the bed: the teddy has a pocket, and in it a key",
      "Open the wardrobe with the wooden key and take the train parts from the toy box",
      "Build the train track on the city-map rug by the toy shelf",
      "Read the fallen book, and reveal the hidden wall drawing with the star lens",
      "Arrange the animal toys on the shelf by the hidden drawing and take the music cylinder",
      "Install the music cylinder in the music box and hear the whole melody",
      "Complete the family drawing at the drawing table with colors in melody order",
      "Take the toy clock from the niche behind the drawing, read the letter, and wind it three times",
      "The moment of truth: place the toy clock beside the sleeping child and play the music box",
      "Place the fourth and fifth seals into the archive door sockets"],
    intro: [
      ["Recap", "In the clockmaker's room you released the teacher and found the first seal. On the midnight train you returned a ticket with one destination — Home — and received the second seal and the conductor lantern. At the observatory the astronomer woke, named the new star, and gave the third seal and a star lens."],
      ["The carry items", "In your bag: Grandfather's magnifying glass, the lit conductor lantern, and the star lens that reveals hidden drawings. Even if you started right here, all three are yours."],
      ["The recording", "Grandfather said on the recording: \"If you reached here, three days remain. Go home, to the room where you grew up.\" So here you are. Home."],
      ["The children's room", "This is the room where your parent grew up. Grandfather built a toy clock here that measures not time, but memories. A little child sleeps in the bed, frozen in the middle of a good dream."],
      ["Shaonit", "Shaonit already sleeps on the pillow beside the child. The room is warm and safe, and nothing here is frightening. First — the music box on the shelf."]],
    childTalk: [
      ["The child", "The child does not startle awake. He smiles in his sleep, hugs the teddy, and keeps dreaming. The whole room breathes again."],
      ["The music box", "The melody ends gently, and on the blanket lie two seals together — the fourth and the fifth. This room released two moments."],
      ["Shaonit", "A soft meow. Shaonit leaps from the pillow and looks at the archive door. Behind it, very far away, reverse ticking sounds."]],
    ending: [
      ["Two seals", "The fourth and fifth seals settle into their sockets together, with a soft double click. Five sockets full, two waiting."],
      ["The seventh door", "The seventh door opens a little crack. Cold light spills from it, and reverse ticking sounds — tick, tick, tick — as if time there walks backward."],
      ["The letter", "\"I went in to buy you time. Do not waste it on fear.\" Now you know why Grandfather went in. The music cylinder is yours — it will complete the seventh door's mechanism."]],
    hints: {
      1: ["On the toy shelf something sings, but not to the end.", "Tap the music box on the toy shelf.", "Music box → three notes and stops → a music cylinder is missing."],
      2: ["Under the blanket hides an old friend with a pocket.", "Tap the teddy on the bed, under the blanket.", "Teddy → pocket → small wooden key."],
      3: ["A wooden key opens a big wooden door.", "Select the wooden key in your bag and tap the wardrobe, then the toy box.", "Wooden key + wardrobe → toy box → train parts."],
      4: ["The rug is a city map, and a train is missing from it.", "Select the train parts in your bag and tap the city-map rug.", "Train parts + rug → the train rolls and knocks down a book."],
      5: ["A page is missing from the book, and the ending is drawn somewhere.", "Tap the fallen book, then light the wall by the drawing table with the star lens from your bag.", "Book → missing page → star lens + wall → animal order."],
      6: ["Four animals, biggest to smallest, as in the hidden drawing.", "Tap the animal toys on the shelf in the journal's order, then the secret drawer.", "Elephant, bear, cat, bird → secret drawer → music cylinder."],
      7: ["The box is missing its heart, and the heart is in your bag.", "Select the music cylinder in your bag and tap the music box on the shelf.", "Music cylinder + box → whole melody → color order in the journal."],
      8: ["The drawing waits for colors in melody order.", "Tap the family drawing at the drawing table and enter the journal's colors.", "Gold star, blue circle, rose triangle, green square → drawing complete."],
      9: ["Behind the completed drawing, something has waited seven years.", "Tap the drawing to take the toy clock, then wind it on the stand three times.", "Niche → toy clock + letter → three winds on the stand."],
      10: ["A ticking clock and a lullaby, beside one bed.", "Take the music box from the shelf, place the clock beside the sleeping child, and play the box.", "Wound clock + sleeping child, then music box + child → he smiles."],
      11: ["Two seals, two sockets, one door.", "Select a seal in your bag and tap the archive door at the music-box door.", "Fourth and fifth seals + archive door = end of episode."] } }
}};
["he", "en"].forEach(function (lang) {
  var src = EP4_TEXT[lang], dst = T[lang];
  ["zones", "hs", "items", "cap"].forEach(function (k) {
    Object.keys(src[k]).forEach(function (id) { dst[k][id] = src[k][id]; });
  });
  Object.keys(src.msg).forEach(function (id) { dst.msg[id] = src.msg[id]; });
  Object.keys(src.journal).forEach(function (id) { dst.journalData[id] = src.journal[id]; });
  dst.ep4 = src.ep4;
});

/* ================= episode 5 texts (merged into T) ================= */
var EP5_TEXT = {
he: {
  zones: { mirrorWorkshop: "הסדנה ההפוכה", sealSockets: "דלת שבעת השקעים",
    handprintWall: "קיר טביעות הידיים", keyTable: "שולחן הרכבת המפתח",
    windowless: "החלון בלי הנוף", greatClock: "השעון הגדול וסבא" },
  hs: { reversedClocks: "שעונים הולכים אחורה", mirrorTea: "פינת תה הפוכה",
    reversedBooks: "ספרים הפוכים", reversedPlant: "עציץ הפוך",
    mirrorBench: "שולחן עבודה הפוך", mirrorElephant: "מראה עם ציור פיל",
    sealFrameStamp: "מסגרת הדלת", sealDoorMain: "דלת שבעת השקעים",
    socketCircle: "שקע עיגול ●", socketStar: "שקע כוכב ★",
    socketMoon: "שקע ירח ☾", socketTriangle: "שקע משולש ▲",
    socketSquare: "שקע ריבוע ■", socketGrandfather: "השקע של סבא",
    socketKeeper: "השקע של השומר", galleryWall: "גלריית החדרים",
    wallLamp: "מנורת קיר כבויה", handprintTrail: "קיר טביעות הידיים",
    wallPhotoSeven: "תצלום שבעת השקעים", floorPrints: "טביעות על הרצפה",
    archiveTable: "שולחן הארכיון", keyTools: "כלי שען",
    keyBlankStand: "מעמד המפתח בלי השיניים", toothSlots: "חריצי שיני המפתח",
    lockedDrawer: "מגירה נעולה בצורת יד", drawerShelf: "מדף מתחת לשולחן",
    memoryFrames: "מסגרות זיכרון", starChart7: "מפת שמיים ישנה",
    windowlessMain: "חלון בלי נוף", approachingStar: "הכוכב המתקרב",
    windowSill7: "אדן החלון השביעי", curtainReverse: "וילון קפוא",
    grandfatherFigure: "סבא אליהו", grandfatherHand: "ידו של סבא על המפתח",
    greatClockMain: "השעון הגדול", catPerch: "ראש השעון הגדול",
    musicMechanism: "מנגנון קופסת הנגינה", finalKeyStand: "המפתח האחרון",
    eighthSocket: "השקע השמיני" },
  items: { toothlessKey: "מפתח בלי שיניים", greatKey: "המפתח הגדול",
    starKey: "מפתח כוכב קטן", goldenMinute: "דקת הזהב" },
  cap: { forwardTick: "[תקתוק קדימה, סוף סוף]", greatChime: "[צלצול עמוק של השעון הגדול]",
    keyTooth: "[שן מפתח נוצרת מזיכרון]", eighthSocket: "[שקע חדש נפתח בדלת]",
    choiceBell: "[פעמון בחירה רך]", grandfatherVoice: "[קולו של סבא, חי ומחייך]" },
  msg: {
    reverseSeen: "כל השעונים כאן הולכים אחורה, לאט ובטוח, כאילו הזמן עצמו הולך הביתה מהסוף להתחלה. זאת הסדנה המקורית של סבא — אותה סדנה מפרק 1, אבל הפוכה. שעונית מובילה לשולחן העבודה. היומן רשם.",
    reverseAgain: "תק. תק. תק. אחורה. דקה אחת לפני אפס, והשעון הגדול מחזיק את הנשימה כבר שבע שנים.",
    mirrorTea: "פינת התה הפוכה: הקנקן מוזג למעלה, והכוסות מחכות בסדר הפוך. סבא בטח היה צוחק על זה.",
    reversedBooks: "ספרי שעונים כתובים מהסוף להתחלה. בהערות השוליים, בכתב צעיר: ״אם הגעת לכאן, לא איבדת זמן. קנית אותו״.",
    reversedPlant: "העציץ גדל כלפי מטה, והשורשים מחפשים שמיים. מתחתיו אין מפתח הפעם — המפתח כבר אצלכם, בכל החפצים שאספתם.",
    mirrorElephant: "במראה, ציור של פיל עם משקפי שמש — אבל הפוך, כאילו הוא הולך אחורה בזמן ומחייך. שעונית מעמידה פנים שזה רגיל. (סוד)",
    benchNeedMag: "על שולחן העבודה חריטה הפוכה, קטנה וצפופה. צריך משהו שיגדיל אותה — משהו שעבר איתכם מהחדר הראשון.",
    sealOrderSeen: "דרך זכוכית המגדלת החריטה מתהפכת ונקראת: ״חמישה חותמות, חמישה סמלים, בסדר הזה: עיגול ●, כוכב ★, ירח ☾, משולש ▲, ריבוע ■. שני שקעים יישארו ריקים — אחד שלי, אחד שלך״. היומן רשם את הסדר.",
    sealOrderAgain: "החריטה: עיגול ●, כוכב ★, ירח ☾, משולש ▲, ריבוע ■. שני שקעים ריקים — של סבא ושל השומר.",
    socketEarly: "השקע קר ומחכה. קודם צריך לדעת את הסדר — החריטה ההפוכה על שולחן העבודה יודעת.",
    socketProgress: "השקע נדלק באור זהוב חם. עוד חותם אחד במקומו.",
    socketWrong: "האורות מתעמעמים בעדינות ומתאפסים. לא נורא — היומן זוכר את הסדר מהחריטה.",
    sealsPlaced: "חמשת החותמות נדלקים יחד, והדלת נושמת. שני שקעים נשארים ריקים ומוארים בשקט: אחד של סבא, אחד שלכם. על הקיר הסמוך, משהו מתחיל להיראות באור מיוחד.",
    socketGrandfather: "השקע של סבא. הוא ריק כי סבא עצמו הוא החותם — הוא מחזיק את הרגע מבפנים.",
    socketKeeper: "השקע של השומר. הוא ריק כי אתם כאן, בחוץ, וזה בדיוק מה שהרגע הזה צריך.",
    sealDoorMain: "דלת עם שבעה שקעים. חמישה מחכים לסדר הנכון, שניים מחכים לאנשים הנכונים.",
    galleryEarly: "מסגרות ריקות על הקיר, מחכות לתמונות של חדרים ששוחררו. קודם חמשת החותמות.",
    galleryStamps: "הגלריה מתמלאת: חדר השען, הרכבת, המצפה, חדר הילדים — וכל הבולים שאספתם בדרך, מסודרים כמו כוכבים. (סוד)",
    wallLamp: "מנורת קיר כבויה. האור שמגלה דברים סמויים כאן לא בא מהקיר — הוא בא מהתיק שלכם, מהרכבת של חצות.",
    handprintsFaint: "על הקיר יש משהו חיוור, כמעט טביעות ידיים. באור רגיל לא רואים. מנורת הכרטיסן רואה דברים כאלה.",
    handprintsSeen: "באור מנורת הכרטיסן, טביעות הידיים של סבא זוהרות על הקיר, אחת אחרי השנייה, מובילות ישר למגירה נעולה בשולחן הרכבת המפתח. הוא הלך כאן, יד אחרי יד, לפני שבע שנים. היומן רשם.",
    handprintsAgain: "טביעות הידיים של סבא זוהרות ומובילות למגירה בשולחן הרכבת המפתח.",
    floorPrints: "טביעות קטנות של שעונית, הולכות אחורה וקדימה באותו זמן. היא שייכת לארכיון כולו.",
    wallPhotoSeven: "התצלום מהמגירה הנסתרת, כאן בגרסה גדולה: סבא צעיר ליד דלת עם שבעה שקעים. ״החותם הראשון הוא התחלה, לא סוף״. עכשיו מבינים למה.",
    archiveTable: "על שולחן הארכיון מחכים העתקים של כל מה שאספתם: זכוכית מגדלת, מנורת כרטיסן, עדשת כוכב וגלגל נגינה. גם אם התחלתם ישר כאן, שום דבר לא חסר — אי אפשר להיתקע בגלל חפץ שלא נאסף.",
    keyTools: "כלי שען מסודרים בשורה הפוכה: מברגים, פינצטות, וגלגל שיניים חסר שן אחד, לזכר החדר הראשון.",
    drawerLocked7: "מגירה נעולה במנעול בצורת יד. היא תיפתח רק למי שהלך בעקבות טביעות הידיים של סבא.",
    drawerOpen7: "היד שלכם נכנסת למנעול בצורת היד — והוא נפתח, כאילו חיכה בדיוק ליד הזאת. בפנים, על קטיפה כחולה: מפתח שעון גדול, בלי שיניים בכלל.",
    toothlessTaken: "המפתח בלי השיניים בידכם. השיניים שלו הן לא מתכת — הן זיכרונות. כל חפץ שעבר איתכם מפרק לפרק יכול לתת לו שן אחת, בלי להיעלם מהתיק.",
    drawerEmpty7: "המגירה ריקה, אבל הקטיפה עדיין שומרת את צורת המפתח.",
    drawerShelf: "מדף מתחת לשולחן, עם קופסאות קטנות מתויגות בשנים. כולן ריקות, חוץ מאחת שכתוב עליה: ״לשומר הבא״.",
    goldenMinute: "בתוך הקופסה ״לשומר הבא״: דקת זהב קטנה, קפואה ומבריקה. סבא שמר דקה אחת בצד, למקרה שיידרש. (סוד אתגר)",
    memoryFrames: "ארבע מסגרות: שעון כיס, כרטיס רכבת, כוכב חדש וקופסת נגינה. כל החדרים ששחררתם, מחייכים מהקיר.",
    keyStandEarly: "מעמד מפתח ריק, עם ארבעה חריצים בצורת חפצים מוכרים. קודם המפתח בלי השיניים מהמגירה.",
    toothNeedKey: "החריצים מחכים למפתח בלי השיניים. הוא במגירה הנעולה, בעקבות טביעות הידיים.",
    toothWrongOrder: "המפתח מהמהם בעדינות. השיניים נוצרות בסדר החדרים: קודם החפץ מהחדר הראשון, ואז מהרכבת, מהמצפה ומחדר הילדים. היומן יודע.",
    toothMagnifier: "זכוכית המגדלת נוגעת במפתח, ושן ראשונה נוצרת מזיכרון החריטה 7:07. הזכוכית נשארת בתיק — המפתח רק זוכר אותה. (1/4)",
    toothLantern: "מנורת הכרטיסן מאירה את המפתח, ושן שנייה נוצרת מזיכרון הכרטיס שכתוב עליו ״הביתה״. המנורה נשארת דולקת בתיק. (2/4)",
    toothStarLens: "עדשת הכוכב שוברת קרן קטנה על המפתח, ושן שלישית נוצרת מזיכרון הכוכב החדש. העדשה נשארת שלכם. (3/4)",
    toothCylinder: "גלגל הנגינה מסתובב פעם אחת, ושן רביעית נוצרת מזיכרון שיר הערש. הגלגל נשאר בתיק, מזמזם. (4/4)",
    keyAssembled: "ארבע שיניים, ארבעה זיכרונות, מפתח אחד גדול וחם ביד. זה המפתח שסבא לא יכול היה להרכיב לבד — כי את החדרים האלה רק אתם שחררתם.",
    toothSlots: "ארבעה חריצים: זכוכית מגדלת, מנורת כרטיסן, עדשת כוכב, גלגל נגינה. בסדר החדרים, כמו שסבא תכנן.",
    windowlessFaint: "חלון בלי נוף: רק ערפל כחול וקר. משהו רחוק עומד שם ולא זז. עדשה מיוחדת מהמצפה יכולה לראות אותו.",
    starSeen: "דרך עדשת הכוכב, הערפל נפתח: הכוכב המתקרב עומד במקום, בדיוק כמו שהחישוב של סבא אמר. הזמן עומד איתו, ומחכה לכם. עכשיו צריך את קצב המנגינה.",
    starAgain: "הכוכב עומד במקום ומחכה. דקה אחת לפני אפס, בדיוק כמו בחישוב.",
    starChart7: "מפת שמיים ישנה, עם כוכב אחד מוקף בעיגול בכתב ידו של סבא. לידו כתוב: ״הוא לא בא להרוס. הוא בא לפגוש״.",
    curtainReverse: "וילון קפוא באמצע תנועה הפוכה. מאחוריו רק חלון, ערפל, וכוכב אחד שמחכה.",
    musicMechEarly: "מנגנון קופסת נגינה גדול, שקט. חסר לו הלב — גלגל נגינה אחד שעבר איתכם מחדר הילדים.",
    rhythmHeard: "גלגל הנגינה נכנס למנגנון, והמנגינה כולה מתעוררת: זהב ★, כחול ●, ורוד ▲, ירוק ■. זה הקצב שבו מסובבים את המפתח הגדול — עם כל צליל, ועוצרים בין הצלילים. היומן רשם.",
    rhythmAgain: "המנגינה שוב: זהב ★, כחול ●, ורוד ▲, ירוק ■. מסובבים עם כל צליל, עוצרים בין הצלילים.",
    clockNeedKey: "השעון הגדול מתקתק אחורה, דקה לפני אפס. חור המפתח שלו בדיוק בצורת המפתח הגדול שבידכם — אבל קודם צריך לדעת את קצב המנגינה.",
    clockNeedRhythm: "המפתח מתאים, אבל סיבוב בלי קצב רק יעצור את הזמן שוב. קודם מנגנון קופסת הנגינה, ליד השעון.",
    clockInsertKey: "המפתח הגדול נכנס לשעון בקליק עמוק. עכשיו לסובב נגד כיוון התקתוק, לאט, בקצב המנגינה: זהב ★, כחול ●, ורוד ▲, ירוק ■. טעות רק עוצרת, לא מענישה.",
    rhythmWrong: "המפתח עוצר בעדינות. לא נורא — הקצב חשוב יותר מהכוח. זהב, כחול, ורוד, ירוק, כמו במנגינה.",
    grandfatherFrozen: "סבא אליהו, קפוא באמצע סיבוב מפתח, יד אחת על השעון הגדול והשנייה מושטת קדימה — כאילו ידע שמישהו יעמוד בדיוק כאן. הוא נושם לאט מאוד, כמו ישן. הוא חי. הוא חיכה.",
    grandfatherHandEarly: "ידו של סבא על המפתח, קפואה באמצע סיבוב. כדי להשלים את הרגע צריך מפתח עם ארבע שיניים של זיכרונות, וקצב של מנגינה.",
    grandfatherAwake: "סבא פוקח עיניים באמצע משפט: ״...ולכן אני חייב להיכנס״. ואז הוא רואה אתכם, ומחייך חיוך של שבע שנים פחות דקה: ״לקח לך זמן״.",
    catPerchEarly: "ראש השעון הגדול, מקום מושלם לחתולה. שעונית מסתכלת עליו בהערכה, אבל מחכה שהשעון ילך קדימה.",
    catGreatClock: "שעונית קופצת לראש השעון הגדול, מתכרבלת עליו ומגרגרת בקצב התקתוק החדש. היא בחרה את המקום שלה. (סוד)",
    eighthEarly: "הקיר חלק כאן. שבעה שקעים היו, שבעה שקעים יש. בינתיים.",
    eighthSeen: "על הדלת הגדולה מופיע שקע שמיני, שלא היה שם קודם, בצורת כוכב. שעונית מביאה מפתח כוכב קטן ומניחה אותו לרגליכם, כאילו זה הדבר הכי רגיל בעולם.",
    eighthAgain: "השקע השמיני מחכה בשקט. לא היום — היום חוגגים. אבל הוא שם, וזה אומר שהארכיון חושב אחרת ממה שסבא חשב.",
    finalEarly: "המפתח האחרון מחכה לשתי ידיים: אחת של סבא, אחת של השומר. קודם סבא צריך להתעורר, ואז לבחור איך הסיפור ממשיך.",
    finalReady: "סבא מניח יד על המפתח האחרון ומחכה ליד שלכם. ״ביחד״, הוא אומר. ״ככה משלימים רגע״.",
    stampFinalFound: "בול אחרון עם ציור של שעון גדול! היומן רשם.",
    completeTextEp5Keeper: "בחרתם להישאר שומרי הארכיון, לצד סבא. החדרים ששוחררו הפכו לתמונות בגלריה, השעון הגדול הולך קדימה, והשקע השמיני מחכה ליום שבו תהיו מוכנים. סבא מכין תה ואומר: ״עכשיו, ספר לי הכול מההתחלה״.",
    completeTextEp5Home: "בחרתם לקחת את סבא הביתה. הארכיון נרדם בשקט מאחורי הדלת, החדרים ששוחררו הפכו לתמונות בגלריה, ומפתח הכוכב של שעונית נשאר בכיס — למקרה שהשקע השמיני יקרא. בבית, סבא מסתכל על השעון ואומר: ״שבע ושבע. בדיוק בזמן לתה״." },
  journal: {
    seventhStart: ["החדר השביעי", "הסדנה המקורית של סבא, הפוכה: שעונים הולכים אחורה, אור קר, וסבא קפוא באמצע סיבוב מפתח. בתיק: זכוכית מגדלת, מנורת כרטיסן, עדשת כוכב וגלגל נגינה."],
    reverseRoom: ["החדר ההפוך", "כל השעונים הולכים אחורה. השעון הגדול סופר לאחור כבר שבע שנים, ועומד דקה אחת לפני אפס."],
    sealOrder: ["סדר החותמות", "מהחריטה ההפוכה: עיגול ●, כוכב ★, ירח ☾, משולש ▲, ריבוע ■. שני שקעים ריקים — של סבא ושל השומר."],
    sealsPlaced: ["חמישה חותמות במקומם", "חמשת השקעים נדלקו. שניים נשארו ריקים ומוארים: של סבא ושל השומר."],
    handprints: ["טביעות הידיים", "מנורת הכרטיסן גילתה את טביעות הידיים של סבא על הקיר, מובילות למגירה נעולה בצורת יד."],
    toothlessKey: ["המפתח בלי השיניים", "במגירה: מפתח שעון גדול בלי שיניים. השיניים הן זיכרונות של החפצים העוברים, בסדר החדרים."],
    keyAssembled: ["המפתח הגדול", "ארבע שיניים: חריטת 7:07, כרטיס ״הביתה״, כוכב חדש ושיר ערש. החפצים נשארו בתיק — המפתח רק זוכר אותם."],
    starStanding: ["הכוכב עומד", "דרך עדשת הכוכב: הכוכב המתקרב עומד במקום. הזמן עומד איתו, דקה לפני אפס, בדיוק כמו בחישוב של סבא."],
    rhythm: ["קצב המנגינה", "זהב ★, כחול ●, ורוד ▲, ירוק ■. מסובבים את המפתח נגד התקתוק, עם כל צליל, ועוצרים בין הצלילים."],
    grandfatherAwake: ["סבא ער", "השעון הגדול הולך קדימה. סבא התעורר באמצע משפט, מבוגר בשבע שנים פחות דקה, וחייך: ״לקח לך זמן״."],
    metaGrandfather: ["מסתורין סבא · מי בנה את הארכיון", "סבא מספר: לא הוא בנה את הארכיון. הוא רק שומר, כמו השומר עכשיו. מי בנה אותו לפניו — זאת שאלה לעונה הבאה."],
    metaEighth: ["השקע השמיני", "על הדלת הגדולה הופיע שקע שמיני בצורת כוכב, ושעונית הביאה מפתח כוכב קטן. הארכיון חושב אחרת."],
    endingKeeper: ["הבחירה · שומרי הארכיון", "נשארתם שומרי הארכיון לצד סבא. הגלריה פתוחה, השעון הולך קדימה, והשקע השמיני מחכה."],
    endingHome: ["הבחירה · הביתה", "לקחתם את סבא הביתה. הארכיון נרדם בשקט, ומפתח הכוכב נשאר בכיס למקרה שהשקע השמיני יקרא."],
    finalStamps: ["בולי הסיום", "בולים עם ציור שעון גדול, אחד בכל פינה נסתרת של החדר השביעי."],
    elephantReverse: ["הפיל במראה", "ציור פיל עם משקפי שמש, הפוך במראה, הולך אחורה בזמן ומחייך."],
    galleryStamps: ["גלריית החדרים", "כל החדרים ששוחררו וכל הבולים, מסודרים על קיר הגלריה כמו כוכבים."],
    catGreatClock: ["שעונית על השעון הגדול", "שעונית בחרה לישון על ראש השעון הגדול, מגרגרת בקצב התקתוק החדש."],
    goldenMinute: ["דקת הזהב", "סבא שמר דקה אחת בצד, בקופסה שכתוב עליה ״לשומר הבא״."] },
  ep5: {
    room: "פרק 5 · החדר השביעי",
    startText: "הדלת השביעית פתוחה. בפנים: הסדנה המקורית של סבא, הפוכה וקרה, שעונים הולכים אחורה, וסבא אליהו קפוא באמצע סיבוב מפתח. כל החפצים שעברו איתכם — זכוכית המגדלת, מנורת הכרטיסן, עדשת הכוכב וגלגל הנגינה — כבר בתיק. זה הפרק האחרון. לקח לך זמן.",
    start: "🗝️ להיכנס לחדר השביעי",
    completeTitle: "הסדרה הושלמה — סבא בבית!",
    nextEp: "🚪 פרקי הסדרה",
    codeTitle: "לסובב את המפתח הגדול",
    codeText: "ארבעה צלילים בקצב המנגינה מחדר הילדים. מסובבים נגד כיוון התקתוק, עם כל צליל, ועוצרים בין הצלילים. היומן רשם את הסדר, והמנגנון יכול להדגים שוב.",
    colourNames: { gold: "זהב ★", blue: "כחול ●", rose: "ורוד ▲", green: "ירוק ■" },
    creditsLabel: "⭐ קרדיטים",
    creditsTitle: "קרדיטים — הארכיון השביעי",
    creditsText: "הארכיון השביעי — סדרה מלאה בחמישה פרקים, גרסה 2.1.1.\nסיפור, חידות וציור בקוד: נבנה באהבה עבור שחר גבאי והילדים.\nשעונית החתולה: בתפקיד עצמה.\nנעם הפיל: הופעות אורח בכל פרק.\nסבא אליהו: לקח לו זמן, אבל הוא חזר.\nחלק מהעולמות של שחר — shaharworlds.win",
    seriesLine: function (done, total) {
      return "הסדרה המלאה · חמישה פרקים · הושלמו " + done + "/" + total + " · גרסה 2.1.1"; },
    totals: function (time, secrets, seals, done) {
      return "סיכום הסדרה — זמן כולל: " + time + " · סודות: " + secrets +
        " · חותמות: " + seals + "/7 · פרקים שהושלמו: " + done + "/5"; },
    obj: ["", "בחנו את השעונים ההולכים אחורה בסדנה ההפוכה ולמדו מה קרה לזמן כאן",
      "בזכוכית המגדלת קראו את החריטה ההפוכה על שולחן העבודה",
      "הדליקו את חמשת שקעי החותמות בסדר החריטה, בדלת שבעת השקעים",
      "במנורת הכרטיסן האירו את קיר טביעות הידיים",
      "פתחו את המגירה הנעולה בצורת יד וקחו את המפתח בלי השיניים",
      "הרכיבו את המפתח הגדול: שן אחת מכל חפץ עובר, בסדר החדרים",
      "בעדשת הכוכב הביטו בחלון בלי הנוף וראו את הכוכב עומד",
      "בגלגל הנגינה הפעילו את מנגנון קופסת הנגינה ולמדו את הקצב",
      "הכניסו את המפתח הגדול לשעון הגדול וסובבו בקצב המנגינה",
      "סבא ער. הקשיבו לו, ובחרו איך הסיפור ממשיך — שתי הדרכים טובות",
      "רגע האמת: סובבו יחד עם סבא את המפתח האחרון"],
    intro: [
      ["תקציר", "בחדר השען שחררתם את המורה ומצאתם את החותם הראשון. ברכבת של חצות החזרתם כרטיס עם יעד אחד — הביתה. במצפה האסטרונומית התעוררה ונתנה שם לכוכב חדש. בחדר הילדים הילד חייך בשינה, ושני חותמות שוחררו יחד. הדלת השביעית נסדקה."],
      ["החפצים העוברים", "בתיק שלכם: זכוכית המגדלת של סבא, מנורת הכרטיסן הדולקת, עדשת הכוכב וגלגל הנגינה. גם אם התחלתם ישר כאן, כולם שלכם. היום כל אחד מהם יעבוד — וביחד הם ירכיבו מפתח אחד."],
      ["המכתב", "״נכנסתי כדי לקנות לכם זמן. אל תבזבזו אותו על פחד״. עכשיו אתם יודעים למה סבא נכנס לחדר השביעי מרצונו: לעצור את הנעילה מבפנים, ולקנות שבע שנים. השנים נגמרו. נשארה דקה אחת."],
      ["החדר השביעי", "הסדנה המקורית של סבא, כמו החדר הראשון אבל הפוכה: אור קר, שעונים הולכים אחורה, צללים ארוכים. ככל שתתקדמו, הזהב הדהוי יתחמם. סבא קפוא כאן באמצע סיבוב מפתח, כי הוא עצמו חלק מהרגע."],
      ["שעונית", "שעונית כבר בפנים, מובילה לשולחן העבודה. היא לא קופאת בזמן, והיא חיכתה לרגע הזה בדיוק כמוכם. קדימה — השעונים ההולכים אחורה מחכים."]],
    grandfatherTalk: [
      ["סבא אליהו", "״...ולכן אני חייב להיכנס״. סבא ממצמץ, רואה אתכם, והחיוך שלו מתפשט לאט כמו שמש אחרי שבע שנים: ״לקח לך זמן״."],
      ["השומר", "השעון הגדול הולך קדימה. תק. תק. תק. סבא חי, מבוגר בשבע שנים פחות דקה, ועומד כאן ומחייך כאילו רק יצא לקנות חלב."],
      ["סבא אליהו", "״ידעתי שתבוא. השארתי לך חריטה, טביעות ידיים, ומפתח בלי שיניים — כי את השיניים רק מי ששחרר את החדרים יכול היה ליצור. ועכשיו, לפני המפתח האחרון, יש בחירה אחת. והיא שלך״."],
      ["מסתורין אחרון", "״אגב״, סבא אומר, ״אני לא בניתי את הארכיון. אני רק שומר, כמו שאתה עכשיו. מי בנה אותו לפניי — זאת כבר שאלה טובה לעונה הבאה״."]],
    choiceTitle: "הבחירה של השומר",
    choiceText: "סבא מניח יד על המפתח האחרון ומחכה. ״שתי הדרכים טובות״, הוא אומר. ״אחת נשארת כאן, עם הארכיון והגלריה והשקע השמיני. אחת הולכת הביתה, לתה ולמשפחה, והארכיון נרדם בשקט. אין תשובה לא נכונה. יש רק את הדרך שלך״.",
    choiceKeeper: "🗝️ להישאר שומרי הארכיון, לצד סבא",
    choiceHome: "🏠 לקחת את סבא הביתה",
    choiceNote: "אפשר לבחור בעכבר, בטאץ׳, בחצים ו־Enter, במקשים 1/2 או בג׳ויסטיק. שתי הבחירות טובות, וכל אחת נותנת סוף אחר.",
    choiceTalkKeeper: [
      ["הבחירה", "״נשארים״, אתם אומרים. סבא צוחק: ״ידעתי. יש לך עיניים של שומר״."],
      ["השקע השמיני", "על הדלת הגדולה מופיע שקע שמיני בצורת כוכב, שלא היה שם קודם. שעונית מביאה מפתח כוכב קטן ומניחה אותו לרגליכם. סבא מרים גבה: ״חשבתי שסגרנו את כל החדרים. כנראה הארכיון חושב אחרת״."],
      ["המפתח האחרון", "״אבל קודם״, סבא אומר ומניח יד על המפתח האחרון, ״נסיים את הרגע הזה. ביחד״."]],
    choiceTalkHome: [
      ["הבחירה", "״הביתה״, אתם אומרים. סבא נושם עמוק, כאילו חיכה לשמוע את המילה הזאת שבע שנים: ״הביתה. איזו מילה יפה. כתבת אותה פעם על כרטיס, נכון?״"],
      ["השקע השמיני", "על הדלת הגדולה מופיע שקע שמיני בצורת כוכב, שלא היה שם קודם. שעונית מביאה מפתח כוכב קטן ומניחה אותו לרגליכם. סבא מחייך: ״חשבתי שסגרנו את כל החדרים. כנראה הארכיון חושב אחרת. נשמור את המפתח בכיס, למקרה שיקרא״."],
      ["המפתח האחרון", "״אבל קודם״, סבא אומר ומניח יד על המפתח האחרון, ״נסיים את הרגע הזה. ביחד, ואז הביתה״."]],
    endingKeeper: [
      ["רגע האמת", "שתי ידיים על מפתח אחד. סיבוב אחד, לאט, בקצב המנגינה. החדר מתחמם, הצבע חוזר, והשעון הגדול עוצר על דקה אחת לפני אפס — ואז ממשיך קדימה, רגיל, כמו שעון שסיים משמרת."],
      ["גלריית הארכיון", "החדרים ששוחררו הופכים לתמונות בגלריה: סדנה, רכבת, מצפה, חדר ילדים, וחדר שביעי אחד מואר. שעונית ישנה על ראש השעון הגדול."],
      ["סבא אליהו", "״עכשיו״, סבא אומר ומוזג תה לשניים, ״ספר לי הכול מההתחלה. ומחר נבדוק מה זה השקע השמיני הזה״."]],
    endingHome: [
      ["רגע האמת", "שתי ידיים על מפתח אחד. סיבוב אחד, לאט, בקצב המנגינה. החדר מתחמם, הצבע חוזר, והשעון הגדול עוצר על דקה אחת לפני אפס — ואז ממשיך קדימה, רגיל, כמו שעון שסיים משמרת."],
      ["הדרך הביתה", "הדלת נפתחת לארכיון מואר, ומשם למעלה, לעיר, לבוקר. סבא עוצר בפתח, מסתכל על השמיים ואומר: ״שבע שנים. והכוכב הזה עדיין שם. טוב״."],
      ["סבא אליהו", "בבית, סבא מסתכל על שעון הקיר: שבע ושבע. ״בדיוק בזמן לתה״, הוא אומר. ובכיס שלכם, מפתח כוכב קטן מחכה בשקט — למקרה שהשקע השמיני יקרא."]],
    hints: {
      1: ["שעונית מסתכלת על השעונים ההולכים אחורה.", "לחצו על השעונים בסדנה ההפוכה.", "סדנה הפוכה ← שעונים הולכים אחורה ← היומן רושם."],
      2: ["החריטה הפוכה וקטנה. משהו מהחדר הראשון מגדיל.", "בחרו את זכוכית המגדלת מהתיק ולחצו על שולחן העבודה ההפוך.", "זכוכית מגדלת + שולחן עבודה = סדר החותמות ביומן."],
      3: ["חמישה סמלים, בסדר החריטה. היומן זוכר.", "בדלת שבעת השקעים, לחצו על השקעים בסדר שנרשם ביומן.", "עיגול ●, כוכב ★, ירח ☾, משולש ▲, ריבוע ■."],
      4: ["טביעות ידיים רואים באור מיוחד, מהרכבת.", "בחרו את מנורת הכרטיסן מהתיק ולחצו על קיר טביעות הידיים.", "מנורת כרטיסן + קיר = טביעות הידיים של סבא."],
      5: ["הטביעות מובילות למגירה בצורת יד.", "לחצו על המגירה הנעולה בשולחן הרכבת המפתח.", "מגירה בצורת יד ← מפתח בלי שיניים."],
      6: ["השיניים הן זיכרונות, בסדר החדרים.", "בחרו כל חפץ עובר מהתיק, לפי הסדר, ולחצו על מעמד המפתח.", "זכוכית מגדלת, מנורה, עדשת כוכב, גלגל נגינה — ארבע שיניים."],
      7: ["החלון בלי נוף, אבל עדשה מהמצפה רואה רחוק.", "בחרו את עדשת הכוכב מהתיק ולחצו על החלון בלי הנוף.", "עדשת כוכב + חלון = הכוכב עומד במקום."],
      8: ["המנגנון שקט. הלב שלו בא מחדר הילדים.", "בחרו את גלגל הנגינה מהתיק ולחצו על מנגנון קופסת הנגינה.", "גלגל נגינה + מנגנון = קצב המנגינה ביומן."],
      9: ["הקצב חשוב יותר מהכוח.", "בחרו את המפתח הגדול מהתיק, לחצו על השעון הגדול, וסובבו בקצב.", "זהב ★, כחול ●, ורוד ▲, ירוק ■ — וסבא מתעורר."],
      10: ["שתי הדרכים טובות. אין תשובה לא נכונה.", "הקשיבו לסבא ובחרו: להישאר שומרים, או לקחת אותו הביתה.", "בחרו את הדרך שלכם — כל בחירה נותנת סוף אחר וטוב."],
      11: ["שתי ידיים על מפתח אחד.", "לחצו על המפתח האחרון ליד השעון הגדול, יחד עם סבא.", "מפתח אחרון + סבא + אתם = הסדרה הושלמה."] } }
},
en: {
  zones: { mirrorWorkshop: "The reversed workshop", sealSockets: "Door of seven sockets",
    handprintWall: "Handprint wall", keyTable: "Key-assembly table",
    windowless: "The window with no view", greatClock: "The great clock & Grandfather" },
  hs: { reversedClocks: "Clocks running backward", mirrorTea: "Reversed tea corner",
    reversedBooks: "Reversed books", reversedPlant: "Reversed plant",
    mirrorBench: "Reversed workbench", mirrorElephant: "Mirror with an elephant drawing",
    sealFrameStamp: "Door frame", sealDoorMain: "Door of seven sockets",
    socketCircle: "Circle socket ●", socketStar: "Star socket ★",
    socketMoon: "Moon socket ☾", socketTriangle: "Triangle socket ▲",
    socketSquare: "Square socket ■", socketGrandfather: "Grandfather's socket",
    socketKeeper: "The Keeper's socket", galleryWall: "Gallery of rooms",
    wallLamp: "Unlit wall lamp", handprintTrail: "Handprint wall",
    wallPhotoSeven: "Photograph of seven sockets", floorPrints: "Prints on the floor",
    archiveTable: "Archive table", keyTools: "Clockmaker's tools",
    keyBlankStand: "Toothless-key stand", toothSlots: "Key-tooth slots",
    lockedDrawer: "Hand-shaped locked drawer", drawerShelf: "Shelf under the table",
    memoryFrames: "Memory frames", starChart7: "Old star chart",
    windowlessMain: "Window with no view", approachingStar: "The approaching star",
    windowSill7: "Seventh window sill", curtainReverse: "Frozen curtain",
    grandfatherFigure: "Grandfather Eliyahu", grandfatherHand: "Grandfather's hand on the key",
    greatClockMain: "The great clock", catPerch: "Top of the great clock",
    musicMechanism: "Music-box mechanism", finalKeyStand: "The final key",
    eighthSocket: "The eighth socket" },
  items: { toothlessKey: "Toothless key", greatKey: "The great key",
    starKey: "Little star key", goldenMinute: "The golden minute" },
  cap: { forwardTick: "[ticking forward, at last]", greatChime: "[deep chime of the great clock]",
    keyTooth: "[a key tooth forms from a memory]", eighthSocket: "[a new socket opens in the door]",
    choiceBell: "[soft choice bell]", grandfatherVoice: "[Grandfather's voice, alive and smiling]" },
  msg: {
    reverseSeen: "Every clock here runs backward, slowly and surely, as if time itself were walking home from the end to the beginning. This is Grandfather's original workshop — the same workshop from episode 1, but reversed. Shaonit leads to the workbench. The journal recorded it.",
    reverseAgain: "Tick. Tick. Tick. Backward. One minute before zero, and the great clock has held its breath for seven years.",
    mirrorTea: "A reversed tea corner: the teapot pours upward, and the cups wait in reverse order. Grandfather would surely laugh at this.",
    reversedBooks: "Clock books written from the end to the beginning. In the margins, in a young hand: \"If you reached here, you did not lose time. You bought it.\"",
    reversedPlant: "The plant grows downward, its roots searching for sky. No key hides under it this time — the key is already yours, in every item you collected.",
    mirrorElephant: "In the mirror, a drawing of an elephant with sunglasses — but reversed, as if walking backward through time and smiling. Shaonit pretends this is normal. (secret)",
    benchNeedMag: "On the workbench is a reversed engraving, small and dense. You need something to enlarge it — something that travelled with you from the first room.",
    sealOrderSeen: "Through the magnifying glass the engraving flips and reads: \"Five seals, five symbols, in this order: circle ●, star ★, moon ☾, triangle ▲, square ■. Two sockets will stay empty — one mine, one yours.\" The journal recorded the order.",
    sealOrderAgain: "The engraving: circle ●, star ★, moon ☾, triangle ▲, square ■. Two empty sockets — Grandfather's and the Keeper's.",
    socketEarly: "The socket is cold and waiting. First you need the order — the reversed engraving on the workbench knows it.",
    socketProgress: "The socket lights with warm golden light. One more seal in place.",
    socketWrong: "The lights dim gently and reset. No harm — the journal remembers the engraving's order.",
    sealsPlaced: "The five seals light together, and the door breathes. Two sockets stay empty and quietly lit: one Grandfather's, one yours. On the nearby wall, something begins to show in a special light.",
    socketGrandfather: "Grandfather's socket. It is empty because Grandfather himself is the seal — he holds the moment from inside.",
    socketKeeper: "The Keeper's socket. It is empty because you are here, outside, and that is exactly what this moment needs.",
    sealDoorMain: "A door with seven sockets. Five wait for the right order, two wait for the right people.",
    galleryEarly: "Empty frames on the wall, waiting for pictures of released rooms. First, the five seals.",
    galleryStamps: "The gallery fills: the clockmaker's room, the train, the observatory, the children's room — and every stamp you collected on the way, arranged like stars. (secret)",
    wallLamp: "An unlit wall lamp. The light that reveals hidden things here does not come from the wall — it comes from your bag, from the midnight train.",
    handprintsFaint: "On the wall is something pale, almost handprints. In ordinary light you cannot see them. The conductor lantern sees such things.",
    handprintsSeen: "In the conductor lantern's light, Grandfather's handprints glow on the wall, one after another, leading straight to a locked drawer at the key-assembly table. He walked here, hand after hand, seven years ago. The journal recorded it.",
    handprintsAgain: "Grandfather's handprints glow and lead to the drawer at the key-assembly table.",
    floorPrints: "Little Shaonit prints, walking backward and forward at the same time. She belongs to the whole archive.",
    wallPhotoSeven: "The photograph from the hidden drawer, here in a large version: young Grandfather beside a door with seven sockets. \"The first seal is a beginning, not an end.\" Now you understand why.",
    archiveTable: "On the archive table wait copies of everything you collected: magnifying glass, conductor lantern, star lens and music cylinder. Even if you started right here, nothing is missing — nobody gets stuck over an item they did not collect.",
    keyTools: "Clockmaker's tools in a reversed row: screwdrivers, tweezers, and one gear missing a tooth, in memory of the first room.",
    drawerLocked7: "A drawer locked with a hand-shaped lock. It will open only for someone who followed Grandfather's handprints.",
    drawerOpen7: "Your hand fits into the hand-shaped lock — and it opens, as if it waited for exactly this hand. Inside, on blue velvet: a great clock key, with no teeth at all.",
    toothlessTaken: "The toothless key is yours. Its teeth are not metal — they are memories. Every item that travelled with you from episode to episode can give it one tooth, without leaving your bag.",
    drawerEmpty7: "The drawer is empty, but the velvet still keeps the key's shape.",
    drawerShelf: "A shelf under the table, with little boxes labelled by year. All empty, except one that says: \"For the next Keeper.\"",
    goldenMinute: "Inside the \"For the next Keeper\" box: a little golden minute, frozen and shining. Grandfather kept one minute aside, just in case. (challenge secret)",
    memoryFrames: "Four frames: a pocket watch, a train ticket, a new star and a music box. Every room you released, smiling from the wall.",
    keyStandEarly: "An empty key stand, with four slots shaped like familiar items. First, the toothless key from the drawer.",
    toothNeedKey: "The slots wait for the toothless key. It is in the locked drawer, following the handprints.",
    toothWrongOrder: "The key hums gently. The teeth form in the order of the rooms: first the item from the first room, then the train, the observatory and the children's room. The journal knows.",
    toothMagnifier: "The magnifying glass touches the key, and a first tooth forms from the memory of the 7:07 engraving. The glass stays in your bag — the key only remembers it. (1/4)",
    toothLantern: "The conductor lantern lights the key, and a second tooth forms from the memory of the ticket that says \"Home.\" The lantern stays lit in your bag. (2/4)",
    toothStarLens: "The star lens breaks a little beam across the key, and a third tooth forms from the memory of the new star. The lens stays yours. (3/4)",
    toothCylinder: "The music cylinder turns once, and a fourth tooth forms from the memory of the lullaby. The cylinder stays in your bag, humming. (4/4)",
    keyAssembled: "Four teeth, four memories, one great warm key in your hand. This is the key Grandfather could not assemble alone — because only you released those rooms.",
    toothSlots: "Four slots: magnifying glass, conductor lantern, star lens, music cylinder. In the order of the rooms, as Grandfather planned.",
    windowlessFaint: "A window with no view: only blue, cold fog. Something far away stands there and does not move. A special lens from the observatory can see it.",
    starSeen: "Through the star lens, the fog opens: the approaching star stands still, exactly as Grandfather's calculation said. Time stands with it, waiting for you. Now you need the melody's rhythm.",
    starAgain: "The star stands still and waits. One minute before zero, exactly as in the calculation.",
    starChart7: "An old star chart, with one star circled in Grandfather's hand. Beside it: \"It is not coming to destroy. It is coming to meet.\"",
    curtainReverse: "A curtain frozen mid-reverse-motion. Behind it only window, fog, and one waiting star.",
    musicMechEarly: "A great music-box mechanism, silent. It is missing its heart — one music cylinder that travelled with you from the children's room.",
    rhythmHeard: "The music cylinder enters the mechanism, and the whole melody wakes: gold ★, blue ●, rose ▲, green ■. That is the rhythm for turning the great key — with each note, pausing between notes. The journal recorded it.",
    rhythmAgain: "The melody again: gold ★, blue ●, rose ▲, green ■. Turn with each note, pause between notes.",
    clockNeedKey: "The great clock ticks backward, one minute before zero. Its keyhole is exactly your great key's shape — but first you need the melody's rhythm.",
    clockNeedRhythm: "The key fits, but turning without rhythm would only stop time again. First, the music-box mechanism beside the clock.",
    clockInsertKey: "The great key enters the clock with a deep click. Now turn against the ticking, slowly, in the melody's rhythm: gold ★, blue ●, rose ▲, green ■. A mistake only pauses, never punishes.",
    rhythmWrong: "The key pauses gently. No harm — rhythm matters more than strength. Gold, blue, rose, green, as in the melody.",
    grandfatherFrozen: "Grandfather Eliyahu, frozen mid-turn of a key, one hand on the great clock and the other reaching forward — as if he knew someone would stand exactly here. He breathes very slowly, like someone asleep. He is alive. He waited.",
    grandfatherHandEarly: "Grandfather's hand on the key, frozen mid-turn. To complete the moment you need a key with four memory teeth, and a melody's rhythm.",
    grandfatherAwake: "Grandfather opens his eyes mid-sentence: \"...and so I must go in.\" Then he sees you, and smiles a smile of seven years minus one minute: \"Took you long enough.\"",
    catPerchEarly: "The top of the great clock, a perfect place for a cat. Shaonit looks at it appreciatively, but waits for the clock to run forward.",
    catGreatClock: "Shaonit leaps to the top of the great clock, curls up on it and purrs in the rhythm of the new ticking. She has chosen her place. (secret)",
    eighthEarly: "The wall is smooth here. Seven sockets there were, seven sockets there are. For now.",
    eighthSeen: "On the great door appears an eighth socket, which was not there before, star-shaped. Shaonit brings a little star key and lays it at your feet, as if it were the most ordinary thing in the world.",
    eighthAgain: "The eighth socket waits quietly. Not today — today we celebrate. But it is there, and that means the archive thinks otherwise than Grandfather thought.",
    finalEarly: "The final key waits for two hands: one Grandfather's, one the Keeper's. First Grandfather must wake, and then you choose how the story continues.",
    finalReady: "Grandfather lays a hand on the final key and waits for yours. \"Together,\" he says. \"That is how you complete a moment.\"",
    stampFinalFound: "A final stamp with a great-clock drawing! The journal recorded it.",
    completeTextEp5Keeper: "You chose to stay Keepers of the archive, beside Grandfather. The released rooms became pictures in the gallery, the great clock runs forward, and the eighth socket waits for the day you are ready. Grandfather makes tea and says: \"Now, tell me everything from the beginning.\"",
    completeTextEp5Home: "You chose to take Grandfather home. The archive sleeps quietly behind the door, the released rooms became pictures in the gallery, and Shaonit's star key stays in your pocket — in case the eighth socket calls. At home, Grandfather looks at the clock and says: \"Seven-oh-seven. Just in time for tea.\"" },
  journal: {
    seventhStart: ["The seventh room", "Grandfather's original workshop, reversed: clocks running backward, cold light, and Grandfather frozen mid-turn of a key. In your bag: magnifying glass, conductor lantern, star lens and music cylinder."],
    reverseRoom: ["The reversed room", "Every clock runs backward. The great clock has counted down for seven years, and stands one minute before zero."],
    sealOrder: ["The seal order", "From the reversed engraving: circle ●, star ★, moon ☾, triangle ▲, square ■. Two empty sockets — Grandfather's and the Keeper's."],
    sealsPlaced: ["Five seals in place", "The five sockets lit up. Two stayed empty and lit: Grandfather's and the Keeper's."],
    handprints: ["The handprints", "The conductor lantern revealed Grandfather's handprints on the wall, leading to a hand-shaped locked drawer."],
    toothlessKey: ["The toothless key", "In the drawer: a great clock key with no teeth. The teeth are memories of the carry items, in the order of the rooms."],
    keyAssembled: ["The great key", "Four teeth: the 7:07 engraving, the \"Home\" ticket, a new star and a lullaby. The items stayed in your bag — the key only remembers them."],
    starStanding: ["The star stands still", "Through the star lens: the approaching star stands still. Time stands with it, one minute before zero, exactly as in Grandfather's calculation."],
    rhythm: ["The melody's rhythm", "Gold ★, blue ●, rose ▲, green ■. Turn the key against the ticking, with each note, pausing between notes."],
    grandfatherAwake: ["Grandfather awake", "The great clock runs forward. Grandfather woke mid-sentence, older by seven years minus one minute, and smiled: \"Took you long enough.\""],
    metaGrandfather: ["Grandfather mystery · who built the archive", "Grandfather tells: he did not build the archive. He is only a keeper, like the Keeper now. Who built it before him — a question for the next season."],
    metaEighth: ["The eighth socket", "On the great door appeared an eighth, star-shaped socket, and Shaonit brought a little star key. The archive thinks otherwise."],
    endingKeeper: ["The choice · Keepers of the archive", "You stayed Keepers of the archive beside Grandfather. The gallery is open, the clock runs forward, and the eighth socket waits."],
    endingHome: ["The choice · Home", "You took Grandfather home. The archive sleeps quietly, and the star key stays in your pocket in case the eighth socket calls."],
    finalStamps: ["Finale stamps", "Stamps with a great-clock drawing, one in each hidden corner of the seventh room."],
    elephantReverse: ["The elephant in the mirror", "An elephant drawing with sunglasses, reversed in the mirror, walking backward through time and smiling."],
    galleryStamps: ["Gallery of rooms", "Every released room and every stamp, arranged on the gallery wall like stars."],
    catGreatClock: ["Shaonit on the great clock", "Shaonit chose to sleep on top of the great clock, purring in the new ticking's rhythm."],
    goldenMinute: ["The golden minute", "Grandfather kept one minute aside, in a box that says \"For the next Keeper.\""] },
  ep5: {
    room: "Episode 5 · The Seventh Room",
    startText: "The seventh door is open. Inside: Grandfather's original workshop, reversed and cold, clocks running backward, and Grandfather Eliyahu frozen mid-turn of a key. Every carry item — the magnifying glass, conductor lantern, star lens and music cylinder — is already in your bag. This is the final episode. Took you long enough.",
    start: "🗝️ Enter the seventh room",
    completeTitle: "The series is complete — Grandfather is home!",
    nextEp: "🚪 Episodes",
    codeTitle: "Turn the great key",
    codeText: "Four notes in the children's-room melody's rhythm. Turn against the ticking, with each note, pausing between notes. The journal recorded the order, and the mechanism can demo it again.",
    colourNames: { gold: "Gold ★", blue: "Blue ●", rose: "Rose ▲", green: "Green ■" },
    creditsLabel: "⭐ Credits",
    creditsTitle: "Credits — The Seventh Archive",
    creditsText: "The Seventh Archive — the complete five-episode series, version 2.1.1.\nStory, puzzles and code-drawn scenes: built with love for Shahar Gabay and the children.\nShaonit the cat: as herself.\nNoam the elephant: guest appearances in every episode.\nGrandfather Eliyahu: took him long enough, but he came back.\nPart of ShaharWorlds — shaharworlds.win",
    seriesLine: function (done, total) {
      return "The complete series · five episodes · completed " + done + "/" + total + " · version 2.1.1"; },
    totals: function (time, secrets, seals, done) {
      return "Series totals — total time: " + time + " · secrets: " + secrets +
        " · seals: " + seals + "/7 · episodes completed: " + done + "/5"; },
    obj: ["", "Examine the backward-running clocks in the reversed workshop and learn what happened to time here",
      "With the magnifying glass, read the reversed engraving on the workbench",
      "Light the five seal sockets in the engraving's order, at the door of seven sockets",
      "With the conductor lantern, light the handprint wall",
      "Open the hand-shaped locked drawer and take the toothless key",
      "Assemble the great key: one tooth from every carry item, in the order of the rooms",
      "With the star lens, look through the window with no view and see the star standing still",
      "With the music cylinder, play the music-box mechanism and learn the rhythm",
      "Insert the great key into the great clock and turn in the melody's rhythm",
      "Grandfather is awake. Listen to him, and choose how the story continues — both ways are good",
      "The moment of truth: turn the final key together with Grandfather"],
    intro: [
      ["Recap", "In the clockmaker's room you released the teacher and found the first seal. On the midnight train you returned a ticket with one destination — Home. At the observatory the astronomer woke and named the new star. In the children's room the child smiled in his sleep, and two seals released together. The seventh door cracked open."],
      ["The carry items", "In your bag: Grandfather's magnifying glass, the lit conductor lantern, the star lens and the music cylinder. Even if you started right here, all of them are yours. Today each one will work — and together they will assemble one key."],
      ["The letter", "\"I went in to buy you time. Do not waste it on fear.\" Now you know why Grandfather entered the seventh room willingly: to stop the locking from inside, and buy seven years. The years are over. One minute remains."],
      ["The seventh room", "Grandfather's original workshop, like the first room but reversed: cold light, clocks running backward, long shadows. As you advance, the faded gold will warm. Grandfather is frozen here mid-turn of a key, because he himself is part of the moment."],
      ["Shaonit", "Shaonit is already inside, leading to the workbench. She does not freeze in time, and she waited for this moment exactly like you. Forward — the backward clocks are waiting."]],
    grandfatherTalk: [
      ["Grandfather Eliyahu", "\"...and so I must go in.\" Grandfather blinks, sees you, and his smile spreads slowly like sun after seven years: \"Took you long enough.\""],
      ["The Keeper", "The great clock runs forward. Tick. Tick. Tick. Grandfather is alive, older by seven years minus one minute, standing here smiling as if he only went out for milk."],
      ["Grandfather Eliyahu", "\"I knew you would come. I left you an engraving, handprints, and a toothless key — because only someone who released the rooms could create its teeth. And now, before the final key, there is one choice. And it is yours.\""],
      ["A last mystery", "\"By the way,\" Grandfather says, \"I did not build the archive. I am only a keeper, like you are now. Who built it before me — that is a good question for the next season.\""]],
    choiceTitle: "The Keeper's choice",
    choiceText: "Grandfather lays a hand on the final key and waits. \"Both ways are good,\" he says. \"One stays here, with the archive and the gallery and the eighth socket. One goes home, to tea and family, and the archive sleeps quietly. There is no wrong answer. There is only your way.\"",
    choiceKeeper: "🗝️ Stay Keepers of the archive, beside Grandfather",
    choiceHome: "🏠 Take Grandfather home",
    choiceNote: "Choose with mouse, touch, arrows and Enter, keys 1/2, or gamepad. Both choices are good, and each gives a different ending.",
    choiceTalkKeeper: [
      ["The choice", "\"We stay,\" you say. Grandfather laughs: \"I knew it. You have a keeper's eyes.\""],
      ["The eighth socket", "On the great door appears an eighth socket, star-shaped, which was not there before. Shaonit brings a little star key and lays it at your feet. Grandfather raises an eyebrow: \"I thought we closed all the rooms. Apparently the archive thinks otherwise.\""],
      ["The final key", "\"But first,\" Grandfather says, laying a hand on the final key, \"let us finish this moment. Together.\""]],
    choiceTalkHome: [
      ["The choice", "\"Home,\" you say. Grandfather breathes deeply, as if he waited seven years to hear that word: \"Home. What a beautiful word. You wrote it on a ticket once, right?\""],
      ["The eighth socket", "On the great door appears an eighth socket, star-shaped, which was not there before. Shaonit brings a little star key and lays it at your feet. Grandfather smiles: \"I thought we closed all the rooms. Apparently the archive thinks otherwise. We will keep the key in a pocket, in case it calls.\""],
      ["The final key", "\"But first,\" Grandfather says, laying a hand on the final key, \"let us finish this moment. Together, and then home.\""]],
    endingKeeper: [
      ["The moment of truth", "Two hands on one key. One turn, slowly, in the melody's rhythm. The room warms, color returns, and the great clock stops one minute before zero — then continues forward, ordinary, like a clock that finished its shift."],
      ["The archive gallery", "The released rooms become pictures in the gallery: a workshop, a train, an observatory, a children's room, and one lit seventh room. Shaonit sleeps on top of the great clock."],
      ["Grandfather Eliyahu", "\"Now,\" Grandfather says, pouring tea for two, \"tell me everything from the beginning. And tomorrow we will check what this eighth socket is.\""]],
    endingHome: [
      ["The moment of truth", "Two hands on one key. One turn, slowly, in the melody's rhythm. The room warms, color returns, and the great clock stops one minute before zero — then continues forward, ordinary, like a clock that finished its shift."],
      ["The way home", "The door opens to a lit archive, and from there up, to the city, to morning. Grandfather pauses at the entrance, looks at the sky and says: \"Seven years. And that star is still there. Good.\""],
      ["Grandfather Eliyahu", "At home, Grandfather looks at the wall clock: seven-oh-seven. \"Just in time for tea,\" he says. And in your pocket, a little star key waits quietly — in case the eighth socket calls."]],
    hints: {
      1: ["Shaonit is looking at the backward-running clocks.", "Tap the clocks in the reversed workshop.", "Reversed workshop → backward clocks → the journal records."],
      2: ["The engraving is reversed and small. Something from the first room enlarges.", "Select the magnifying glass in your bag and tap the reversed workbench.", "Magnifying glass + workbench = the seal order in the journal."],
      3: ["Five symbols, in the engraving's order. The journal remembers.", "At the door of seven sockets, tap the sockets in the journal's order.", "Circle ●, star ★, moon ☾, triangle ▲, square ■."],
      4: ["Handprints are seen in a special light, from the train.", "Select the conductor lantern in your bag and tap the handprint wall.", "Conductor lantern + wall = Grandfather's handprints."],
      5: ["The prints lead to a hand-shaped drawer.", "Tap the locked drawer at the key-assembly table.", "Hand-shaped drawer → toothless key."],
      6: ["The teeth are memories, in the order of the rooms.", "Select each carry item in your bag, in order, and tap the key stand.", "Magnifying glass, lantern, star lens, music cylinder — four teeth."],
      7: ["The window has no view, but a lens from the observatory sees far.", "Select the star lens in your bag and tap the window with no view.", "Star lens + window = the star standing still."],
      8: ["The mechanism is silent. Its heart came from the children's room.", "Select the music cylinder in your bag and tap the music-box mechanism.", "Music cylinder + mechanism = the melody's rhythm in the journal."],
      9: ["Rhythm matters more than strength.", "Select the great key in your bag, tap the great clock, and turn in rhythm.", "Gold ★, blue ●, rose ▲, green ■ — and Grandfather wakes."],
      10: ["Both ways are good. There is no wrong answer.", "Listen to Grandfather and choose: stay Keepers, or take him home.", "Choose your way — each choice gives a different, good ending."],
      11: ["Two hands on one key.", "Tap the final key beside the great clock, together with Grandfather.", "Final key + Grandfather + you = the series is complete."] } }
}};
["he", "en"].forEach(function (lang) {
  var src = EP5_TEXT[lang], dst = T[lang];
  ["zones", "hs", "items", "cap"].forEach(function (k) {
    Object.keys(src[k]).forEach(function (id) { dst[k][id] = src[k][id]; });
  });
  Object.keys(src.msg).forEach(function (id) { dst.msg[id] = src.msg[id]; });
  Object.keys(src.journal).forEach(function (id) { dst.journalData[id] = src.journal[id]; });
  dst.ep5 = src.ep5;
});

/* ================= state ================= */
function defaultSettings() {
  return { lang: "he", sound: true, music: false, sparkles: true, motion: false,
           difficulty: "normal", textLarge: false };
}
function freshState(episode) {
  episode = episode === "ep5" ? "ep5" : episode === "ep4" ? "ep4" :
    episode === "ep3" ? "ep3" : episode === "ep2" ? "ep2" : "ep1";
  return { version: 6, episode: episode, started: false, introSeen: false,
    zone: episode === "ep5" ? "mirrorWorkshop" : episode === "ep4" ? "bed" :
      episode === "ep3" ? "telescope" : episode === "ep2" ? "platform" : "workbench",
    /* carry-over; direct start gets it too (ep5: all four carry items) */
    inventory: episode === "ep5" ? ["magnifier", "litLamp", "starLens", "musicCylinder"] :
      episode === "ep4" ? ["magnifier", "litLamp", "starLens"] :
      episode === "ep3" ? ["magnifier", "litLamp"] :
      episode === "ep2" ? ["magnifier"] : [],
    selected: null, flags: {},
    journal: episode === "ep5" ? ["seventhStart", "metaPhoto", "metaTicket", "metaCalc", "metaLetter"] :
      episode === "ep4" ? ["childStart", "metaPhoto", "metaTicket", "metaCalc", "childrenHook"] :
      episode === "ep3" ? ["obsStart", "metaPhoto", "metaTicket", "observatoryHook"] :
      episode === "ep2" ? ["trainStart", "metaPhoto", "trainNote"] : ["start"],
    hintsUsed: 0, hintTier: 0, secretsFound: [],
    playSeconds: 0, completed: false, soundProgress: 0, codeProgress: [],
    stationProgress: 0, progress: {}, updatedAt: 0,
    settings: defaultSettings() };
}
function snapshotState(st) {
  return { episode: st.episode, started: !!st.started, introSeen: !!st.introSeen,
    zone: st.zone, inventory: (st.inventory || []).slice(),
    flags: Object.assign({}, st.flags), journal: (st.journal || []).slice(),
    hintsUsed: st.hintsUsed || 0, hintTier: st.hintTier || 0,
    secretsFound: (st.secretsFound || []).slice(),
    playSeconds: st.playSeconds || 0, completed: !!st.completed,
    soundProgress: st.soundProgress || 0,
    codeProgress: (st.codeProgress || []).slice(),
    stationProgress: st.stationProgress || 0 };
}
function stashProgress() {
  if (!S.progress) S.progress = {};
  S.progress[S.episode] = snapshotState(S);
}
function applySnapshot(episode, snap, settings, progress) {
  var st = freshState(episode);
  if (snap) {
    ["started", "introSeen", "zone", "inventory", "flags", "journal",
     "hintsUsed", "hintTier", "secretsFound", "playSeconds", "completed",
     "soundProgress", "codeProgress", "stationProgress"].forEach(function (k) {
      if (snap[k] !== undefined) st[k] = snap[k];
    });
  }
  st.settings = settings || st.settings;
  st.progress = progress || {};
  st.selected = null;
  if (zoneOrderOf(episode).indexOf(st.zone) < 0) st.zone = freshState(episode).zone;
  return st;
}
function zoneOrderOf(episode) {
  var ep = EPISODES.filter(function (e) { return e.id === episode; })[0];
  return ep ? ep.zones : EP1.zones;
}
/* Normalize any loaded/cloud state (v2 payload, v3/v4/v5/v6 save) into v6 shape,
   preserving episodes 1-4 snapshots when migrating to the finale,
   preserving the other episode's snapshot when known. */
function normalizeState(raw, keepProgress) {
  raw = raw || {};
  var episode = raw.episode === "ep5" ? "ep5" : raw.episode === "ep4" ? "ep4" :
    raw.episode === "ep3" ? "ep3" : raw.episode === "ep2" ? "ep2" : "ep1";
  var progress = {};
  if (keepProgress) Object.keys(keepProgress).forEach(function (k) { progress[k] = keepProgress[k]; });
  if (raw.progress) Object.keys(raw.progress).forEach(function (k) { progress[k] = raw.progress[k]; });
  var settings = Object.assign(defaultSettings(), raw.settings || {});
  var st = applySnapshot(episode, raw, settings, progress);
  st.version = 6;
  st.updatedAt = raw.updatedAt || 0;
  if (raw.migratedFrom) st.migratedFrom = raw.migratedFrom;
  stashInto(st);
  return st;
}
function stashInto(st) {
  if (!st.progress) st.progress = {};
  st.progress[st.episode] = snapshotState(st);
}
var S = freshState(window.__archiveDefaultEpisode === "ep5" ? "ep5" :
  window.__archiveDefaultEpisode === "ep4" ? "ep4" :
  window.__archiveDefaultEpisode === "ep3" ? "ep3" :
  window.__archiveDefaultEpisode === "ep2" ? "ep2" : "ep1");
var slot = 1, loadSource = "empty", hadSave = false;
(function initLoad() {
  try {
    var r = window.ArchiveSave.load(1);
    loadSource = r.source;
    if (r.state) {
      S = normalizeState(r.state);
      hadSave = !!(S.started || S.inventory.length > 1 ||
        Object.keys(S.flags).length || S.completed);
      /* bundle defaults to its episode start screen even with an older save */
      var defEp = window.__archiveDefaultEpisode;
      if ((defEp === "ep2" || defEp === "ep3" || defEp === "ep4" || defEp === "ep5") &&
          S.episode !== defEp) {
        var prog = S.progress, settings = S.settings;
        var snap = prog[defEp] || null;
        S = applySnapshot(defEp, snap, settings, prog);
        if (!snap) S.started = false;
      }
    }
  } catch (e) {}
})();
function t() { return T[S.settings.lang]; }
function $(id) { return document.getElementById(id); }
function bind(id, ev, fn) { var e = $(id); if (e) e.addEventListener(ev, fn); }
function save() {
  S.version = 6;
  stashProgress();
  S.updatedAt = Date.now();
  var okSave = false;
  try { okSave = window.ArchiveSave.save(slot, S); } catch (e) {}
  try { window.ArchiveSync.enqueueSave(slot, S); } catch (e) {}
  try {
    var ind = $("savedIndicator");
    if (ind && okSave && window.__CT_DESKTOP__) {
      ind.textContent = "שומר לקובץ…";
    } else if (ind && okSave) {
      var d = new Date(S.updatedAt);
      ind.textContent = t().savedAt + " " +
        ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    }
  } catch (e) {}
  return okSave;
}
/* Never lose progress on close: save on hide/close too, not only on
   puzzle actions. */
try {
  window.addEventListener("beforeunload", function () { if (S.started) save(); });
  window.addEventListener("pagehide", function () { if (S.started) save(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && S.started) save();
  });
} catch (e) {}
function has(item) { return S.inventory.indexOf(item) >= 0; }
function give(item) { if (!has(item)) S.inventory.push(item); }
function take(item) { S.inventory = S.inventory.filter(function (i) { return i !== item; });
  if (S.selected === item) S.selected = null; }
function addJournal(id) { if (S.journal.indexOf(id) < 0) S.journal.push(id); }
function findSecret(id) {
  if (S.secretsFound.indexOf(id) >= 0) return false;
  S.secretsFound.push(id); return true;
}
function secretIds() { return S.episode === "ep5" ? SECRET_IDS_EP5 :
  S.episode === "ep4" ? SECRET_IDS_EP4 :
  S.episode === "ep3" ? SECRET_IDS_EP3 :
  S.episode === "ep2" ? SECRET_IDS_EP2 : SECRET_IDS; }
function secretTotal() { return secretIds().length + (S.settings.difficulty === "challenge" ? 1 : 0); }

/* current puzzle 1..11 derived from flags — no dead ends, order-safe */
function puzzle() {
  var f = S.flags;
  if (S.episode === "ep5") {
    if (!f.reverseSeen) return 1;
    if (!f.sealOrderSeen) return 2;
    if (!f.sealsPlaced) return 3;
    if (!f.handprintsSeen) return 4;
    if (!f.toothlessKeyTaken) return 5;
    if (!f.keyAssembled) return 6;
    if (!f.starSeen) return 7;
    if (!f.rhythmHeard) return 8;
    if (!f.grandfatherAwake) return 9;
    if (!f.endingChoice) return 10;
    return 11;
  }
  if (S.episode === "ep4") {
    if (!f.musicHeard) return 1;
    if (!f.woodenKeyTaken) return 2;
    if (!f.trainPartsTaken) return 3;
    if (!f.trainDone) return 4;
    if (!f.animalOrderSeen) return 5;
    if (!f.cylinderTaken) return 6;
    if (!f.melodyHeard) return 7;
    if (!f.drawingDone) return 8;
    if (!f.clockWound) return 9;
    if (!f.childSmiles) return 10;
    return 11;
  }
  if (S.episode === "ep3") {
    if (!f.telescopeSeen) return 1;
    if (!f.lensInstalled) return 2;
    if (!f.mapMarks) return 3;
    if (!f.starsDone) return 4;
    if (!f.starKeyTaken) return 5;
    if (!f.letterDrawerOpen) return 6;
    if (!f.calcRead) return 7;
    if (!f.beamOn) return 8;
    if (!f.lensDoorOpen) return 9;
    if (!f.astronomerAwake) return 10;
    return 11;
  }
  if (S.episode === "ep2") {
    if (!f.blankTicket) return 1;
    if (!f.ticketRead) return 2;
    if (!f.seatSat) return 3;
    if (!f.suitcaseOpen) return 4;
    if (!f.handprints) return 5;
    if (!f.conductorOpen || !f.deskChecked) return 6;
    if (!f.stationsDone) return 7;
    if (!f.clockTaken) return 8;
    if (!f.brakeReleased) return 9;
    if (!f.conductorAwake) return 10;
    return 11;
  }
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
function objective() {
  return (S.episode === "ep5" ? t().ep5.obj : S.episode === "ep4" ? t().ep4.obj :
    S.episode === "ep3" ? t().ep3.obj :
    S.episode === "ep2" ? t().ep2.obj : t().obj)[puzzle()];
}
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
  else if (name === "clack") { /* rhythmic wheel clack: ta-tak, ta-tak */
    [0, 0.16, 0.55, 0.71].forEach(function (w) {
      setTimeout(function () { noiseBurst(0.05, 0.055, 900); }, w * 1000);
    }); }
  else if (name === "whistle") { tone(587, 1.5, "sine", 0.08); tone(740, 1.5, "sine", 0.06, 0.04);
    tone(587, 2.0, "sine", 0.06, 1.7); tone(880, 2.0, "sine", 0.045, 1.74); }
  else if (name === "brakes") { noiseBurst(1.4, 0.09, 2600); tone(1560, 1.3, "sine", 0.035, 0, 620); }
  else if (name === "bell") { tone(1318, 0.9, "sine", 0.13); tone(1318, 0.9, "sine", 0.11, 0.42);
    tone(1975, 0.6, "sine", 0.05, 0.02); }
  else if (name === "punch") { noiseBurst(0.09, 0.14, 1500); tone(880, 0.16, "square", 0.06, 0.08); }
  else if (name === "suitcase") { tone(440, 0.09, "square", 0.06); tone(554, 0.09, "square", 0.06, 0.13);
    tone(659, 0.16, "square", 0.07, 0.26); }
  else if (name === "hum") [392, 440, 523, 440, 392].forEach(function (f, i) {
    tone(f, 0.7, "sine", 0.075, i * 0.34); });
  else if (name === "station") { tone(arg || 440, 1.2, "triangle", 0.13);
    tone((arg || 440) * 1.5, 0.9, "sine", 0.06, 0.05); }
  else if (name === "dome") { noiseBurst(1.1, 0.05, 300);
    tone(147, 1.6, "triangle", 0.07, 0.1, 196); }
  else if (name === "star") { tone(arg || 784, 1.8, "sine", 0.14);
    tone((arg || 784) * 2, 1.1, "sine", 0.05, 0.03);
    tone((arg || 784) * 1.5, 1.4, "sine", 0.04, 0.12); }
  else if (name === "beam") { tone(392, 1.8, "sine", 0.07, 0, 784);
    tone(587, 1.8, "sine", 0.05, 0.15, 1175); }
  else if (name === "lens") { tone(1046, 0.14, "square", 0.06);
    tone(1568, 0.3, "sine", 0.09, 0.08); }
  else if (name === "mirror") noiseBurst(0.7, 0.06, 1800);
  else if (name === "comet") [1318, 1568, 2093].forEach(function (f, i) {
    tone(f, 0.9, "sine", 0.08, i * 0.16); });
  else if (name === "musicBoxPartial") [784, 587, 659].forEach(function (f, i) {
    tone(f, 1.1, "sine", 0.13, i * 0.42); tone(f * 2, 0.7, "sine", 0.04, i * 0.42 + 0.02); });
  else if (name === "lullaby") MELODY_COLOURS.concat(MELODY_COLOURS.slice().reverse())
    .forEach(function (c, i) {
      tone(c.freq, 1.3, "sine", 0.12, i * 0.44);
      tone(c.freq * 2, 0.8, "sine", 0.035, i * 0.44 + 0.02);
      if (i % 2 === 0) tone(c.freq / 2, 1.5, "triangle", 0.05, i * 0.44);
    });
  else if (name === "toyTrain") {
    [0, 0.18, 0.6, 0.78, 1.2, 1.38].forEach(function (w) {
      setTimeout(function () { noiseBurst(0.05, 0.06, 1100); }, w * 1000);
    });
    tone(659, 0.9, "sine", 0.07, 0.25); tone(784, 0.9, "sine", 0.06, 0.3);
    tone(659, 1.3, "sine", 0.06, 1.5); tone(880, 1.3, "sine", 0.05, 1.55);
  }
  else if (name === "windClock") [0, 0.12, 0.24, 0.36].forEach(function (w, i) {
    setTimeout(function () { noiseBurst(0.04, 0.07, 1700); tone(880 + i * 110, 0.3, "sine", 0.06); }, w * 1000);
  });
  else if (name === "reverseTick") [0, 0.55, 1.1, 1.65].forEach(function (w, i) {
    setTimeout(function () { tone(1500 - i * 180, 0.09, "square", 0.05); noiseBurst(0.04, 0.05, 2200); }, w * 1000);
  });
  else if (name === "forwardTick") [0, 0.5, 1.0, 1.5].forEach(function (w, i) {
    setTimeout(function () { tone(1050 + i * 160, 0.09, "square", 0.045); noiseBurst(0.04, 0.04, 2000); }, w * 1000);
  });
  else if (name === "greatChime") { tone(196, 2.6, "sine", 0.18); tone(392, 2.2, "sine", 0.1, 0.05);
    tone(587, 1.9, "sine", 0.07, 0.1); tone(784, 1.6, "sine", 0.05, 0.16); }
  else if (name === "keyTooth") { tone(880, 0.5, "triangle", 0.12);
    tone(1175, 0.7, "sine", 0.09, 0.12); noiseBurst(0.08, 0.05, 2600); }
  else if (name === "eighthSocket") [784, 988, 1175, 1568].forEach(function (f, i) {
    tone(f, 1.1, "sine", 0.09, i * 0.17); });
  else if (name === "choiceBell") { tone(659, 1.2, "sine", 0.11);
    tone(988, 1.0, "sine", 0.06, 0.08); }
  else if (name === "grandfatherVoice") [330, 392, 494, 392].forEach(function (f, i) {
    tone(f, 0.8, "triangle", 0.09, i * 0.3); });
}
var lastSeventhTickAt = 0;
function seventhTick(now) {
  /* ep5 ambient: the great clock ticks backward until Grandfather
     wakes, then forward — captioned through sfx names when it turns */
  if (S.episode !== "ep5" || !S.started || !S.settings.sound) return;
  if (now - lastSeventhTickAt < 4200) return;
  lastSeventhTickAt = now;
  if (S.flags.grandfatherAwake) tone(1250, 0.07, "square", 0.02);
  else tone(1450, 0.07, "square", 0.018);
}
var lastClackAt = 0;
var lastStarChimeAt = 0;
function observatoryChime(now) {
  if (S.episode !== "ep3" || !S.started || !S.settings.sound || !S.settings.music) return;
  if (now - lastStarChimeAt < 7000) return;
  lastStarChimeAt = now;
  tone([784, 587, 659, 880][Math.floor(now / 7000) % 4], 2.2, "sine", 0.022);
}
var lastLullabyAt = 0;
function seasonAmbient(now) {
  if (S.episode !== "ep4" || !S.started || !S.settings.sound || !S.settings.music) return;
  if (now - lastLullabyAt < 11000) return;
  lastLullabyAt = now;
  tone(MELODY_COLOURS[Math.floor(now / 11000) % 4].freq, 2.4, "sine", 0.02);
}
function trainClack(now) {
  if (S.episode !== "ep2" || !S.started || !S.settings.sound || !S.settings.music) return;
  if (now - lastClackAt < 2600) return;
  lastClackAt = now;
  [0, 170, 560, 730].forEach(function (w) {
    setTimeout(function () { noiseBurst(0.045, 0.028, 850); }, w);
  });
}
function stopPad() {
  if (!padNodes) return;
  try {
    padNodes.os.forEach(function (o) { o.stop(); });
    padNodes.g.disconnect();
  } catch (e) {}
  padNodes = null;
}
function startPad() {
  /* Background music is OFF by default (Shahar, 28 Dec 2026: the
     ambient pad was annoying noise). Only the settings toggle,
     explicitly turned on by the player, starts it. */
  if (!S.settings.sound || !S.settings.music) return;
  var ac = audio(); if (!ac || padNodes) return;
  var flt = ac.createBiquadFilter(); flt.type = "lowpass";
  flt.frequency.value = 420; flt.connect(ac.destination);
  var g = ac.createGain();
  g.gain.setValueAtTime(0.0001, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0045, ac.currentTime + 2.5);
  g.connect(flt);
  var chord = S.episode === "ep5" ? [196, 262, 330, 392] :
    S.episode === "ep4" ? [262, 330, 392, 494] :
    S.episode === "ep3" ? [147, 220, 262, 349] :
    S.episode === "ep2" ? [174, 220, 262, 330] : [196, 247, 294];
  var os = chord.map(function (f) {
    var o = ac.createOscillator(); o.type = "sine"; o.frequency.value = f;
    o.connect(g); o.start(); return o;
  });
  padNodes = { g: g, os: os, flt: flt };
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
  if (pair === "blankTicket+magnifier") { readTicket(); return true; }
  if (pair === "grandfatherTicket+magnifier") {
    addJournal("metaTicket");
    detail("🎟️", t().items.grandfatherTicket, t().msg.conductorDesk);
    return true;
  }
  if (pair === "conductorLamp+matches") {
    take("conductorLamp"); take("matches"); give("litLamp");
    S.flags.lampLit = true; sfx("pickup"); toast(t().msg.lampLit, 5800);
    return true;
  }
  if (pair === "compassNeedle+stationClock") {
    take("compassNeedle"); take("stationClock"); give("stationClockReady");
    S.flags.needleFit = true; sfx("unlock"); toast(t().msg.needleFit, 6000);
    return true;
  }
  if (pair === "astroJournal+magnifier") { readCalc(); return true; }
  if (pair === "magnifier+storyBook") {
    if (S.flags.trainDone) S.flags.pageMissingSeen = true;
    detail("📖", t().items.storyBook, t().msg.pageMissing); return true;
  }
  if (pair === "starLens+storyBook") {
    detail("🔭", t().items.storyBook, t().msg.bookStarHint); return true;
  }
  if (pair === "magnifier+memoryClock") {
    addJournal("metaLetter");
    detail("🕰️", t().items.memoryClock, t().msg.letterRead); return true;
  }
  if (pair === "memoryClock+musicBox") {
    toast(t().msg.clockPlaced, 6000); return true;
  }
  if (b === "toothlessKey" || a === "toothlessKey") {
    var toothItem = a === "toothlessKey" ? b : a;
    if (KEY_TEETH.indexOf(toothItem) >= 0) return assembleTooth(toothItem);
  }
  if (pair === "magnifier+starLens") {
    detail("🔭", t().items.starLens, t().msg.sealGiven); return true;
  }
  if (pair === "blankTicket+pen") {
    if (!S.flags.brakeReleased) { toast(t().msg.penEarly, 5600); return true; }
    take("blankTicket"); give("homeTicket"); S.flags.ticketWritten = true;
    sfx("pickup"); detail("🏠", t().items.homeTicket, t().msg.penWrite);
    return true;
  }
  return false;
}
function installHand() {
  if (!has("hand")) return false;
  take("hand"); S.flags.handInstalled = true;
  sfx("unlock"); toast(t().msg.handInstalled, 5600); return true;
}
function stampSecret(id) {
  if (findSecret(id)) {
    give("stamp");
    var ep2 = S.episode === "ep2", ep3 = S.episode === "ep3", ep4 = S.episode === "ep4",
      ep5 = S.episode === "ep5";
    addJournal(ep5 ? "finalStamps" : ep4 ? "toyStamps" : ep3 ? "starStamps" :
      ep2 ? "stationStamps" : "stamps"); sfx("pickup");
    var found = S.secretsFound.filter(function (x) {
      return ep5 ? ["stampMirror", "stampSockets", "stampWindowless"].indexOf(x) >= 0
        : ep4 ? ["stampBlocks", "stampWardrobe", "stampMoon"].indexOf(x) >= 0
        : ep3 ? ["stampMaps", "stampGlobe", "stampBalcony"].indexOf(x) >= 0
        : ep2 ? ["stampDining", "stampLuggage", "stampEngine"].indexOf(x) >= 0
                 : x.indexOf("stamp") === 0;
    }).length;
    toast("📮 " + (ep5 ? t().msg.stampFinalFound : ep4 ? t().msg.stampToyFound :
      ep3 ? t().msg.stampStarFound :
      ep2 ? t().msg.stampStationFound : t().msg.stampFound) +
      " (" + found + "/3)", 5200);
    afterChange(); return true;
  }
  return false;
}

/* ================= episode 2 puzzle logic ================= */
function readTicket() {
  var f = S.flags;
  if (!f.ticketRead) { f.ticketRead = true; addJournal("ticketSeat"); }
  detail("🎫", t().items.blankTicket, t().msg.ticketRead);
}
function seeStation(n) {
  var f = S.flags, L = t();
  if (!f.seatSat) { toast(L.msg.windowBlurred, 5400); return; }
  var names = ["stationHome", "stationSchool", "stationMarket", "stationSeaside", "stationObservatory"];
  var icons = ["🏠", "🎒", "🧺", "🌊", "🔭"];
  if (!f["stationSeen" + n]) {
    f["stationSeen" + n] = true; addJournal("station" + n);
    sfx("station", STATION_FREQ[STATION_ORDER[n - 1]]);
  }
  detail(icons[n - 1], L.hs[["carriageWindow", "platformSign", "diningWindow",
    "luggageWindow", "engineWindow"][n - 1]], L.msg[names[n - 1]]);
}
function stationTap(id) {
  var f = S.flags, L = t();
  if (!f.conductorOpen) { toast(L.msg.stationEarly, 5200); return; }
  if (f.stationsDone) { sfx("station", STATION_FREQ[id]); toast(L.msg.stationsDone, 5200); return; }
  sfx("station", STATION_FREQ[id]);
  if (STATION_ORDER[S.stationProgress] === id) {
    S.stationProgress++;
    if (S.stationProgress >= STATION_ORDER.length) {
      f.stationsDone = true; S.stationProgress = 0;
      addJournal("stationsOrder"); sfx("unlock");
      setTimeout(function () { sfx("clack"); }, 300);
      toast(L.msg.stationsDone, 6400);
    } else toast(L.msg.stationProgress + " (" + S.stationProgress + "/5)", 4800);
  } else {
    S.stationProgress = (id === STATION_ORDER[0]) ? 1 : 0;
    sfx("wrong"); toast(L.msg.stationWrong, 5800);
  }
  afterChange();
}
function momentOfTruthEp2() {
  S.flags.conductorAwake = true; take("homeTicket");
  give("seal2"); addJournal("conductorAwake"); addJournal("observatoryHook");
  sfx("punch"); setTimeout(function () { sfx("bell"); }, 350);
  setTimeout(function () { sfx("warm"); }, 800);
  toast(t().msg.momentTruth, 6200);
  setTimeout(function () {
    showDialogue(t().ep2.conductorTalk, function () { afterChange(); });
  }, 900);
  afterChange();
}
function useItemOnEp2(item, hs) {
  var f = S.flags, L = t();
  if (item === "magnifier" && hs === "bags" && has("blankTicket")) {
    readTicket(); afterChange(); return true;
  }
  if (item === "magnifier" && hs === "routeMap") {
    if (!f.conductorOpen) { toast(L.msg.conductorDoorLocked); return true; }
    if (findSecret("routeHidden")) addJournal("routeHidden");
    detail("🗺️", L.hs.routeMap, L.msg.routeHidden); afterChange(); return true;
  }
  if (item === "magnifier" && hs === "agePhotos") {
    addJournal("suitcaseCode"); detail("🖼️", L.hs.agePhotos, L.msg.agePhotos);
    afterChange(); return true;
  }
  if (item === "litLamp" && hs === "conductorDoor") {
    if (!f.handprints) {
      f.handprints = true; addJournal("handprints"); sfx("bell");
      toast(L.msg.handprints, 6400);
    } else toast(L.msg.conductorDoorNeedKey, 5200);
    afterChange(); return true;
  }
  if (item === "litLamp" && hs === "passengerWoman") {
    if (findSecret("humPassenger")) {
      addJournal("hum"); sfx("hum");
      detail("🎵", L.hs.passengerWoman, L.msg.humSecret);
    } else toast(L.msg.passengerWoman, 5200);
    afterChange(); return true;
  }
  if (item === "triangleKey" && hs === "conductorDoor") {
    if (f.conductorOpen) { toast(L.msg.already); return true; }
    if (!f.handprints) { toast(L.msg.conductorDoorLocked, 5600); return true; }
    f.conductorOpen = true; sfx("unlock");
    setTimeout(function () { sfx("drawer"); }, 180);
    toast(L.msg.conductorOpen, 6200); afterChange(); return true;
  }
  if (item === "scissors" && hs === "crate") {
    if (!f.stationsDone) { toast(L.msg.crateLocked, 5600); return true; }
    if (f.clockTaken) { toast(L.msg.crateEmpty); return true; }
    f.crateCut = true; f.clockTaken = true; give("stationClock");
    sfx("drawer"); toast(L.msg.crateCut, 6400); afterChange(); return true;
  }
  if (item === "stationClockReady" && hs === "clockMount") {
    f.clockPlaced = true; take("stationClockReady");
    toast(L.msg.clockPlaced, 5600); openClock("station");
    afterChange(); return true;
  }
  if (item === "stationClock" && hs === "clockMount") {
    toast(L.msg.clockNoNeedle, 5600); return true;
  }
  if ((item === "homeTicket" || item === "blankTicket") &&
      (hs === "conductorHand" || hs === "conductorFigure")) {
    if (f.conductorAwake) { toast(L.msg.sealGiven, 5600); return true; }
    if (item === "blankTicket" || !f.brakeReleased) {
      toast(f.brakeReleased ? L.msg.conductorHandEarly : L.msg.momentEarly, 5800);
      return true;
    }
    momentOfTruthEp2(); return true;
  }
  if (item === "seal2" && hs === "archiveDoorTrain") {
    if (!f.conductorAwake) { toast(L.msg.doorTrainLocked); return true; }
    finishEpisode(); return true;
  }
  toast(L.msg.wrong); sfx("wrong"); return false;
}
function activateEp2(hs) {
  var f = S.flags, L = t();
  switch (hs) {
    case "platformSign": zoomTo(255, 165, 1.5); seeStation(2); break;
    case "platformClock": sfx("tick"); toast(L.msg.platformClock, 5800); break;
    case "bench": zoomTo(290, 545, 1.5); toast(L.msg.bench, 6000); break;
    case "conductorFigure":
      zoomTo(815, 345, 1.35);
      toast(f.conductorAwake ? L.msg.sealGiven : L.msg.conductorFrozen, 6000); break;
    case "conductorHand":
      if (f.conductorAwake) toast(L.msg.sealGiven, 5600);
      else if (has("homeTicket") && f.brakeReleased) toast(L.msg.momentTruth, 4000);
      else toast(has("blankTicket") ? L.msg.momentEarly : L.msg.conductorHandEarly, 5800);
      break;
    case "archiveDoorTrain":
      zoomTo(1160, 310, 1.3);
      if (S.completed) toast(L.msg.completeText, 6200);
      else if (has("seal2")) toast(L.msg.doorTrainReady, 5600);
      else toast(L.msg.doorTrainLocked, 5600);
      break;
    case "bags":
      zoomTo(1000, 200, 1.55);
      if (!f.blankTicket) {
        f.blankTicket = true; give("blankTicket"); sfx("pickup");
        detail("🎫", L.items.blankTicket, L.msg.bagsSearch + " " + L.msg.ticketBlank);
      } else toast(L.msg.bagsAgain, 5200);
      break;
    case "carriageWindow": zoomTo(250, 200, 1.55); seeStation(1); break;
    case "agePhotos":
      zoomTo(615, 160, 1.6); addJournal("suitcaseCode");
      detail("🖼️", L.hs.agePhotos, L.msg.agePhotos); break;
    case "passengerBoy": toast(L.msg.passengerBoy, 5400); break;
    case "passengerWoman": toast(L.msg.passengerWoman, 5400); break;
    case "passengerOld": toast(L.msg.passengerOld, 5400); break;
    case "seat7":
      zoomTo(920, 510, 1.5);
      if (!f.ticketRead) toast(L.msg.seatEarly, 5600);
      else if (!f.seatSat) {
        f.seatSat = true; sfx("station", STATION_FREQ.home);
        setTimeout(function () { sfx("clack"); }, 400);
        seeStation(1);
      } else seeStation(1);
      break;
    case "otherSeats": toast(L.msg.otherSeats, 5200); break;
    case "conductorDoor":
      zoomTo(240, 325, 1.45);
      if (f.conductorOpen) toast(L.msg.conductorOpen, 5200);
      else if (f.handprints) toast(L.msg.conductorDoorNeedKey + " " + L.useOn, 5800);
      else if (has("litLamp")) toast(L.msg.conductorDoorLocked + " " + L.useOn, 5800);
      else toast(L.msg.conductorDoorLocked, 5600);
      break;
    case "stationBoard":
      if (!f.conductorOpen) toast(L.msg.stationEarly, 5200);
      else toast(f.stationsDone ? L.msg.stationsDone : L.msg.routeMap, 5800);
      break;
    case "stationBtnHome": stationTap("home"); break;
    case "stationBtnSchool": stationTap("school"); break;
    case "stationBtnMarket": stationTap("market"); break;
    case "stationBtnSeaside": stationTap("seaside"); break;
    case "stationBtnObservatory": stationTap("observatory"); break;
    case "routeMap":
      if (!f.conductorOpen) toast(L.msg.conductorDoorLocked, 5200);
      else detail("🗺️", L.hs.routeMap,
        S.secretsFound.indexOf("routeHidden") >= 0 ? L.msg.routeHidden : L.msg.routeMap);
      break;
    case "conductorDesk":
      zoomTo(990, 560, 1.55);
      if (!f.conductorOpen) toast(L.msg.conductorDoorLocked, 5200);
      else if (!f.deskChecked) {
        f.deskChecked = true; give("scissors"); give("pen"); give("grandfatherTicket");
        addJournal("metaTicket"); sfx("pickup");
        detail("🎟️", L.items.grandfatherTicket, L.msg.conductorDesk);
      } else toast(L.msg.conductorDeskAgain, 5200);
      break;
    case "conductorBell": sfx("bell"); toast(L.msg.bell, 5200); break;
    case "luggageWindow": zoomTo(240, 180, 1.55); seeStation(4); break;
    case "suitcase":
      zoomTo(610, 440, 1.55);
      if (!f.suitcaseOpen) { toast(L.msg.suitcaseLocked, 5200); openCode("suitcase"); }
      else if (!f.suitcaseLooted) {
        f.suitcaseLooted = true;
        give("conductorLamp"); give("triangleKey"); give("compassNeedle");
        sfx("pickup"); detail("🏮", L.items.conductorLamp, L.msg.suitcaseLoot);
      } else toast(L.msg.suitcaseEmpty, 5200);
      break;
    case "crate":
      zoomTo(1020, 440, 1.5);
      if (!f.stationsDone) toast(L.msg.crateLocked, 5800);
      else if (!f.clockTaken) toast(L.msg.crateRopes + " " + L.useOn, 5800);
      else toast(L.msg.crateEmpty, 5200);
      break;
    case "luggageTags":
      if (!stampSecret("stampLuggage")) toast(L.msg.luggageTags, 5400);
      break;
    case "parcels": toast(L.msg.parcels, 6000); break;
    case "diningWindow": zoomTo(280, 205, 1.55); seeStation(3); break;
    case "roundWindow":
      zoomTo(655, 175, 1.6);
      if (!f.seatSat) toast(L.msg.windowBlurred, 5400);
      else if (findSecret("noamWindow")) {
        addJournal("noam"); sfx("whistle");
        detail("🐘", L.hs.roundWindow, L.msg.noamWindow);
      } else toast(L.msg.roundWindow, 5400);
      break;
    case "menuStand":
      if (!stampSecret("stampDining")) toast(L.msg.menuStand, 5800);
      break;
    case "diningTable": sfx("steam"); toast(L.msg.diningTable, 5600); break;
    case "matchesBox":
      if (!has("matches") && !f.lampLit) {
        give("matches"); sfx("pickup"); toast(L.msg.matches, 5200);
      } else toast(L.msg.already, 4800);
      break;
    case "engineWindow": zoomTo(260, 190, 1.55); seeStation(5); break;
    case "gauges": toast(L.msg.gauges, 5200); break;
    case "brakeLever":
      zoomTo(1030, 370, 1.5);
      if (f.brakeReleased) toast(L.msg.brakeAgain, 5200);
      else if (!f.clockSet) { sfx("wrong"); toast(L.msg.brakeEarly, 5600); }
      else {
        f.brakeReleased = true; sfx("brakes");
        setTimeout(function () { sfx("whistle"); }, 700);
        toast(L.msg.brakePulled, 6400);
      }
      break;
    case "clockMount":
      zoomTo(660, 490, 1.55);
      if (f.clockSet) toast(L.msg.clockSet, 5600);
      else if (f.clockPlaced) openClock("station");
      else if (has("stationClockReady")) toast(L.msg.clockPlaced + " " + L.useOn, 5600);
      else toast(L.msg.clockMountEarly, 5600);
      break;
    case "coalScuttle":
      if (!stampSecret("stampEngine")) {
        if (S.settings.difficulty === "challenge" && findSecret("goldenPunch")) {
          give("goldenPunch"); sfx("pickup");
          detail("✨", L.items.goldenPunch, L.msg.goldenPunch);
        } else toast(L.msg.coalScuttle, 5200);
      }
      break;
    case "cat": sfx("cat"); catLead(); hint(true); break;
    default: toast(L.msg.wrong); break;
  }
  afterChange();
}

/* ================= episode 3 puzzle logic ================= */
function readCalc() {
  var f = S.flags;
  if (!f.calcRead) { f.calcRead = true; addJournal("metaCalc"); }
  sfx("star", 659);
  detail("📓", t().items.astroJournal, t().msg.calcRead);
}
function aimStar(area) {
  var f = S.flags, L = t();
  if (!f.lensInstalled) { toast(L.msg.aimEarlyLens, 5800); return; }
  if (!f.mapMarks) { toast(L.msg.aimEarlyMap, 5800); return; }
  var a = STAR_AREAS.filter(function (x) { return x.id === area; })[0];
  sfx("star", a.freq);
  if (f["star" + area]) { toast(L.msg.starAgain, 5200); return; }
  f["star" + area] = true;
  addJournal("star" + area);
  detail(a.shape, L.hs["aim" + area], L.msg["starFound" + area]);
  if (f.starNorth && f.starEast && f.starWest && !f.starsDone) {
    f.starsDone = true; addJournal("starsAll");
    setTimeout(function () { sfx("chime"); toast(L.msg.starsDone, 6800); }, 500);
  }
}
function ringTap(area) {
  var f = S.flags, L = t();
  if (!f.starsDone) { toast(L.msg.globeEarly, 5800); return; }
  var key = "ring" + area;
  f[key] = ((f[key] || 0) + 1) % 10;
  sfx("lens");
  toast(L.hs["ring" + area] + ": " + L.msg.ringTurn + " " + f[key], 3600);
}
function slotTap(n) {
  var f = S.flags, L = t();
  var key = "slot" + n;
  f[key] = ((f[key] || 0) + 1) % 3;
  sfx("lens");
  var names = { gold: ["זהב ★", "gold ★"], blue: ["כחול ●", "blue ●"],
                rose: ["ורוד ▲", "rose ▲"] };
  toast(L.hs["lensSlot" + n] + ": " + L.msg.slotTurn + " " +
    names[LENS_SLOT_COLORS[f[key]]][S.settings.lang === "he" ? 0 : 1], 3600);
}
function momentOfTruthEp3() {
  S.flags.astronomerAwake = true; take("starKey");
  give("seal3"); give("starLens");
  addJournal("astronomerAwake"); addJournal("childrenHook");
  sfx("star", 880);
  setTimeout(function () { sfx("warm"); }, 500);
  toast(t().msg.momentTruth, 6800);
  setTimeout(function () {
    showDialogue(t().ep3.astroTalk, function () { afterChange(); });
  }, 900);
  afterChange();
}
function useItemOnEp3(item, hs) {
  var f = S.flags, L = t();
  if ((item === "lensRound" || item === "lensSquare" || item === "lensTriangle") &&
      (hs === "telescopeMount" || hs === "telescopeMain" || hs === "telescopeEyepiece")) {
    if (f.lensInstalled) { toast(L.msg.mountFull, 5200); return true; }
    if (item !== "lensRound") {
      sfx("wrong"); toast(L.msg.lensWrongShape, 6000); return true;
    }
    take("lensRound"); f.lensInstalled = true; f.telescopeSeen = true;
    addJournal("lensShape"); sfx("lens");
    setTimeout(function () { sfx("star", 784); }, 300);
    detail("🔭", L.hs.telescopeEyepiece, L.msg.lensInstalled);
    afterChange(); return true;
  }
  if (item === "litLamp" && hs === "starMap") {
    if (!f.mapSeen) { f.mapSeen = true; addJournal("mapMissing"); }
    if (!f.mapMarks) {
      f.mapMarks = true; addJournal("mapMarks"); sfx("bell");
      detail("🏮", L.hs.starMap, L.msg.starMapMarks);
    } else toast(L.msg.starMapAgain, 5600);
    afterChange(); return true;
  }
  if (item === "magnifier" && hs === "starMap") {
    if (!f.mapSeen) { f.mapSeen = true; addJournal("mapMissing"); }
    detail("🗺️", L.hs.starMap, f.mapMarks ? L.msg.starMapAgain : L.msg.starMapMissing);
    afterChange(); return true;
  }
  if (item === "magnifier" && hs === "globeBase") {
    if (findSecret("globeInitials")) addJournal("globeSecret");
    detail("🔍", L.hs.globeBase, L.msg.globeInitials);
    afterChange(); return true;
  }
  if (item === "magnifier" && hs === "journalOnDesk") {
    if (!f.letterDrawerOpen) { toast(L.msg.journalEarly, 5600); return true; }
    readCalc(); afterChange(); return true;
  }
  if (item === "cloth" && hs === "mirror") {
    if (f.mirrorClean) { toast(L.msg.mirrorAgain, 5200); return true; }
    f.mirrorClean = true; sfx("mirror");
    toast(L.msg.mirrorCleaned, 7000); afterChange(); return true;
  }
  if (item === "starKey" && (hs === "astronomerHand" || hs === "astronomer")) {
    if (f.astronomerAwake) { toast(L.msg.sealGiven, 5600); return true; }
    if (!f.lensDoorOpen) { toast(L.msg.keyEarlyDoor, 6200); return true; }
    if (!f.keyGiven) {
      f.keyGiven = true; sfx("lens"); toast(L.msg.keyGiven, 6400);
    } else toast(L.msg.keyGiven, 5600);
    afterChange(); return true;
  }
  if (item === "seal3" && hs === "archiveDoorObs") {
    if (!f.astronomerAwake) { toast(L.msg.archiveDoorLocked); return true; }
    finishEpisode(); return true;
  }
  toast(L.msg.wrong); sfx("wrong"); return false;
}
function activateEp3(hs) {
  var f = S.flags, L = t();
  switch (hs) {
    case "domeSlit": zoomTo(640, 120, 1.4); sfx("dome"); toast(L.msg.domeSlit, 6000); break;
    case "telescopeMain": zoomTo(640, 380, 1.4); toast(L.msg.telescopeMain, 5800); break;
    case "telescopeMount":
      zoomTo(760, 560, 1.6);
      toast(f.lensInstalled ? L.msg.mountFull : L.msg.mountEmpty + " " + L.useOn, 6000);
      break;
    case "telescopeEyepiece":
      zoomTo(520, 550, 1.6);
      if (f.astronomerAwake) toast(L.msg.sealGiven, 5600);
      else if (f.keyGiven) { momentOfTruthEp3(); return; }
      else if (!f.lensInstalled) {
        if (!f.telescopeSeen) {
          f.telescopeSeen = true; addJournal("telescopeBlur"); sfx("wrong");
          detail("🔭", L.hs.telescopeEyepiece, L.msg.telescopeBlurry);
        } else toast(L.msg.mountEmpty, 5600);
      } else if (f.lensDoorOpen && has("starKey")) toast(L.msg.aimNewStarEarly, 6000);
      else { f.telescopeSeen = true; sfx("star", 880); toast(L.msg.telescopeSharp, 6000); }
      break;
    case "aimNorth": zoomTo(640, 140, 1.5); aimStar("North"); break;
    case "aimEast": zoomTo(1060, 170, 1.5); aimStar("East"); break;
    case "aimWest": zoomTo(220, 170, 1.5); aimStar("West"); break;
    case "shaonitTelescope":
      if (findSecret("catTelescope")) {
        addJournal("catObs"); sfx("cat");
        detail("🐱", L.hs.shaonitTelescope, L.msg.catTelescope);
      } else { sfx("cat"); catLead(); hint(true); }
      break;
    case "astronomer":
      zoomTo(210, 500, 1.4);
      toast(f.astronomerAwake ? L.msg.sealGiven : L.msg.astronomerFrozen, 6200); break;
    case "astronomerHand":
      if (f.astronomerAwake) toast(L.msg.sealGiven, 5600);
      else if (has("starKey") && f.lensDoorOpen) toast(L.msg.keyGiven, 5200);
      else toast(L.msg.astronomerHandEarly, 5800);
      break;
    case "starMap":
      zoomTo(640, 240, 1.45);
      if (!f.mapSeen) {
        f.mapSeen = true; addJournal("mapMissing");
        detail("🗺️", L.hs.starMap, L.msg.starMapMissing);
      } else if (!f.mapMarks) toast(L.msg.mapNeedLantern + " " + L.useOn, 6200);
      else detail("🗺️", L.hs.starMap, L.msg.starMapAgain);
      break;
    case "constellationChart": toast(L.msg.constellationChart, 6000); break;
    case "mapCabinet":
      if (!stampSecret("stampMaps")) toast(L.msg.mapCabinet, 5800);
      break;
    case "mapTable": toast(L.msg.mapTable, 5600); break;
    case "lanternHook": toast(L.msg.lanternHook, 5400); break;
    case "letterDrawer":
      zoomTo(640, 640, 1.5);
      if (!f.letterDrawerOpen) { toast(L.msg.letterDrawerLocked, 5600); openCode("letters"); }
      else toast(L.msg.drawerAgain, 5200);
      break;
    case "journalOnDesk":
      zoomTo(930, 520, 1.6);
      if (!f.letterDrawerOpen) toast(L.msg.journalEarly, 5800);
      else if (!f.calcRead) readCalc();
      else detail("📓", L.items.astroJournal, L.msg.calcAgain);
      break;
    case "lensRoundShelf": case "lensSquareShelf": case "lensTriangleShelf": {
      var item = hs === "lensRoundShelf" ? "lensRound" :
        hs === "lensSquareShelf" ? "lensSquare" : "lensTriangle";
      zoomTo(hs === "lensRoundShelf" ? 260 : hs === "lensSquareShelf" ? 640 : 1020, 260, 1.5);
      if (!has(item) && !(item === "lensRound" && f.lensInstalled)) {
        give(item); sfx("pickup"); toast("🔵 " + L.items[item] + " — " + L.msg.lensTaken, 5800);
      } else toast(L.msg.lensAlready, 5000);
      break; }
    case "lensNotes": detail("📝", L.hs.lensNotes, L.msg.lensNotes); break;
    case "polishingBench": toast(L.msg.polishingBench, 5800); break;
    case "lensCabinet":
      if (S.settings.difficulty === "challenge" && findSecret("silverComet")) {
        give("silverComet"); sfx("comet");
        detail("☄️", L.items.silverComet, L.msg.silverComet);
      } else toast(L.msg.lensCabinet, 5600);
      break;
    case "skyGlobe": zoomTo(640, 260, 1.4);
      toast(f.starKeyTaken ? L.msg.globeEmpty :
        f.starsDone ? L.msg.starsDone : L.msg.globeEarly, 6000); break;
    case "ringNorth": ringTap("North"); break;
    case "ringEast": ringTap("East"); break;
    case "ringWest": ringTap("West"); break;
    case "globeCore":
      zoomTo(1040, 420, 1.55);
      if (f.starKeyTaken) toast(L.msg.globeEmpty, 5200);
      else if (!f.starsDone) toast(L.msg.globeEarly, 5800);
      else if ((f.ringNorth || 0) === GLOBE_CODE[0] &&
               (f.ringEast || 0) === GLOBE_CODE[1] &&
               (f.ringWest || 0) === GLOBE_CODE[2]) {
        f.starKeyTaken = true; give("starKey"); addJournal("globeKey");
        sfx("unlock"); setTimeout(function () { sfx("star", 1046); }, 250);
        detail("⭐", L.items.starKey, L.msg.globeOpen);
      } else { sfx("wrong"); toast(L.msg.globeWrong, 6200); }
      break;
    case "globeBase":
      if (!stampSecret("stampGlobe")) toast(L.msg.globeBase, 5800);
      break;
    case "starAtlas": detail("📖", L.hs.starAtlas, L.msg.starAtlas); break;
    case "moonView": zoomTo(1000, 180, 1.5); toast(L.msg.moonView, 5800); break;
    case "elephantSky":
      zoomTo(300, 180, 1.5);
      if (f.starsDone && findSecret("elephantConstellation")) {
        addJournal("elephant"); sfx("comet");
        detail("🐘", L.hs.elephantSky, L.msg.elephantSky);
      } else if (S.secretsFound.indexOf("elephantConstellation") >= 0)
        toast(L.msg.elephantSky, 6000);
      else toast(L.msg.elephantEarly, 5800);
      break;
    case "mirror":
      zoomTo(640, 450, 1.45);
      if (!f.mirrorClean) {
        toast(has("cloth") ? L.msg.mirrorCovered + " " + L.useOn :
          L.msg.mirrorNeedCloth, 6200);
      } else if (f.beamOn) toast(L.msg.mirrorAgain, 5600);
      else {
        f.mirrorAngle = ((f.mirrorAngle || 0) + 1) % 3;
        if (f.mirrorAngle === 2) {
          f.beamOn = true; addJournal("mirrorBeam"); sfx("beam");
          detail("🌙", L.hs.mirror, L.msg.mirrorAimDoor);
        } else {
          sfx("mirror");
          toast(f.mirrorAngle === 1 ? L.msg.mirrorAimWall : L.msg.mirrorAimSky, 5800);
        }
      }
      break;
    case "balconyRail":
      if (!stampSecret("stampBalcony")) toast(L.msg.balconyRail, 5600);
      break;
    case "windChime": sfx("comet"); toast(L.msg.windChime, 5800); break;
    case "cityView": toast(L.msg.cityView, 5800); break;
    case "doorInscription": detail("✦", L.hs.doorInscription, L.msg.doorInscription); break;
    case "lensSlot1": slotTap(1); break;
    case "lensSlot2": slotTap(2); break;
    case "lensSlot3": slotTap(3); break;
    case "beamPrism": toast(L.msg.beamPrism, 5800); break;
    case "lensDoorMain":
      zoomTo(640, 570, 1.45);
      if (f.lensDoorOpen) toast(L.msg.doorAgain, 5600);
      else if (!f.beamOn) toast(L.msg.doorNeedBeam, 6000);
      else if (LENS_SLOT_COLORS[f.slot1 || 0] === "gold" &&
               LENS_SLOT_COLORS[f.slot2 || 0] === "blue" &&
               LENS_SLOT_COLORS[f.slot3 || 0] === "rose") {
        f.lensDoorOpen = true; addJournal("colorLenses");
        sfx("beam"); setTimeout(function () { sfx("unlock"); }, 350);
        detail("🌈", L.hs.lensDoorMain, L.msg.doorOpen);
      } else { sfx("wrong"); toast(L.msg.doorWrong, 6400); }
      break;
    case "archiveDoorObs":
      zoomTo(1095, 390, 1.3);
      if (S.completed) toast(L.msg.completeText, 6200);
      else if (has("seal3")) toast(L.msg.archiveDoorReady, 5600);
      else toast(L.msg.archiveDoorLocked, 5600);
      break;
    case "cat": sfx("cat"); catLead(); hint(true); break;
    default: toast(L.msg.wrong); break;
  }
  afterChange();
}


/* ================= episode 4 puzzle logic ================= */
function demoMelody() {
  toast(t().msg.melodyReplay, 6800);
  MELODY_COLOURS.forEach(function (c, i) {
    setTimeout(function () { sfx("note", c.freq); }, i * 520);
  });
}
function animalTap(id) {
  var f = S.flags, L = t();
  var animal = ANIMAL_TOYS.filter(function (a) { return a.id === id; })[0];
  sfx("note", animal.freq);
  if (!f.animalOrderSeen) { toast(L.msg.animalEarly, 5800); return; }
  if (f.animalDone) { toast(L.msg.animalOrderAgain, 5200); return; }
  var progress = f.animalProgress || 0;
  if (ANIMAL_ORDER[progress] === id) {
    progress++; f.animalProgress = progress;
    if (progress >= ANIMAL_ORDER.length) {
      f.animalDone = true; f.animalProgress = 0; addJournal("secretDrawer");
      sfx("unlock");
      setTimeout(function () { sfx("drawer"); }, 300);
      detail("🧸", L.hs.secretDrawer, L.msg.animalDone);
    } else toast(L.msg.animalProgress + " (" + progress + "/4)", 4200);
  } else {
    f.animalProgress = (id === ANIMAL_ORDER[0]) ? 1 : 0;
    sfx("wrong"); toast(L.msg.animalWrong, 6000);
  }
}
function momentOfTruthEp4() {
  var f = S.flags;
  f.childSmiles = true;
  give("seal4"); give("seal5"); give("musicCylinder");
  addJournal("childSmiles");
  sfx("lullaby");
  setTimeout(function () { sfx("warm"); }, 700);
  toast(t().msg.momentTruthChild, 7200);
  setTimeout(function () {
    showDialogue(t().ep4.childTalk, function () { afterChange(); });
  }, 1000);
  afterChange();
}
function checkMomentEp4() {
  var f = S.flags;
  if (f.clockPlaced && f.boxPlayedByChild && !f.childSmiles) momentOfTruthEp4();
}
function useItemOnEp4(item, hs) {
  var f = S.flags, L = t();
  if (item === "woodenKey" &&
      (hs === "wardrobeMain" || hs === "hangingClothes" || hs === "toyBox")) {
    if (f.wardrobeOpen) { toast(L.msg.wardrobeAgain, 5200); return true; }
    f.wardrobeOpen = true; sfx("unlock");
    setTimeout(function () { sfx("drawer"); }, 180);
    detail("🗝️", L.hs.wardrobeMain, L.msg.wardrobeOpen);
    afterChange(); return true;
  }
  if (item === "trainParts" && hs === "rugMap") {
    if (f.trainDone) { toast(L.msg.rugMapDetail, 5200); return true; }
    take("trainParts"); f.trainDone = true; addJournal("trainBook");
    sfx("toyTrain");
    detail("🚂", L.hs.rugMap, L.msg.trainRuns);
    afterChange(); return true;
  }
  if (item === "starLens" && hs === "hiddenWall") {
    if (!f.pageMissingSeen) { toast(L.msg.hiddenWallNeedBook, 6200); return true; }
    if (!f.animalOrderSeen) {
      f.animalOrderSeen = true; addJournal("animalOrder"); sfx("star", 880);
      detail("🔭", L.hs.hiddenWall, L.msg.animalOrderSeen);
    } else detail("🔭", L.hs.hiddenWall, L.msg.animalOrderAgain);
    afterChange(); return true;
  }
  if ((item === "litLamp" || item === "magnifier") && hs === "hiddenWall") {
    toast(f.pageMissingSeen ? L.msg.hiddenWallNeedLens : L.msg.hiddenWallNeedBook, 6200);
    return true;
  }
  if (item === "musicCylinder" && hs === "musicBox") {
    if (f.melodyHeard) { demoMelody(); return true; }
    f.melodyHeard = true; f.musicHeard = true; addJournal("melodyColours");
    sfx("lullaby");
    detail("🎵", L.items.musicCylinder, L.msg.cylinderInstalled);
    afterChange(); return true;
  }
  if (item === "memoryClock" && hs === "clockStand") {
    if (f.clockWound) { toast(L.msg.windAgain, 5200); return true; }
    f.windCount = (f.windCount || 0) + 1;
    sfx("windClock");
    if (f.windCount >= 3) {
      f.clockWound = true;
      detail("🕰️", L.items.memoryClock, L.msg.windDone);
    } else toast(L.msg.windClock + " (" + f.windCount + "/3)", 4800);
    afterChange(); return true;
  }
  if (item === "memoryClock" && (hs === "sleepingChild" || hs === "bedMain")) {
    if (f.childSmiles) { toast(L.msg.sleepingChildSmiles, 5600); return true; }
    if (!f.clockWound) { toast(L.msg.clockNeedWind, 6200); return true; }
    if (!f.clockPlaced) {
      f.clockPlaced = true; take("memoryClock"); sfx("windClock");
      toast(L.msg.clockPlaced, 6800);
    }
    afterChange(); checkMomentEp4(); return true;
  }
  if (item === "musicBox" && (hs === "sleepingChild" || hs === "bedMain")) {
    if (f.childSmiles) { sfx("lullaby"); toast(L.msg.sleepingChildSmiles, 5600); return true; }
    f.boxPlayedByChild = true; sfx("lullaby");
    if (!f.clockPlaced) toast(L.msg.boxPlayedEarly, 6800);
    afterChange(); checkMomentEp4(); return true;
  }
  if ((item === "seal4" || item === "seal5") && hs === "archiveDoorChild") {
    if (!f.childSmiles) { toast(L.msg.archiveDoorLockedChild); return true; }
    finishEpisode(); return true;
  }
  if (item === "starLens" && hs === "familyDrawing") {
    toast(L.msg.familyDrawingEarly, 5800); return true;
  }
  toast(L.msg.wrong); sfx("wrong"); return false;
}
function activateEp4(hs) {
  var f = S.flags, L = t();
  switch (hs) {
    case "musicBox":
      zoomTo(1015, 250, 1.5);
      if (!f.musicHeard) {
        f.musicHeard = true; addJournal("musicStops"); sfx("musicBoxPartial");
        detail("🎵", L.hs.musicBox, L.msg.musicBoxStops);
      } else if (!f.melodyHeard) {
        sfx("musicBoxPartial"); toast(L.msg.musicBoxNeedCylinder, 6200);
      } else if (!f.musicBoxTaken) {
        f.musicBoxTaken = true; give("musicBox"); sfx("pickup");
        toast(L.msg.musicBoxTaken, 6400);
        setTimeout(function () { demoMelody(); }, 500);
      } else toast(L.msg.musicBoxShelfEmpty, 5200);
      break;
    case "teddy":
      zoomTo(660, 490, 1.6);
      if (!f.woodenKeyTaken) {
        f.woodenKeyTaken = true; give("woodenKey"); addJournal("teddyKey");
        sfx("pickup"); detail("🧸", L.hs.teddy, L.msg.teddyFound);
      } else toast(L.msg.teddyAgain, 5200);
      break;
    case "blanket": toast(L.msg.blanket, 5600); break;
    case "bedMain":
      zoomTo(370, 460, 1.35);
      toast(f.childSmiles ? L.msg.sleepingChildSmiles : L.msg.bedMain, 6000); break;
    case "sleepingChild":
      zoomTo(360, 440, 1.55);
      toast(f.childSmiles ? L.msg.sleepingChildSmiles :
        f.clockPlaced ? L.msg.clockPlaced : L.msg.sleepingChildFrozen, 6400); break;
    case "bedsideLamp": sfx("note", 659); toast(L.msg.bedsideLamp, 5400); break;
    case "underBed": toast(L.msg.underBed, 5600); break;
    case "pillowCat":
      if (findSecret("catPillow")) {
        addJournal("catPillow"); sfx("cat");
        detail("🐱", L.hs.pillowCat, L.msg.pillowCat);
      } else { sfx("cat"); catLead(); hint(true); }
      break;
    case "toyShelfMain": toast(L.msg.toyShelfMain, 5400); break;
    case "blocksTower":
      if (!stampSecret("stampBlocks")) toast(L.msg.blocksTower, 5600);
      break;
    case "animalElephant": case "animalBear":
    case "animalCat": case "animalBird": animalTap(hs); break;
    case "secretDrawer":
      zoomTo(1015, 495, 1.55);
      if (!f.animalDone) toast(L.msg.secretDrawerLocked, 5800);
      else if (!f.cylinderTaken) {
        f.cylinderTaken = true; give("musicCylinder"); sfx("pickup");
        detail("🎵", L.items.musicCylinder, L.msg.cylinderTaken);
      } else toast(L.msg.secretDrawerEmpty, 5200);
      break;
    case "rugMap":
      zoomTo(560, 590, 1.4);
      if (f.trainDone) toast(L.msg.rugMapDetail, 5600);
      else if (has("trainParts")) toast(L.msg.rugEarly + " " + L.useOn, 6200);
      else toast(L.msg.rugEarly, 5800);
      break;
    case "fallenBook":
      zoomTo(1090, 625, 1.6);
      if (!f.trainDone) toast(L.msg.fallenBookEarly, 5200);
      else if (!f.pageMissingSeen) {
        f.pageMissingSeen = true; give("storyBook"); sfx("pickup");
        detail("📖", L.items.storyBook, L.msg.fallenBook + " " + L.msg.pageMissing);
      } else detail("📖", L.items.storyBook, L.msg.bookAgain);
      break;
    case "familyDrawing":
      zoomTo(335, 260, 1.45);
      if (f.drawingDone && !f.clockTaken) {
        f.clockTaken = true; f.letterRead = true; give("memoryClock");
        addJournal("metaLetter"); sfx("drawer");
        detail("🕰️", L.items.memoryClock, L.msg.nicheFound + " " + L.msg.letterRead);
      } else if (f.drawingDone) toast(L.msg.drawingAgain, 5600);
      else if (!f.melodyHeard) {
        toast(f.musicHeard ? L.msg.familyDrawingNeedMelody :
          L.msg.familyDrawingEarly, 6400);
      } else { toast(L.msg.familyDrawingEarly, 5000); openCode("drawing"); }
      break;
    case "elephantWall":
      zoomTo(690, 200, 1.55);
      if (findSecret("elephantWallDrawing")) {
        addJournal("elephantDrawing"); sfx("comet");
        detail("🐘", L.hs.elephantWall, L.msg.elephantWall);
      } else toast(L.msg.elephantWall, 5800);
      break;
    case "hiddenWall":
      zoomTo(1015, 220, 1.45);
      if (f.animalOrderSeen) detail("🔭", L.hs.hiddenWall, L.msg.animalOrderAgain);
      else if (!f.pageMissingSeen) toast(L.msg.hiddenWallNeedBook, 6000);
      else toast(L.msg.hiddenWallNeedLens + " " + L.useOn, 6200);
      break;
    case "drawingTableMain": toast(L.msg.drawingTableMain, 5600); break;
    case "colourPencils": toast(L.msg.colourPencils, 5800); break;
    case "clockStand":
      zoomTo(1030, 540, 1.55);
      if (!f.clockTaken) toast(L.msg.clockStandEarly, 5800);
      else if (!f.clockWound) toast(L.msg.clockNeedWind + " " + L.useOn, 6200);
      else toast(L.msg.windAgain, 5200);
      break;
    case "wardrobeMain":
      zoomTo(580, 330, 1.35);
      if (!f.wardrobeOpen) {
        sfx("drawer");
        toast(L.msg.wardrobeLocked + (has("woodenKey") ? " " + L.useOn : ""), 6200);
      } else toast(L.msg.wardrobeAgain, 5400);
      break;
    case "hangingClothes":
      if (!f.wardrobeOpen) toast(L.msg.wardrobeLocked, 5600);
      else if (!stampSecret("stampWardrobe")) toast(L.msg.hangingClothes, 5600);
      break;
    case "toyBox":
      zoomTo(1070, 500, 1.5);
      if (!f.wardrobeOpen) toast(L.msg.toyBoxLocked, 5800);
      else if (!f.trainPartsTaken) {
        f.trainPartsTaken = true; give("trainParts"); addJournal("trainParts");
        sfx("pickup"); detail("🚂", L.items.trainParts, L.msg.trainPartsTaken);
      } else toast(L.msg.trainPartsAgain, 5400);
      break;
    case "wardrobeMirror": toast(L.msg.wardrobeMirror, 5600); break;
    case "wardrobeShelf":
      if (S.settings.difficulty === "challenge" && findSecret("goldenLullaby")) {
        give("goldenLullaby"); addJournal("lullabySecret"); sfx("lullaby");
        detail("🔔", L.items.goldenLullaby, L.msg.goldenLullaby);
      } else toast(L.msg.wardrobeShelf, 5400);
      break;
    case "moonWindowMain": zoomTo(640, 260, 1.4); toast(L.msg.moonWindow, 5800); break;
    case "moonGlow": zoomTo(890, 210, 1.6); sfx("star", 880); toast(L.msg.moonGlow, 5800); break;
    case "curtainsChild": toast(L.msg.curtainsChild, 5200); break;
    case "windowSeat": toast(L.msg.windowSeat, 5400); break;
    case "moonSill":
      if (!stampSecret("stampMoon")) toast(L.msg.moonSill, 5400);
      break;
    case "noamSill":
      zoomTo(1080, 490, 1.55);
      if (findSecret("noamToy")) {
        addJournal("noamToy"); sfx("comet");
        detail("🐘", L.hs.noamSill, L.msg.noamSill);
      } else toast(L.msg.noamSill, 5600);
      break;
    case "familyPhoto": detail("🖼️", L.hs.familyPhoto, L.msg.familyPhoto); break;
    case "sealSocketsChild": detail("✦", L.hs.sealSocketsChild, L.msg.sealSockets); break;
    case "musicDoorMain":
      zoomTo(640, 350, 1.35);
      if (S.completed) { sfx("lullaby"); toast(L.msg.musicDoorOpen, 5800); }
      else if (f.childSmiles) toast(L.msg.musicDoorReady, 5800);
      else { sfx("musicBoxPartial"); toast(L.msg.musicDoorLocked, 6200); }
      break;
    case "archiveDoorChild":
      zoomTo(1060, 350, 1.3);
      if (S.completed) toast(L.msg.completeTextEp4, 6400);
      else if (has("seal4") || has("seal5")) toast(L.msg.archiveDoorReadyChild, 5600);
      else toast(L.msg.archiveDoorLockedChild, 5800);
      break;
    case "musicNotesWall": sfx("lullaby"); toast(L.msg.musicNotesWall, 5800); break;
    case "cat": sfx("cat"); catLead(); hint(true); break;
    default: toast(L.msg.wrong); break;
  }
  afterChange();
}


/* ================= episode 5 puzzle logic ================= */
function socketTap(id) {
  var f = S.flags, L = t();
  sfx("note", 392 + SEAL_ORDER_EP5.indexOf(id) * 98);
  if (!f.sealOrderSeen) { toast(L.msg.socketEarly, 5800); return; }
  if (f.sealsPlaced) { toast(L.msg.sealsPlaced, 5600); return; }
  var progress = f.sealProgress || 0;
  if (SEAL_ORDER_EP5[progress] === id) {
    progress++; f.sealProgress = progress;
    if (progress >= SEAL_ORDER_EP5.length) {
      f.sealsPlaced = true; f.sealProgress = 0; addJournal("sealsPlaced");
      sfx("greatChime");
      detail("✦", L.hs.sealDoorMain, L.msg.sealsPlaced);
    } else toast(L.msg.socketProgress + " (" + progress + "/5)", 4400);
  } else {
    f.sealProgress = (id === SEAL_ORDER_EP5[0]) ? 1 : 0;
    sfx("wrong"); toast(L.msg.socketWrong, 5800);
  }
}
function assembleTooth(item) {
  var f = S.flags, L = t();
  if (S.episode !== "ep5") return false;
  if (f.keyAssembled) { toast(L.msg.keyAssembled, 5600); return true; }
  if (!has("toothlessKey")) { toast(L.msg.toothNeedKey, 5800); return true; }
  var teeth = f.keyTeeth || 0;
  if (KEY_TEETH[teeth] !== item) {
    sfx("wrong"); toast(L.msg.toothWrongOrder, 6400); return true;
  }
  teeth++; f.keyTeeth = teeth; sfx("keyTooth");
  var toothMsg = { magnifier: L.msg.toothMagnifier, litLamp: L.msg.toothLantern,
    starLens: L.msg.toothStarLens, musicCylinder: L.msg.toothCylinder }[item];
  if (teeth >= KEY_TEETH.length) {
    f.keyAssembled = true; take("toothlessKey"); give("greatKey");
    addJournal("keyAssembled"); sfx("greatChime");
    detail("🔑", L.items.greatKey, toothMsg + " " + L.msg.keyAssembled);
  } else detail("🗝️", L.items.toothlessKey, toothMsg);
  afterChange(); return true;
}
function demoRhythm() {
  toast(t().msg.rhythmAgain, 6800);
  MELODY_COLOURS.forEach(function (c, i) {
    setTimeout(function () { sfx("note", c.freq); }, i * 520);
  });
}
function grandfatherAwakes() {
  var f = S.flags;
  f.grandfatherAwake = true; f.keyInserted = true;
  addJournal("grandfatherAwake"); addJournal("metaGrandfather");
  sfx("forwardTick");
  setTimeout(function () { sfx("greatChime"); }, 500);
  setTimeout(function () { sfx("grandfatherVoice"); }, 1100);
  toast(t().msg.grandfatherAwake, 7600);
  setTimeout(function () {
    showDialogue(t().ep5.grandfatherTalk, function () {
      afterChange(); openChoice();
    });
  }, 1000);
  afterChange();
}
var choiceFocusIdx = 0;
function focusChoice(d) {
  choiceFocusIdx = ((choiceFocusIdx + d) % 2 + 2) % 2;
  var b = $(choiceFocusIdx === 0 ? "btnChoiceKeeper" : "btnChoiceHome");
  if (b && b.focus) b.focus();
  return choiceFocusIdx;
}
function openChoice() {
  if (S.flags.endingChoice) return;
  choiceFocusIdx = 0;
  sfx("choiceBell");
  openPanel("choicePanel");
  focusChoice(0);
}
function chooseEnding(kind) {
  var f = S.flags, L = t();
  if (S.episode !== "ep5" || !f.grandfatherAwake || f.endingChoice) return false;
  f.endingChoice = kind === "home" ? "home" : "keeper";
  give("starKey"); addJournal("metaEighth");
  addJournal(f.endingChoice === "home" ? "endingHome" : "endingKeeper");
  $("choicePanel").classList.add("hidden");
  sfx("eighthSocket");
  setTimeout(function () { toast(L.msg.eighthSeen, 7200); }, 600);
  showDialogue(f.endingChoice === "home" ? L.ep5.choiceTalkHome :
    L.ep5.choiceTalkKeeper, function () { afterChange(); toast(objective(), 6400); });
  afterChange(); return true;
}
function seriesTotals() {
  /* honest totals from per-episode snapshots + the live episode:
     time and secrets summed once per episode, seals from completed
     episodes (ep4 releases two, the finale places the last two) */
  var secs = 0, secrets = 0, done = 0, seals = 0;
  var sealWeight = { ep1: 1, ep2: 1, ep3: 1, ep4: 2, ep5: 2 };
  EPISODES.forEach(function (ep) {
    var snap = (S.episode === ep.id) ? S :
      (S.progress && S.progress[ep.id]);
    if (!snap || !snap.started) return;
    secs += snap.playSeconds || 0;
    secrets += (snap.secretsFound || []).length;
    if (snap.completed) { done++; seals += sealWeight[ep.id] || 1; }
  });
  return { seconds: secs, secrets: secrets, seals: Math.min(7, seals),
           completed: done, episodes: EPISODES.length };
}
function useItemOnEp5(item, hs) {
  var f = S.flags, L = t();
  if (item === "magnifier" && hs === "mirrorBench") {
    if (!f.sealOrderSeen) {
      f.sealOrderSeen = true; addJournal("sealOrder"); sfx("pickup");
      detail("🔍", L.hs.mirrorBench, L.msg.sealOrderSeen);
    } else detail("🔍", L.hs.mirrorBench, L.msg.sealOrderAgain);
    afterChange(); return true;
  }
  if (item === "litLamp" && (hs === "handprintTrail" || hs === "floorPrints")) {
    if (!f.handprintsSeen) {
      f.handprintsSeen = true; addJournal("handprints"); sfx("pickup");
      detail("🏮", L.hs.handprintTrail, L.msg.handprintsSeen);
    } else detail("🏮", L.hs.handprintTrail, L.msg.handprintsAgain);
    afterChange(); return true;
  }
  if (KEY_TEETH.indexOf(item) >= 0 &&
      (hs === "keyBlankStand" || hs === "toothSlots")) {
    return assembleTooth(item);
  }
  if (item === "starLens" &&
      (hs === "windowlessMain" || hs === "approachingStar")) {
    if (!f.starSeen) {
      f.starSeen = true; addJournal("starStanding"); sfx("star", 880);
      detail("🔭", L.hs.approachingStar, L.msg.starSeen);
    } else detail("🔭", L.hs.approachingStar, L.msg.starAgain);
    afterChange(); return true;
  }
  if (item === "musicCylinder" && hs === "musicMechanism") {
    if (!f.rhythmHeard) {
      f.rhythmHeard = true; addJournal("rhythm"); sfx("lullaby");
      detail("🎵", L.hs.musicMechanism, L.msg.rhythmHeard);
    } else demoRhythm();
    afterChange(); return true;
  }
  if (item === "greatKey" &&
      (hs === "greatClockMain" || hs === "grandfatherHand")) {
    if (f.grandfatherAwake) { toast(L.msg.grandfatherAwake, 5600); return true; }
    if (!f.rhythmHeard) { toast(L.msg.clockNeedRhythm, 6200); return true; }
    f.keyInserted = true; sfx("unlock");
    toast(L.msg.clockInsertKey, 7200);
    afterChange(); openCode("rhythm"); return true;
  }
  if (item === "starKey" && hs === "eighthSocket") {
    sfx("eighthSocket"); toast(L.msg.eighthAgain, 6400); return true;
  }
  toast(L.msg.wrong); sfx("wrong"); return false;
}
function activateEp5(hs) {
  var f = S.flags, L = t();
  switch (hs) {
    case "reversedClocks":
      zoomTo(245, 190, 1.45); sfx("reverseTick");
      if (!f.reverseSeen) {
        f.reverseSeen = true; addJournal("reverseRoom");
        detail("🕰️", L.hs.reversedClocks, L.msg.reverseSeen);
      } else toast(L.msg.reverseAgain, 5600);
      break;
    case "mirrorTea": sfx("steam"); toast(L.msg.mirrorTea, 5600); break;
    case "reversedBooks":
      zoomTo(985, 190, 1.45);
      if (!stampSecret("stampMirror")) toast(L.msg.reversedBooks, 6000);
      break;
    case "reversedPlant": zoomTo(215, 525, 1.5); toast(L.msg.reversedPlant, 6000); break;
    case "mirrorBench":
      zoomTo(610, 500, 1.5);
      if (f.sealOrderSeen) detail("🔍", L.hs.mirrorBench, L.msg.sealOrderAgain);
      else toast(L.msg.benchNeedMag + (has("magnifier") ? " " + L.useOn : ""), 6200);
      break;
    case "mirrorElephant":
      zoomTo(1035, 510, 1.5);
      if (findSecret("elephantReverse")) {
        addJournal("elephantReverse"); sfx("comet");
        detail("🐘", L.hs.mirrorElephant, L.msg.mirrorElephant);
      } else toast(L.msg.mirrorElephant, 5600);
      break;
    case "socketCircle": case "socketStar": case "socketMoon":
    case "socketTriangle": case "socketSquare": socketTap(hs); break;
    case "socketGrandfather": toast(L.msg.socketGrandfather, 6000); break;
    case "socketKeeper": toast(L.msg.socketKeeper, 6000); break;
    case "sealDoorMain":
      zoomTo(640, 350, 1.3);
      toast(f.sealsPlaced ? L.msg.sealsPlaced : L.msg.sealDoorMain, 6000); break;
    case "sealFrameStamp":
      if (!stampSecret("stampSockets")) toast(L.msg.sealDoorMain, 5400);
      break;
    case "galleryWall":
      zoomTo(1080, 300, 1.45);
      if (!f.sealsPlaced) toast(L.msg.galleryEarly, 5800);
      else if (findSecret("galleryStamps")) {
        addJournal("galleryStamps"); sfx("warm");
        detail("🖼️", L.hs.galleryWall, L.msg.galleryStamps);
      } else toast(L.msg.galleryStamps, 5600);
      break;
    case "wallLamp": toast(L.msg.wallLamp, 6000); break;
    case "handprintTrail":
      zoomTo(640, 300, 1.4);
      if (f.handprintsSeen) detail("🏮", L.hs.handprintTrail, L.msg.handprintsAgain);
      else toast(L.msg.handprintsFaint + (has("litLamp") ? " " + L.useOn : ""), 6200);
      break;
    case "floorPrints": toast(L.msg.floorPrints, 5400); break;
    case "wallPhotoSeven":
      zoomTo(1115, 230, 1.6);
      detail("🖼️", L.hs.wallPhotoSeven, L.msg.wallPhotoSeven); break;
    case "archiveTable":
      zoomTo(640, 595, 1.4);
      detail("🎒", L.hs.archiveTable, L.msg.archiveTable); break;
    case "keyTools": toast(L.msg.keyTools, 5600); break;
    case "keyBlankStand": case "toothSlots":
      zoomTo(640, 320, 1.5);
      if (f.keyAssembled) toast(L.msg.keyAssembled, 6000);
      else if (!has("toothlessKey")) toast(L.msg.keyStandEarly, 6000);
      else toast(L.msg.toothSlots + " " + L.useOn +
        " (" + (f.keyTeeth || 0) + "/4)", 6800);
      break;
    case "lockedDrawer":
      zoomTo(640, 525, 1.5);
      if (!f.handprintsSeen) { sfx("drawer"); toast(L.msg.drawerLocked7, 6200); }
      else if (!f.toothlessKeyTaken) {
        f.drawerOpen7 = true; f.toothlessKeyTaken = true;
        give("toothlessKey"); addJournal("toothlessKey"); sfx("unlock");
        setTimeout(function () { sfx("drawer"); }, 180);
        detail("🗝️", L.items.toothlessKey,
          L.msg.drawerOpen7 + " " + L.msg.toothlessTaken);
      } else toast(L.msg.drawerEmpty7, 5400);
      break;
    case "drawerShelf":
      if (S.settings.difficulty === "challenge" && findSecret("goldenMinute")) {
        give("goldenMinute"); addJournal("goldenMinute"); sfx("greatChime");
        detail("⏳", L.items.goldenMinute, L.msg.goldenMinute);
      } else toast(L.msg.drawerShelf, 5800);
      break;
    case "memoryFrames": toast(L.msg.memoryFrames, 5800); break;
    case "starChart7":
      zoomTo(195, 260, 1.5);
      detail("⭐", L.hs.starChart7, L.msg.starChart7); break;
    case "windowlessMain": case "approachingStar":
      zoomTo(640, 265, 1.4);
      if (f.starSeen) detail("🔭", L.hs.approachingStar, L.msg.starAgain);
      else toast(L.msg.windowlessFaint + (has("starLens") ? " " + L.useOn : ""), 6200);
      break;
    case "windowSill7":
      if (!stampSecret("stampWindowless")) toast(L.msg.windowlessFaint, 5400);
      break;
    case "curtainReverse": toast(L.msg.curtainReverse, 5600); break;
    case "grandfatherFigure":
      zoomTo(270, 395, 1.45);
      if (S.completed) toast(f.endingChoice === "home" ?
        L.msg.completeTextEp5Home : L.msg.completeTextEp5Keeper, 6400);
      else if (f.endingChoice) finishEpisode();
      else if (f.grandfatherAwake) openChoice();
      else toast(L.msg.grandfatherFrozen, 6800);
      break;
    case "grandfatherHand":
      if (f.grandfatherAwake) toast(L.msg.grandfatherAwake, 5600);
      else toast(L.msg.grandfatherHandEarly +
        (has("greatKey") ? " " + L.useOn : ""), 6400);
      break;
    case "greatClockMain":
      zoomTo(640, 255, 1.4);
      if (S.completed) { sfx("forwardTick"); toast(L.msg.grandfatherAwake, 5600); }
      else if (f.endingChoice) finishEpisode();
      else if (f.grandfatherAwake) openChoice();
      else if (f.keyInserted) openCode("rhythm");
      else if (!f.keyAssembled) { sfx("reverseTick"); toast(L.msg.clockNeedKey, 6400); }
      else if (!f.rhythmHeard) toast(L.msg.clockNeedRhythm, 6200);
      else toast(L.msg.clockInsertKey + " " + L.useOn, 6800);
      break;
    case "catPerch":
      zoomTo(1030, 130, 1.55);
      if (!f.grandfatherAwake) toast(L.msg.catPerchEarly, 5800);
      else if (findSecret("catGreatClock")) {
        addJournal("catGreatClock"); sfx("cat");
        detail("🐱", L.hs.catPerch, L.msg.catGreatClock);
      } else { sfx("cat"); toast(L.msg.catGreatClock, 5400); }
      break;
    case "musicMechanism":
      zoomTo(1030, 330, 1.5);
      if (f.rhythmHeard) demoRhythm();
      else toast(L.msg.musicMechEarly +
        (has("musicCylinder") ? " " + L.useOn : ""), 6200);
      break;
    case "finalKeyStand":
      zoomTo(640, 595, 1.5);
      if (S.completed) toast(f.endingChoice === "home" ?
        L.msg.completeTextEp5Home : L.msg.completeTextEp5Keeper, 6400);
      else if (f.endingChoice) finishEpisode();
      else if (f.grandfatherAwake) { toast(L.msg.finalReady, 5600); openChoice(); }
      else toast(L.msg.finalEarly, 6400);
      break;
    case "eighthSocket":
      zoomTo(1030, 555, 1.5);
      if (f.endingChoice) { sfx("eighthSocket"); toast(L.msg.eighthAgain, 6400); }
      else toast(L.msg.eighthEarly, 5400);
      break;
    case "cat": sfx("cat"); catLead(); hint(true); break;
    default: toast(L.msg.wrong); break;
  }
  afterChange();
}


/* ================= puzzle logic ================= */
function useItemOn(item, hs) {
  if (S.episode === "ep5") return useItemOnEp5(item, hs);
  if (S.episode === "ep4") return useItemOnEp4(item, hs);
  if (S.episode === "ep3") return useItemOnEp3(item, hs);
  if (S.episode === "ep2") return useItemOnEp2(item, hs);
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
  if (S.episode === "ep5") {
    if (!S.flags.endingChoice) { openChoice(); return; }
    if (S.completed) return;
    S.flags.finalTurn = true; S.flags.eighthSocketSeen = true;
    S.completed = true; give("starKey");
    addJournal("metaEighth");
    var best5 = S.playSeconds;
    try {
      best5 = window.ArchiveSave.recordBest("ep5", Math.max(1, S.playSeconds));
      window.ArchiveSave.unlock("ep5");
      if (window.ArchiveSync)
        window.ArchiveSync.submitBest("ep5", best5, S.secretsFound.length);
    } catch (e) {}
    sfx("greatChime");
    setTimeout(function () { sfx("forwardTick"); }, 900);
    setTimeout(function () { sfx("warm"); }, 1600);
    var home = S.flags.endingChoice === "home";
    showDialogue(home ? t().ep5.endingHome : t().ep5.endingKeeper, function () {
      var totals = seriesTotals();
      $("completeTitle").textContent = t().ep5.completeTitle;
      $("completeText").textContent = home ?
        t().msg.completeTextEp5Home : t().msg.completeTextEp5Keeper;
      $("completeStats").textContent = t().stats(fmtTime(S.playSeconds),
        fmtTime(best5), S.hintsUsed, S.secretsFound.length, secretTotal());
      $("completeSeriesTotals").textContent = t().ep5.totals(
        fmtTime(totals.seconds), totals.secrets, totals.seals, totals.completed);
      $("completeCredits").textContent = t().ep5.creditsText;
      openPanel("completeScreen");
    });
    afterChange();
    return;
  }
  if (S.episode === "ep4") {
    S.flags.seal4Placed = true; S.flags.seal5Placed = true; S.completed = true;
    give("musicCylinder");
    addJournal("seventhCrack");
    var best4 = S.playSeconds;
    try {
      best4 = window.ArchiveSave.recordBest("ep4", Math.max(1, S.playSeconds));
      window.ArchiveSave.unlock("ep5");
      if (window.ArchiveSync)
        window.ArchiveSync.submitBest("ep4", best4, S.secretsFound.length);
    } catch (e) {}
    sfx("chime");
    setTimeout(function () { sfx("reverseTick"); }, 1400);
    showDialogue(t().ep4.ending, function () {
      $("completeTitle").textContent = t().ep4.completeTitle;
      $("completeText").textContent = t().msg.completeTextEp4;
      $("completeStats").textContent = t().stats(fmtTime(S.playSeconds),
        fmtTime(best4), S.hintsUsed, S.secretsFound.length, secretTotal());
      openPanel("completeScreen");
    });
    afterChange();
    return;
  }
  if (S.episode === "ep3") {
    S.flags.seal3Placed = true; S.completed = true;
    addJournal("childrenHook");
    var best3 = S.playSeconds;
    try {
      best3 = window.ArchiveSave.recordBest("ep3", Math.max(1, S.playSeconds));
      window.ArchiveSave.unlock("ep4");
      if (window.ArchiveSync)
        window.ArchiveSync.submitBest("ep3", best3, S.secretsFound.length);
    } catch (e) {}
    sfx("chime");
    setTimeout(function () { sfx("beam"); }, 1400);
    showDialogue(t().ep3.ending, function () {
      $("completeTitle").textContent = t().ep3.completeTitle;
      $("completeText").textContent = t().msg.completeText;
      $("completeStats").textContent = t().stats(fmtTime(S.playSeconds),
        fmtTime(best3), S.hintsUsed, S.secretsFound.length, secretTotal());
      openPanel("completeScreen");
    });
    afterChange();
    return;
  }
  if (S.episode === "ep2") {
    S.flags.seal2Placed = true; S.completed = true;
    addJournal("observatoryHook");
    var best2 = S.playSeconds;
    try {
      best2 = window.ArchiveSave.recordBest("ep2", Math.max(1, S.playSeconds));
      window.ArchiveSave.unlock("ep3");
      if (window.ArchiveSync)
        window.ArchiveSync.submitBest("ep2", best2, S.secretsFound.length);
    } catch (e) {}
    sfx("chime");
    setTimeout(function () { sfx("whistle"); }, 1400);
    showDialogue(t().ep2.ending, function () {
      $("completeTitle").textContent = t().ep2.completeTitle;
      $("completeText").textContent = t().msg.completeText;
      $("completeStats").textContent = t().stats(fmtTime(S.playSeconds),
        fmtTime(best2), S.hintsUsed, S.secretsFound.length, secretTotal());
      openPanel("completeScreen");
    });
    afterChange();
    return;
  }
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
  if (mode === "station") { clockUI.hour = 11; clockUI.min = 52; }
  else { clockUI.hour = mode === "watch" ? 0 : 12; clockUI.min = 7; }
  $("clockTitle").textContent = mode === "station" ? t().ep2.clockTitle :
    mode === "watch" ? t().clockTitleWatch : t().clockTitleMelody;
  $("clockText").textContent = mode === "station" ? t().ep2.clockText :
    mode === "watch" ? t().clockTextWatch : t().clockTextMelody;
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
  var is007 = (clockUI.hour === 0 && clockUI.min === 7);
  $("clockPanel").classList.add("hidden");
  if (clockUI.mode === "station") {
    if (is007) {
      S.flags.clockSet = true;
      sfx("whistle"); setTimeout(function () { sfx("clack"); }, 900);
      detail("🕛", t().items.stationClockReady, t().msg.clockSet);
    } else { sfx("brakes"); toast(t().msg.clockWrongTrain, 5600); }
  } else if (clockUI.mode === "watch") {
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
/* code UI: tea symbols (ep1) + suitcase digits (ep2) + letter lock (ep3)
   + family-drawing colours (ep4), keyboard/gamepad ready */
var codeMode = "tea";
function openCode(mode) {
  codeMode = mode === "suitcase" ? "suitcase" : mode === "letters" ? "letters" :
    mode === "drawing" ? "drawing" : mode === "rhythm" ? "rhythm" : "tea";
  S.codeProgress = []; renderCode(); openPanel("codePanel");
}
function renderCode() {
  var shapes = { red: "●", blue: "▲", green: "■", gold: "★" };
  var parts = [], len = (codeMode === "tea" || codeMode === "drawing" ||
    codeMode === "rhythm") ? 4 : 3;
  for (var i = 0; i < len; i++)
    parts.push(S.codeProgress[i] ? (codeMode === "tea" ? shapes[S.codeProgress[i]] : S.codeProgress[i]) : "·");
  $("codeDisplay").textContent = parts.join(" ");
  $("codeTitle").textContent = codeMode === "rhythm" ? t().ep5.codeTitle :
    codeMode === "drawing" ? t().ep4.codeTitle :
    codeMode === "letters" ? t().ep3.codeTitle :
    codeMode === "suitcase" ? t().ep2.codeTitle : t().codeTitle;
  $("codeText").textContent = codeMode === "rhythm" ? t().ep5.codeText :
    codeMode === "drawing" ? t().ep4.codeText :
    codeMode === "letters" ? t().ep3.codeText :
    codeMode === "suitcase" ? t().ep2.codeText : t().codeText;
  var box = $("codeBtns"); box.innerHTML = "";
  if (codeMode === "drawing" || codeMode === "rhythm") {
    MELODY_COLOURS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "codeBtn";
      b.textContent = (codeMode === "rhythm" ? t().ep5 : t().ep4).colourNames[c.id];
      b.addEventListener("click", function () { codeTap(c.id); });
      box.appendChild(b);
    });
    return;
  }
  if (codeMode === "suitcase") {
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "codeBtn digitBtn";
      b.textContent = d;
      b.addEventListener("click", function () { codeTap(d); });
      box.appendChild(b);
    });
    return;
  }
  if (codeMode === "letters") {
    LETTER_BUTTONS.forEach(function (ch) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "codeBtn digitBtn";
      b.textContent = ch;
      b.addEventListener("click", function () { codeTap(ch); });
      box.appendChild(b);
    });
    return;
  }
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
  if (codeMode === "rhythm") {
    var rc = MELODY_COLOURS.filter(function (c) { return c.id === id; })[0];
    sfx("note", rc ? rc.freq : 440);
    S.codeProgress.push(String(id)); renderCode();
    if (S.codeProgress.length < 4) return;
    var okR = MELODY_ORDER.every(function (c, i) { return S.codeProgress[i] === c; });
    S.codeProgress = [];
    if (okR) {
      $("codePanel").classList.add("hidden");
      grandfatherAwakes();
    } else {
      sfx("wrong"); toast(t().msg.rhythmWrong, 6400); renderCode();
      afterChange();
    }
    return;
  }
  if (codeMode === "drawing") {
    var mc = MELODY_COLOURS.filter(function (c) { return c.id === id; })[0];
    sfx("note", mc ? mc.freq : 440);
    S.codeProgress.push(String(id)); renderCode();
    if (S.codeProgress.length < 4) return;
    var okD = MELODY_ORDER.every(function (c, i) { return S.codeProgress[i] === c; });
    S.codeProgress = [];
    if (okD) {
      S.flags.drawingDone = true; addJournal("familyDrawingDone");
      $("codePanel").classList.add("hidden");
      sfx("warm"); toast(t().msg.drawingDone, 7200);
    } else {
      sfx("wrong"); toast(t().msg.drawingWrong, 6400); renderCode();
    }
    afterChange(); return;
  }
  if (codeMode === "letters") {
    sfx("note", 500 + LETTER_BUTTONS.indexOf(id) * 60);
    S.codeProgress.push(String(id)); renderCode();
    if (S.codeProgress.length < 3) return;
    var okL = LETTER_CODE.every(function (c, i) { return S.codeProgress[i] === c; });
    S.codeProgress = [];
    if (okL) {
      S.flags.letterDrawerOpen = true;
      if (!S.flags.drawerLooted) {
        S.flags.drawerLooted = true; give("astroJournal"); give("cloth");
      }
      addJournal("letterLock");
      $("codePanel").classList.add("hidden");
      sfx("unlock"); toast(t().msg.letterOpen, 6800);
    } else {
      sfx("wrong"); toast(t().msg.letterWrong, 5800); renderCode();
    }
    afterChange(); return;
  }
  if (codeMode === "suitcase") {
    sfx("note", 300 + Number(id) * 40);
    S.codeProgress.push(String(id)); renderCode();
    if (S.codeProgress.length < 3) return;
    var okS = SUITCASE_CODE.every(function (c, i) { return S.codeProgress[i] === c; });
    S.codeProgress = [];
    if (okS) {
      S.flags.suitcaseOpen = true; addJournal("suitcaseCode");
      $("codePanel").classList.add("hidden");
      sfx("suitcase"); toast(t().msg.suitcaseOpen, 6400);
    } else {
      sfx("wrong"); toast(t().msg.suitcaseWrong, 5600); renderCode();
    }
    afterChange(); return;
  }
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
  if (S.episode === "ep5") { activateEp5(hs); return; }
  if (S.episode === "ep4") { activateEp4(hs); return; }
  if (S.episode === "ep3") { activateEp3(hs); return; }
  if (S.episode === "ep2") { activateEp2(hs); return; }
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
  var hintTable = S.episode === "ep5" ? t().ep5.hints :
    S.episode === "ep4" ? t().ep4.hints :
    S.episode === "ep3" ? t().ep3.hints :
    S.episode === "ep2" ? t().ep2.hints : t().hints;
  var tiers = hintTable[puzzle()] || hintTable[11];
  var tier = Math.min(S.hintTier, 2);
  toast("💡 " + tiers[tier], 6800);
  if (S.hintTier < 2) S.hintTier++;
  catLead(); save(); refreshUI();
}

/* ================= UI ================= */
function startEpisodeId() {
  var d = window.__archiveDefaultEpisode;
  return (d === "ep2" || d === "ep3" || d === "ep4" || d === "ep5") ? d : S.episode;
}
function epText(id) { /* per-episode start/complete texts, ep1 = base */
  var L = t();
  return id === "ep5" ? L.ep5 : id === "ep4" ? L.ep4 :
    id === "ep3" ? L.ep3 : id === "ep2" ? L.ep2 : null;
}
function episodeTitle(id) {
  var ep = EPISODES.filter(function (e) { return e.id === id; })[0];
  return ep ? ep.title[S.settings.lang] : t().title;
}
function refreshUI() {
  var L = t();
  var ep2 = S.episode === "ep2", ep3 = S.episode === "ep3",
    ep4 = S.episode === "ep4", ep5 = S.episode === "ep5";
  document.documentElement.lang = S.settings.lang;
  document.documentElement.dir = L.dir;
  if (document.body && document.body.classList) {
    document.body.classList[S.settings.textLarge ? "add" : "remove"]("textLarge");
    document.body.classList[S.episode === "ep2" ? "add" : "remove"]("ep2");
    document.body.classList[S.episode === "ep3" ? "add" : "remove"]("ep3");
    document.body.classList[S.episode === "ep4" ? "add" : "remove"]("ep4");
    document.body.classList[S.episode === "ep5" ? "add" : "remove"]("ep5");
  }
  $("gameTitle").textContent = L.title;
  $("roomName").textContent = episodeTitle(S.episode) + " · " + (L.zones[S.zone] || S.zone);
  $("objectiveLabel").textContent = L.objective;
  $("objectiveText").textContent = S.started ? objective() :
    (epText(startEpisodeId()) ? epText(startEpisodeId()).startText : L.startText);
  $("btnInventory").textContent = L.inv; $("btnJournal").textContent = L.journal;
  $("btnHint").textContent = L.hint; $("btnMap").textContent = L.map;
  $("btnRestart").textContent = L.restart;
  if ($("btnFullscreen")) $("btnFullscreen").textContent =
    S.settings.lang === "he" ? "⛶ מסך מלא" : "⛶ Fullscreen";
  if ($("btnSound")) $("btnSound").textContent =
    (S.settings.sound ? "🔊 " : "🔇 ") + (S.settings.lang === "he" ? "צליל" : "Sound");
  $("btnBack").textContent = L.back;
  $("startTitle").textContent = L.startTitle;
  $("startText").textContent = epText(startEpisodeId()) ?
    epText(startEpisodeId()).startText : L.startText;
  $("btnStart").textContent = hasProgress() ? L.cont :
    (epText(startEpisodeId()) ? epText(startEpisodeId()).start : L.start);
  $("btnContinue").textContent = L.newGame;
  var contSnap = S.progress && S.progress[startEpisodeId()];
  if (hadSave || S.started || (contSnap && contSnap.started))
    $("btnContinue").classList.remove("hidden");
  else $("btnContinue").classList.add("hidden");
  $("btnEpisodes").textContent = L.episodes; $("controlsNote").textContent = L.controls;
  $("btnCredits").textContent = L.ep5.creditsLabel;
  $("creditsTitle").textContent = L.ep5.creditsTitle;
  $("creditsText").textContent = L.ep5.creditsText;
  var totalsNow = seriesTotals();
  $("startSeriesLine").textContent = L.ep5.seriesLine(totalsNow.completed, totalsNow.episodes);
  $("episodesSummary").textContent = L.ep5.totals(fmtTime(totalsNow.seconds),
    totalsNow.secrets, totalsNow.seals, totalsNow.completed);
  $("choiceTitle").textContent = L.ep5.choiceTitle;
  $("choiceText").textContent = L.ep5.choiceText;
  $("btnChoiceKeeper").textContent = L.ep5.choiceKeeper;
  $("btnChoiceHome").textContent = L.ep5.choiceHome;
  $("choiceNote").textContent = L.ep5.choiceNote;
  $("settingsControls").textContent = L.controls;
  $("episodesTitle").textContent = L.episodesTitle;
  $("journalTitle").textContent = L.journalTitle;
  $("settingsTitle").textContent = L.settingsTitle;
  $("mapTitle").textContent = L.mapTitle;
  $("lblLang").textContent = L.lang; $("lblSound").textContent = L.sound;
  if ($("lblMusic")) $("lblMusic").textContent = L.music;
  $("lblAssist").textContent = L.assist; $("lblMotion").textContent = L.motion;
  $("lblDifficulty").textContent = L.difficulty; $("lblTextSize").textContent = L.textSize;
  $("lblSlots").textContent = L.slots;
  $("btnExportSave").textContent = L.exportSave;
  $("btnImportSave").textContent = L.importSave;
  $("btnLang").textContent = S.settings.lang === "he" ? "English" : "עברית";
  $("btnDifficulty").textContent = L.diffNames[S.settings.difficulty];
  $("btnTextSize").textContent = L.textNames[S.settings.textLarge ? 1 : 0];
  $("chkSound").checked = S.settings.sound;
  if ($("chkMusic")) $("chkMusic").checked = !!S.settings.music;
  $("chkAssist").checked = S.settings.sparkles;
  $("chkMotion").checked = S.settings.motion;
  $("lblSync").textContent = L.syncLabel;
  $("btnSync").textContent = (window.ArchiveSync && window.ArchiveSync.isSignedIn())
    ? L.signOut : L.signIn;
  $("btnSync").disabled = !!window.__CT_DESKTOP__ ||
    !(window.ArchiveSync && window.ArchiveSync.isConfigured());
  $("syncStatus").textContent = window.__CT_DESKTOP__
    ? (S.settings.lang === "he"
        ? "בגרסת המחשב ההתקדמות נשמרת בקובץ במחשב, גם בלי אינטרנט. התחברות Google זמינה באתר."
        : "On desktop, progress is saved to a file on this computer, fully offline. Google sign-in is available on the website.")
    : window.ArchiveSync
      ? window.ArchiveSync.statusLabel(S.settings.lang) : "";
  $("codeTitle").textContent = codeMode === "rhythm" ? L.ep5.codeTitle :
    codeMode === "drawing" ? L.ep4.codeTitle :
    codeMode === "letters" ? L.ep3.codeTitle :
    codeMode === "suitcase" ? L.ep2.codeTitle : L.codeTitle;
  $("codeText").textContent = codeMode === "rhythm" ? L.ep5.codeText :
    codeMode === "drawing" ? L.ep4.codeText :
    codeMode === "letters" ? L.ep3.codeText :
    codeMode === "suitcase" ? L.ep2.codeText : L.codeText;
  $("btnCodeClear").textContent = L.codeClear;
  $("btnHourMinus").textContent = L.hourMinus; $("btnHourPlus").textContent = L.hourPlus;
  $("btnMinMinus").textContent = L.minMinus; $("btnMinPlus").textContent = L.minPlus;
  $("btnClockConfirm").textContent = L.clockConfirm; $("btnClockCancel").textContent = L.clockCancel;
  if ($("completeScreen").classList.contains("hidden"))
    $("completeTitle").textContent = ep5 ? L.ep5.completeTitle :
      ep4 ? L.ep4.completeTitle :
      ep3 ? L.ep3.completeTitle : ep2 ? L.ep2.completeTitle : L.completeTitle;
  $("btnFreeRoam").textContent = L.freeRoam; $("btnPlayAgain").textContent = L.again;
  if (!(ep5 && S.completed)) {
    $("completeSeriesTotals").textContent = "";
    $("completeCredits").textContent = "";
  }
  $("btnNextEpisode").textContent = ep5 ? L.ep5.nextEp :
    ep4 ? L.ep4.nextEp :
    ep3 ? L.ep3.nextEp : ep2 ? L.ep2.nextEp : L.nextEp;
  document.querySelectorAll(".closePanel").forEach(function (b) { b.textContent = L.close; });
  /* zone tabs */
  var zb = $("zoneBar"); zb.innerHTML = "";
  var prev = document.createElement("button");
  prev.type = "button"; prev.className = "navBtn"; prev.textContent = L.dir === "rtl" ? "▶" : "◀";
  prev.addEventListener("click", function () { stepZone(-1); });
  zb.appendChild(prev);
  zoneOrder().forEach(function (z) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "zoneBtn" + (z === S.zone ? " active" : "");
    var badge = "";
    if (S.settings.difficulty === "assist" && S.started && objectiveHotspot()[0] === z) badge = " 🐱";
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
  zoneOrder().forEach(function (z) {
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
    var snap = S.progress && S.progress[ep.id];
    var doneEp = !!(snap && snap.completed) ||
      (S.episode === ep.id && S.completed);
    blurb.textContent = ep.blurb[S.settings.lang] +
      (best[ep.id] ? " · " + L.bestTime + fmtTime(best[ep.id]) : "") +
      (snap && snap.secretsFound && snap.secretsFound.length ?
        " · ✦ " + snap.secretsFound.length : "") +
      (doneEp ? " · " + L.completedMark : "") +
      (!ep.implemented ? " · 🔒 " + L.locked + " · " + L.comingSoon :
        (ep.directStart ? " · " + L.directStart : ""));
    info.appendChild(title); info.appendChild(blurb); row.appendChild(info);
    var btn = document.createElement("button");
    btn.type = "button"; btn.textContent = ep.implemented ? L.playEp : "🔒";
    btn.disabled = !ep.implemented;
    btn.addEventListener("click", function () {
      $("episodesPanel").classList.add("hidden");
      beginEpisode(ep.id);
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
    b.textContent = L.slot + n + (info ?
      " (" + L.epShort + String(info.episode || "ep1").replace("ep", "") +
      " · " + fmtTime(info.playSeconds) + ")" : " (" + L.slotEmpty + ")");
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
      (["magnifier", "litLamp", "conductorLamp", "starLens", "musicCylinder",
        "toothlessKey", "greatKey", "starKey"].indexOf(item) >= 0 ? " carry" : "");
    b.innerHTML = '<span class="ico">' + (ICONS[item] || "✦") + '</span><span class="nm">' + (L.items[item] || item) + "</span>";
    b.title = L.items[item] || item;
    b.addEventListener("click", function () { selectItem(item); });
    bar.appendChild(b);
  });
  $("selectedInfo").textContent = S.selected ?
    (L.selected + (L.items[S.selected] || S.selected) + " · " + L.useOn) : "";
  /* journal */
  var je = $("journalEntries"); je.innerHTML = "";
  S.journal.forEach(function (id) {
    var j = L.journalData[id]; if (!j) return;
    var d = document.createElement("div");
    d.className = "journalEntry" +
      (["metaPhoto", "metaTicket", "metaCalc", "metaLetter",
        "metaGrandfather", "metaEighth"].indexOf(id) >= 0 ? " meta" : "");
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
    S = normalizeState(r.state, S.progress);
    lastPuzzle = puzzle();
    $("settingsPanel").classList.add("hidden");
    $("startScreen").classList.add("hidden");
    S.started = true; catLead(); refreshUI(); toast(t().slotLoaded);
  } else {
    toast(t().slot + n + ": " + t().slotEmpty);
  }
}
function goZone(z) {
  if (zoneOrder().indexOf(z) < 0) return;
  S.zone = z; S.selected = null; focusIdx = -1; hideLabel(); zoomOut(); catLead();
  save(); refreshUI();
}
function stepZone(d) {
  var order = zoneOrder();
  var i = order.indexOf(S.zone);
  goZone(order[((i + d) % order.length + order.length) % order.length]);
}
var PANELS = ["journalPanel", "settingsPanel", "detailPanel", "completeScreen",
  "startScreen", "episodesPanel", "dialoguePanel", "mapPanel", "clockPanel", "codePanel",
  "choicePanel", "creditsPanel"];
function openPanel(id) {
  $(id).classList.remove("hidden"); refreshUI();
  var b = $(id).querySelector ? $(id).querySelector("button") : null;
  if (b && b.focus) b.focus();
}
function closePanels() {
  /* choicePanel is deliberately not closable: both choices are good,
     but the finale asks the Keeper to pick one */
  ["journalPanel", "settingsPanel", "detailPanel", "episodesPanel", "mapPanel",
   "clockPanel", "codePanel", "creditsPanel"].forEach(function (id) {
     $(id).classList.add("hidden"); });
}
function anyPanelOpen() {
  return PANELS.some(function (id) { return !$(id).classList.contains("hidden"); });
}
function backupBeforeReset(reason) {
  try {
    var raw = window.ArchiveSave._rawGet("seventh-archive:v2:slot" + slot);
    if (raw) window.ArchiveSave._rawSet(
      "seventh-archive:v2:backup:" + reason + ":" + Date.now(), raw);
  } catch (e) {}
}
function restart() {
  backupBeforeReset("pre-restart");
  /* replay current episode only; the other episode snapshot survives */
  var settings = S.settings, progress = S.progress || {}, episode = S.episode;
  S = freshState(episode); S.settings = settings; S.progress = progress;
  S.started = true; S.introSeen = true;
  stashProgress();
  lastPuzzle = 1; focusIdx = -1;
  view.target = { scale: 1, cx: 640, cy: 360 };
  closePanels();
  $("completeScreen").classList.add("hidden");
  $("startScreen").classList.add("hidden");
  $("dialoguePanel").classList.add("hidden"); dialogue = null;
  $("choicePanel").classList.add("hidden");
  $("creditsPanel").classList.add("hidden");
  catLead(); save(); refreshUI(); toast(objective(), 5200);
}
function beginEpisode(episode, fresh) {
  audio(); startPad();
  episode = episode === "ep5" ? "ep5" : episode === "ep4" ? "ep4" :
    episode === "ep3" ? "ep3" : episode === "ep2" ? "ep2" : "ep1";
  stashProgress();
  var settings = S.settings, progress = S.progress || {};
  var snap = progress[episode];
  if (fresh || !snap || !snap.started) {
    S = freshState(episode); S.settings = settings; S.progress = progress;
  } else {
    S = applySnapshot(episode, snap, settings, progress);
  }
  lastPuzzle = puzzle();
  S.started = true;
  $("startScreen").classList.add("hidden");
  $("completeScreen").classList.add("hidden");
  $("choicePanel").classList.add("hidden");
  $("creditsPanel").classList.add("hidden");
  if (!S.introSeen) {
    var lines = episode === "ep5" ? t().ep5.intro :
      episode === "ep4" ? t().ep4.intro :
      episode === "ep3" ? t().ep3.intro :
      episode === "ep2" ? t().ep2.intro : t().intro;
    showDialogue(lines, function () {
      S.introSeen = true; catLead(); save(); refreshUI(); toast(objective(), 5600);
    }, t().dialogueLast);
  } else { catLead(); toast(objective(), 5200); }
  if (episode === "ep2") setTimeout(function () { sfx("clack"); }, 600);
  if (episode === "ep3") setTimeout(function () { sfx("dome"); }, 600);
  if (episode === "ep4") setTimeout(function () { sfx("musicBoxPartial"); }, 600);
  if (episode === "ep5") setTimeout(function () { sfx("reverseTick"); }, 600);
  save(); refreshUI();
}
function hasProgress(episode) {
  var snap = S.progress && S.progress[episode || S.episode];
  return !!(hadSave || S.started ||
    (snap && (snap.started || (snap.inventory || []).length > 1 ||
     Object.keys(snap.flags || {}).length || snap.completed)));
}
function begin(cont) {
  /* The big start button used to mean "fresh" and silently reset the
     current episode — a child tapping it lost everything. Now start
     ALWAYS continues existing progress; a fresh start is only the
     explicit new-game button, with confirmation. */
  if (cont === "new") {
    if (hasProgress() && typeof confirm === "function" &&
        !confirm(t().newGameConfirm)) return;
    backupBeforeReset("pre-new-game");
    beginEpisode(startEpisodeId(), true);
    return;
  }
  if (hasProgress(S.episode)) { beginEpisode(S.episode); return; }
  if (hasProgress(startEpisodeId())) { beginEpisode(startEpisodeId()); return; }
  beginEpisode(startEpisodeId(), false);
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
    if (h.id === "cat" && S.episode === "ep3" && S.zone === "telescope") return false;
    if (h.id === "cat" && S.episode === "ep4" && S.zone === "bed") return false;
    if (h.id === "cat" && S.episode === "ep5" && S.zone === "greatClock") return false;
    if (h.id === "magnifier" && has("magnifier")) return false;
    if (h.id === "oil" && (has("oil") || S.flags.gearOiled)) return false;
    if (S.episode === "ep2" && S.zone === "conductor" && !S.flags.conductorOpen &&
        h.id !== "conductorDoor" && h.id !== "cat") return false;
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
  var obj = objectiveHotspot();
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
    if (S.episode === "ep5") { g.addColorStop(0, "#26324a"); g.addColorStop(1, "#101623"); }
    else if (S.episode === "ep4") { g.addColorStop(0, "#7a5570"); g.addColorStop(1, "#2b1a30"); }
    else if (S.episode === "ep3") { g.addColorStop(0, "#2b1a4d"); g.addColorStop(1, "#120a28"); }
    else if (S.episode === "ep2") { g.addColorStop(0, "#16294d"); g.addColorStop(1, "#0a1428"); }
    else { g.addColorStop(0, "#4a3220"); g.addColorStop(1, "#241708"); }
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
function warm() {
  if (S.episode === "ep5")
    return S.completed ? 1 : (S.flags.grandfatherAwake ? 0.85 :
      (S.flags.keyAssembled ? 0.55 : (S.flags.sealsPlaced ? 0.32 : 0.1)));
  if (S.episode === "ep4")
    return S.flags.childSmiles ? 1 : (S.flags.melodyHeard ? 0.55 :
      (S.flags.trainDone ? 0.3 : 0.14));
  if (S.episode === "ep3")
    return S.flags.astronomerAwake ? 1 : (S.flags.beamOn ? 0.55 :
      (S.flags.lensInstalled ? 0.3 : 0.12));
  if (S.episode === "ep2")
    return S.flags.conductorAwake ? 1 : (S.flags.clockSet ? 0.55 : (S.flags.seatSat ? 0.3 : 0.12));
  return S.flags.teacherAwake ? 1 : (S.flags.pendulumOn ? 0.45 : 0);
}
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
/* ================= episode 2 scenes: night blue / gold ================= */
var NIGHT = { deep: "#0b1830", mid: "#16294d", panel: "#1d3358", teal: "#1f4a52",
  gold: "#e9c46a", goldDim: "#c9962e", cream: "#f6e8c8", velvet: "#5d2a3a",
  velvet2: "#7a3550", woodDark: "#3a2a1c" };
function swayAngle(now) { return S.settings.motion ? 0 : Math.sin(now / 1600) * 0.006; }
function nightWindow(x, y, w, h, now, variant) {
  ctx.save();
  rr(x, y, w, h, 26); ctx.clip();
  ctx.fillStyle = grad(x, y, x, y + h, [[0, "#081226"], [0.55, "#12264a"], [1, "#1d3358"]]);
  ctx.fillRect(x, y, w, h);
  /* stars */
  for (var i = 0; i < 46; i++) {
    var sx = x + ((i * 137) % Math.max(1, w - 8)) + 4;
    var sy = y + ((i * 89) % Math.max(1, Math.floor(h * 0.62))) + 4;
    var tw = S.settings.motion ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(now / 700 + i * 1.7));
    ctx.fillStyle = "rgba(255,243,214," + (0.35 + tw * 0.6) + ")";
    ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 2.4 : 1.4, 0, 7); ctx.fill();
  }
  /* moon */
  var mx = x + w * 0.8, my = y + h * 0.22;
  var mg = ctx.createRadialGradient(mx, my, 4, mx, my, 64);
  mg.addColorStop(0, "rgba(255,243,200,.95)"); mg.addColorStop(0.35, "rgba(255,233,176,.5)");
  mg.addColorStop(1, "rgba(255,233,176,0)");
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 64, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff3d6"; ctx.beginPath(); ctx.arc(mx, my, 21, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(190,170,130,.55)";
  ctx.beginPath(); ctx.arc(mx - 7, my - 4, 4.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 8, my + 7, 3.4, 0, 7); ctx.fill();
  /* memory silhouettes per station variant, once the seat woke them */
  if (S.flags.seatSat && variant) {
    ctx.fillStyle = "rgba(6,12,28,.88)";
    var base = y + h * 0.86;
    if (variant === "home" || variant === "school") {
      ctx.fillRect(x + w * 0.18, base - h * 0.34, w * 0.34, h * 0.34);
      ctx.beginPath(); ctx.moveTo(x + w * 0.13, base - h * 0.34);
      ctx.lineTo(x + w * 0.35, base - h * 0.52); ctx.lineTo(x + w * 0.57, base - h * 0.34);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(x + w * 0.26, base - h * 0.24, 17, 21);
      ctx.fillRect(x + w * 0.4, base - h * 0.24, 17, 21);
      if (variant === "school") { ctx.fillStyle = "#ffd166"; ctx.fillRect(x + w * 0.33, base - h * 0.62, 4, h * 0.12); }
    } else if (variant === "market") {
      for (var st = 0; st < 3; st++) {
        var stx = x + w * (0.12 + st * 0.27);
        ctx.fillStyle = "rgba(6,12,28,.9)"; ctx.fillRect(stx, base - h * 0.26, w * 0.2, h * 0.26);
        ctx.fillStyle = ["#a83a3a", "#c9962e", "#2c6e6a"][st];
        ctx.beginPath(); ctx.moveTo(stx - 8, base - h * 0.26);
        ctx.lineTo(stx + w * 0.1, base - h * 0.44); ctx.lineTo(stx + w * 0.2 + 8, base - h * 0.26);
        ctx.closePath(); ctx.fill();
      }
    } else if (variant === "seaside") {
      ctx.strokeStyle = "rgba(143,240,228,.75)"; ctx.lineWidth = 3;
      for (var wv = 0; wv < 4; wv++) {
        ctx.beginPath();
        for (var px = 0; px <= w; px += 16)
          ctx.lineTo(x + px, base - wv * 15 + Math.sin(px / 34 + wv + (S.settings.motion ? 0 : now / 500)) * 4);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffd166"; ctx.beginPath();
      ctx.arc(x + w * 0.24, base - h * 0.4, 15, 0, 7); ctx.fill();
    } else if (variant === "observatory") {
      ctx.beginPath(); ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + w * 0.45, base - h * 0.42, x + w, base);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(x + w * 0.4, base - h * 0.52, w * 0.18, h * 0.2);
      ctx.beginPath(); ctx.arc(x + w * 0.49, base - h * 0.52, w * 0.1, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + w * 0.5, base - h * 0.56);
      ctx.lineTo(x + w * 0.68, base - h * 0.78); ctx.stroke();
      ctx.fillStyle = "#fff3d6";
      ctx.beginPath(); ctx.arc(x + w * 0.74, base - h * 0.82, 5, 0, 7); ctx.fill();
    }
  }
  /* passing station lights (moving streaks) */
  var speed = S.settings.motion ? 0 : now / 9;
  for (var li = 0; li < 5; li++) {
    var lx = x + w - ((speed + li * 211) % (w + 240)) + 60;
    var ly = y + h * (0.58 + (li % 3) * 0.11);
    var lg = ctx.createLinearGradient(lx - 70, ly, lx + 14, ly);
    lg.addColorStop(0, "rgba(255,209,102,0)"); lg.addColorStop(1, "rgba(255,209,102,.85)");
    ctx.fillStyle = lg; ctx.fillRect(lx - 70, ly - 2.5, 84, 5);
    ctx.fillStyle = "#ffe9b0"; ctx.beginPath(); ctx.arc(lx + 12, ly, 4.5, 0, 7); ctx.fill();
  }
  /* rain on glass */
  ctx.strokeStyle = "rgba(190,220,255,.4)"; ctx.lineWidth = 1.6;
  for (var ri = 0; ri < 22; ri++) {
    var rx = x + ((ri * 173) % Math.max(1, w - 10)) + 5;
    var ry = y + ((ri * 67 + (S.settings.motion ? 0 : now / 14)) % Math.max(1, h - 30));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 17); ctx.stroke();
  }
  ctx.restore();
  /* frame + mullions + sill */
  ctx.strokeStyle = NIGHT.goldDim; ctx.lineWidth = 7; rr(x, y, w, h, 26); ctx.stroke();
  ctx.strokeStyle = "rgba(201,150,46,.75)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + h * 0.52); ctx.lineTo(x + w - 4, y + h * 0.52); ctx.stroke();
  wood(x - 10, y + h + 2, w + 20, 18, "#4a3421");
}
function trainBase(now, top, bot) {
  ctx.fillStyle = grad(0, 0, 0, 720, [[0, top], [0.58, bot], [1, "#0a1428"]]);
  ctx.fillRect(-300, -300, 1880, 1020);
  ctx.fillStyle = "rgba(233,196,106,.06)";
  for (var wx = 0; wx < 1280; wx += 92) ctx.fillRect(wx, 0, 3, 540);
  ctx.fillStyle = "rgba(233,196,106,.16)"; ctx.fillRect(-60, 118, 1400, 4);
  wood(-60, 532, 1400, 24, "#4a3421");
  ctx.fillStyle = grad(0, 556, 0, 760, [[0, "#22355c"], [1, "#0c1830"]]);
  ctx.fillRect(-300, 556, 1880, 240);
  ctx.strokeStyle = "rgba(233,196,106,.22)"; ctx.lineWidth = 2;
  for (var fx = -80; fx < 1400; fx += 104) {
    ctx.beginPath(); ctx.moveTo(fx, 556); ctx.lineTo(fx - 52, 760); ctx.stroke();
  }
  /* carpet runner */
  ctx.save(); ctx.translate(640, 668); ctx.scale(1, 0.3);
  var rug = ctx.createRadialGradient(0, 0, 40, 0, 0, 430);
  rug.addColorStop(0, "#274b73"); rug.addColorStop(0.72, "#1d3358");
  rug.addColorStop(0.9, "#c9962e"); rug.addColorStop(1, "#12264a");
  ctx.fillStyle = rug; ctx.beginPath(); ctx.arc(0, 0, 430, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(233,196,106,.6)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 330, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 210, 0, 7); ctx.stroke();
  ctx.restore();
  /* hanging straps + lamps swinging with the train */
  var swing = S.settings.motion ? 0.03 : Math.sin(now / 980) * 0.14;
  [210, 520, 830, 1120].forEach(function (hx, i) {
    var a = swing * (i % 2 ? -1 : 1);
    ctx.save(); ctx.translate(hx, 0); ctx.rotate(a);
    ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 74); ctx.stroke();
    ctx.strokeStyle = "#5d2a3a"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(0, 104, 24, 34, 0, 0, 7); ctx.stroke();
    ctx.restore();
  });
  [365, 675, 975].forEach(function (hx, i) {
    var a = swing * (i % 2 ? 1 : -1) * 0.8;
    ctx.save(); ctx.translate(hx, 0); ctx.rotate(a);
    ctx.strokeStyle = "#33200e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 52); ctx.stroke();
    var lg = ctx.createRadialGradient(0, 78, 4, 0, 78, 92);
    lg.addColorStop(0, "rgba(255,222,150,.75)"); lg.addColorStop(1, "rgba(255,222,150,0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, 78, 92, 0, 7); ctx.fill();
    ctx.fillStyle = grad(-34, 48, 34, 88, [[0, "#2c6e6a"], [1, "#173f42"]]);
    ctx.beginPath(); ctx.moveTo(-36, 86); ctx.lineTo(-16, 50); ctx.lineTo(16, 50);
    ctx.lineTo(36, 86); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe9b0";
    ctx.beginPath(); ctx.ellipse(0, 86, 34, 8, 0, 0, 7); ctx.fill();
    ctx.restore();
  });
}
function drawSeat(x, y, num, highlight) {
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath(); ctx.ellipse(x + 80, y + 238, 92, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = grad(x, y, x, y + 240, [[0, highlight ? "#8a3d5c" : NIGHT.velvet2],
    [1, NIGHT.velvet]]);
  rr(x, y, 160, 190, 34); ctx.fill();
  ctx.strokeStyle = highlight ? "#ffd166" : "rgba(233,196,106,.55)";
  ctx.lineWidth = highlight ? 4 : 2.5; rr(x, y, 160, 190, 34); ctx.stroke();
  ctx.fillStyle = "rgba(255,233,176,.14)";
  for (var i = 0; i < 3; i++) { rr(x + 18, y + 26 + i * 52, 124, 34, 14); ctx.fill(); }
  ctx.fillStyle = grad(x, y + 168, x, y + 226, [[0, "#7a3550"], [1, "#4a2030"]]);
  rr(x - 8, y + 168, 176, 58, 20); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center";
  ctx.fillText(String(num), x + 80, y + 40);
  wood(x + 12, y + 224, 16, 30, "#3a2a1c"); wood(x + 132, y + 224, 16, 30, "#3a2a1c");
}
function drawPassenger(x, y, now, kind) {
  var breathe = S.settings.motion ? 0 : Math.sin(now / 2400 + x) * 1.4;
  ctx.save(); ctx.translate(x, y + breathe);
  var coat = kind === "boy" ? "#2c6e6a" : kind === "woman" ? "#7a3550" : "#33526e";
  ctx.fillStyle = grad(-56, -40, 56, 120, [[0, coat], [1, "#16294d"]]);
  ctx.beginPath(); ctx.ellipse(0, 62, 58, 74, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#f0dcb2"; rr(-16, 8, 32, 54, 8); ctx.fill();
  var skin = ctx.createRadialGradient(-8, -62, 6, 0, -48, 52);
  skin.addColorStop(0, "#f6d9b8"); skin.addColorStop(1, "#d9a878");
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -48, 40, 0, 7); ctx.fill();
  ctx.fillStyle = kind === "old" ? "#e8e2d4" : kind === "woman" ? "#4a2c14" : "#33200e";
  ctx.beginPath(); ctx.arc(0, -66, 41, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  if (kind === "woman") { ctx.beginPath(); ctx.ellipse(38, -34, 15, 34, 0.25, 0, 7); ctx.fill(); }
  if (kind === "old") {
    ctx.fillStyle = "#e8e2d4";
    ctx.beginPath(); ctx.ellipse(0, -16, 26, 30, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-15, -50, 11, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(15, -50, 11, 0, 7); ctx.stroke();
  }
  ctx.strokeStyle = "#5a3d16"; ctx.lineWidth = 3; ctx.lineCap = "round";
  if (kind === "boy") {
    [-14, 14].forEach(function (ex) {
      ctx.beginPath(); ctx.arc(ex, -50, 6, 0.15, Math.PI - 0.15); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(0, -32, 15, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.fillRect(-8, -27, 7, 8);
  } else {
    [-14, 14].forEach(function (ex) {
      ctx.beginPath(); ctx.moveTo(ex - 7, -50);
      ctx.quadraticCurveTo(ex, -44, ex + 7, -50); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(0, -30, 11, 0.3, Math.PI - 0.3); ctx.stroke();
  }
  ctx.fillStyle = "rgba(217,122,138,.55)";
  ctx.beginPath(); ctx.arc(-26, -34, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(26, -34, 8, 0, 7); ctx.fill();
  if (kind === "woman") {
    ctx.fillStyle = "#f6e8c8"; rr(-42, 74, 84, 52, 5); ctx.fill();
    ctx.strokeStyle = "rgba(90,61,22,.6)"; ctx.lineWidth = 1.6;
    for (var i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-32, 88 + i * 10); ctx.lineTo(32, 88 + i * 10); ctx.stroke();
    }
    if (S.secretsFound.indexOf("humPassenger") >= 0) {
      ctx.fillStyle = "#ffd166"; ctx.font = "22px Georgia"; ctx.textAlign = "center";
      ctx.fillText("♪", 58, -84 + (S.settings.motion ? 0 : Math.sin(now / 500) * 5));
    }
  }
  if (kind === "old") {
    ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(56, 20); ctx.lineTo(66, 132); ctx.stroke();
    ctx.beginPath(); ctx.arc(50, 14, 13, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
}
function drawConductorFigure(x, y, now) {
  var awake = S.flags.conductorAwake;
  var breathe = S.settings.motion ? 0 : Math.sin(now / (awake ? 1200 : 2600)) * (awake ? 2 : 1);
  ctx.save(); ctx.translate(x, y + breathe);
  ctx.fillStyle = "rgba(0,0,0,.42)";
  ctx.beginPath(); ctx.ellipse(0, 252, 104, 18, 0, 0, 7); ctx.fill();
  ctx.fillStyle = grad(-78, -60, 78, 250, [[0, "#274b73"], [0.6, "#1d3358"], [1, "#0f2142"]]);
  ctx.beginPath(); ctx.moveTo(-66, 250); ctx.quadraticCurveTo(-82, 40, -48, -38);
  ctx.lineTo(48, -38); ctx.quadraticCurveTo(82, 40, 66, 250); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 240); ctx.stroke();
  [-70, 0, 70, 140].forEach(function (by) {
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(-22, by + 40, 6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(22, by + 40, 6, 0, 7); ctx.fill();
  });
  ctx.fillStyle = "#f6e8c8"; rr(-20, -44, 40, 62, 8); ctx.fill();
  ctx.fillStyle = "#7a2e2e";
  ctx.beginPath(); ctx.moveTo(-9, -40); ctx.lineTo(9, -40); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
  /* outstretched hand toward the player */
  ctx.strokeStyle = "#1d3358"; ctx.lineWidth = 34; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(52, 6); ctx.quadraticCurveTo(128, 30, 168, 74); ctx.stroke();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(150, 58); ctx.lineTo(166, 72); ctx.stroke();
  var skin = ctx.createRadialGradient(176, 82, 4, 182, 88, 34);
  skin.addColorStop(0, "#f6d9b8"); skin.addColorStop(1, "#d9a878");
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(184, 90, 30, 17, 0.5, 0, 7); ctx.fill();
  ctx.strokeStyle = "#d9a878"; ctx.lineWidth = 7;
  [0, 1, 2].forEach(function (i) {
    ctx.beginPath(); ctx.moveTo(198, 82 + i * 9); ctx.lineTo(220, 78 + i * 10); ctx.stroke();
  });
  if (awake) {
    ctx.save(); ctx.translate(196, 66); ctx.rotate(-0.14);
    ctx.fillStyle = "#f6e8c8"; rr(-44, -22, 88, 44, 6); ctx.fill();
    ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 2.5; rr(-44, -22, 88, 44, 6); ctx.stroke();
    ctx.fillStyle = "#7a2e2e"; ctx.font = "bold 15px Arial"; ctx.textAlign = "center";
    ctx.fillText(S.settings.lang === "he" ? "הביתה" : "HOME", 0, 5);
    ctx.restore();
  }
  /* head + cap */
  var hg = ctx.createRadialGradient(-12, -108, 8, 0, -92, 62);
  hg.addColorStop(0, "#f6d9b8"); hg.addColorStop(1, "#d9a878");
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -92, 48, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath(); ctx.ellipse(0, -58, 30, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#1d3358";
  ctx.beginPath(); ctx.arc(0, -122, 50, Math.PI, 0); ctx.fill();
  rr(-58, -128, 116, 18, 8); ctx.fill();
  ctx.fillStyle = "#0f2142"; rr(-66, -114, 132, 12, 6); ctx.fill();
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 19px Georgia"; ctx.textAlign = "center";
  ctx.fillText("00:07", 0, -128);
  ctx.strokeStyle = "#5a3d16"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  if (awake) {
    [-17, 17].forEach(function (ex) {
      ctx.fillStyle = "#33200e"; ctx.beginPath(); ctx.arc(ex, -94, 4.6, 0, 7); ctx.fill();
    });
    ctx.beginPath(); ctx.arc(0, -76, 18, 0.25, Math.PI - 0.25); ctx.stroke();
  } else {
    [-17, 17].forEach(function (ex) {
      ctx.beginPath(); ctx.moveTo(ex - 8, -94);
      ctx.quadraticCurveTo(ex, -87, ex + 8, -94); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(0, -74, 13, 0.3, Math.PI - 0.3); ctx.stroke();
  }
  ctx.fillStyle = "rgba(217,122,138,.5)";
  ctx.beginPath(); ctx.arc(-31, -78, 9, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(31, -78, 9, 0, 7); ctx.fill();
  /* lantern in other hand once lit */
  if (has("litLamp") || awake) {
    var lg2 = ctx.createRadialGradient(-96, 96, 4, -96, 96, 86);
    lg2.addColorStop(0, "rgba(255,222,150,.8)"); lg2.addColorStop(1, "rgba(255,222,150,0)");
    ctx.fillStyle = lg2; ctx.beginPath(); ctx.arc(-96, 96, 86, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function drawLantern(x, y, now, lit) {
  ctx.save(); ctx.translate(x, y);
  if (lit) {
    var flick = S.settings.motion ? 1 : 0.9 + Math.sin(now / 130) * 0.1;
    var g = ctx.createRadialGradient(0, 0, 4, 0, 0, 120 * flick);
    g.addColorStop(0, "rgba(255,222,150,.85)"); g.addColorStop(1, "rgba(255,222,150,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 120 * flick, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, -44, 17, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = grad(-26, -34, 26, 40, [[0, "#c9962e"], [1, "#7a5a1e"]]);
  rr(-27, -34, 54, 72, 10); ctx.fill();
  ctx.fillStyle = lit ? "#ffe9b0" : "#33526e";
  rr(-18, -24, 36, 50, 8); ctx.fill();
  if (lit) {
    ctx.fillStyle = "#fff8e6";
    ctx.beginPath(); ctx.ellipse(0, 2, 9, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#e08a2e";
    ctx.beginPath(); ctx.ellipse(0, 8, 5, 9, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "#5a3d16"; ctx.lineWidth = 3; rr(-27, -34, 54, 72, 10); ctx.stroke();
  ctx.restore();
}
function scenePlatform(now) {
  trainBase(now, "#10203f", "#16294d");
  nightWindow(90, 60, 330, 210, now, "school");
  ctx.fillStyle = "#0f2142"; rr(120, 282, 270, 52, 12); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3; rr(120, 282, 270, 52, 12); ctx.stroke();
  ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 25px Georgia"; ctx.textAlign = "center";
  ctx.fillText(S.settings.lang === "he" ? "תחנת חצות · 00:07" : "MIDNIGHT · 00:07", 255, 316);
  drawClockFace(565, 150, 74, 0, 7, false, now);
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 20px Georgia";
  ctx.fillText("00:07", 565, 66);
  /* bench + newspaper */
  wood(130, 540, 320, 26, "#54371c"); wood(130, 492, 320, 22, "#6b4423");
  wood(152, 566, 22, 58, "#3a2a1c"); wood(406, 566, 22, 58, "#3a2a1c");
  ctx.save(); ctx.translate(300, 528); ctx.rotate(-0.07);
  ctx.fillStyle = "#f0dcb2"; rr(-62, -20, 124, 38, 4); ctx.fill();
  ctx.strokeStyle = "rgba(90,61,22,.7)"; ctx.lineWidth = 2;
  for (var i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-48, -8 + i * 11); ctx.lineTo(48, -8 + i * 11); ctx.stroke();
  }
  ctx.restore();
  drawConductorFigure(800, 330, now);
  if (has("litLamp")) drawLantern(688, 470, now, true);
  /* archive door with two sockets */
  wood(1060, 60, 200, 500, "#2c3a5c");
  ctx.fillStyle = grad(1076, 76, 1244, 544, [[0, "#274b73"], [1, "#0f2142"]]);
  rr(1076, 76, 168, 468, 16); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3.5; rr(1076, 76, 168, 468, 16); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center";
  ctx.fillText("VII", 1160, 140);
  [0, 1].forEach(function (i) {
    var cy = 230 + i * 130;
    var filled = i === 0 || S.flags.seal2Placed;
    ctx.fillStyle = filled ? "#ffd166" : "#0a1428";
    ctx.beginPath(); ctx.arc(1160, cy, 42, 0, 7); ctx.fill();
    ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = filled ? "#7a2e2e" : "rgba(233,196,106,.5)";
    ctx.font = "bold 34px Georgia"; ctx.fillText("✦", 1160, cy + 12);
  });
  if (S.flags.conductorAwake && !S.completed) {
    var dg = ctx.createRadialGradient(1160, 360, 8, 1160, 360, 190);
    dg.addColorStop(0, "rgba(255,222,150,.5)"); dg.addColorStop(1, "rgba(255,222,150,0)");
    ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(1160, 360, 190, 0, 7); ctx.fill();
  }
}
function sceneCarriage(now) {
  trainBase(now, "#14264a", "#1d3358");
  nightWindow(80, 60, 340, 280, now, "home");
  /* age photos */
  wood(450, 60, 330, 200, "#3a2a1c");
  ctx.fillStyle = "#0f2142"; rr(464, 74, 302, 172, 10); ctx.fill();
  [["8 · 4", "#2c6e6a"], ["31 · 9", "#7a3550"], ["78 · 6", "#33526e"]].forEach(function (ph, i) {
    var px = 492 + i * 102;
    ctx.fillStyle = grad(px, 88, px + 84, 196, [[0, "#d9c9a8"], [1, "#a98d5f"]]);
    rr(px, 88, 84, 108, 6); ctx.fill();
    ctx.fillStyle = ph[1];
    ctx.beginPath(); ctx.arc(px + 42, 128, 21, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(px + 42, 182, 30, 24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 21px Georgia"; ctx.textAlign = "center";
    ctx.fillText(ph[0], px + 42, 228);
  });
  /* luggage rack + bags */
  wood(820, 286, 360, 20, "#54371c");
  [[856, "#7a3550"], [968, "#2c6e6a"], [1080, "#8a6420"]].forEach(function (bag, i) {
    ctx.fillStyle = grad(bag[0], 150, bag[0] + 96, 286, [[0, bag[1]], [1, "#16294d"]]);
    rr(bag[0], 168 + (i % 2) * 14, 96, 118 - (i % 2) * 14, 18); ctx.fill();
    ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(bag[0] + 48, 168 + (i % 2) * 14, 24, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#ffd166"; ctx.fillRect(bag[0] + 38, 214, 20, 16);
  });
  if (!S.flags.blankTicket) {
    ctx.save(); ctx.translate(1016, 150); ctx.rotate(-0.12);
    ctx.fillStyle = "#f6e8c8"; rr(-46, -26, 92, 52, 6); ctx.fill();
    ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 3; rr(-46, -26, 92, 52, 6); ctx.stroke();
    ctx.fillStyle = "#7a2e2e"; ctx.font = "bold 22px Georgia"; ctx.textAlign = "center";
    ctx.fillText("🎫 ?", 0, 8); ctx.restore();
  }
  drawSeat(105, 400, 4, false); drawPassenger(185, 478, now, "boy");
  drawSeat(345, 400, 9, false); drawPassenger(425, 478, now, "woman");
  drawSeat(585, 400, 6, false); drawPassenger(665, 478, now, "old");
  drawSeat(835, 400, 7, true);
  if (S.flags.seatSat) {
    ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 19px Arial"; ctx.textAlign = "center";
    ctx.fillText(S.settings.lang === "he" ? "המושב שלכם ✓" : "Your seat ✓", 915, 392);
  }
  drawSeat(1055, 400, 11, false);
}
function sceneConductor(now) {
  trainBase(now, "#10203f", "#1a2f52");
  /* door */
  wood(90, 90, 300, 470, "#3a2a1c");
  ctx.fillStyle = grad(108, 108, 372, 542, [[0, "#274b73"], [1, "#0f2142"]]);
  rr(108, 108, 264, 434, 14); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3; rr(108, 108, 264, 434, 14); ctx.stroke();
  if (!S.flags.conductorOpen) {
    nightWindow(150, 140, 180, 170, now, null);
    if (S.flags.handprints) {
      ctx.fillStyle = "rgba(255,222,150,.9)";
      [[196, 380], [262, 420], [222, 472]].forEach(function (hp) {
        ctx.beginPath(); ctx.ellipse(hp[0], hp[1], 21, 27, 0.3, 0, 7); ctx.fill();
        for (var fi = 0; fi < 4; fi++) {
          ctx.beginPath();
          ctx.ellipse(hp[0] - 16 + fi * 11, hp[1] - 34, 5.5, 13, (fi - 1.5) * 0.22, 0, 7);
          ctx.fill();
        }
      });
    }
    /* triangle lock */
    ctx.fillStyle = "#0a1428";
    ctx.beginPath(); ctx.moveTo(240, 330); ctx.lineTo(282, 402); ctx.lineTo(198, 402);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#ffd166"; ctx.font = "bold 24px Georgia"; ctx.textAlign = "center";
    ctx.fillText("🔺", 240, 386);
  } else {
    ctx.fillStyle = "rgba(255,222,150,.16)"; rr(108, 108, 264, 434, 14); ctx.fill();
    drawLantern(240, 300, now, true);
    ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 21px Arial"; ctx.textAlign = "center";
    ctx.fillText(S.settings.lang === "he" ? "תא הכרטיסן פתוח ✓" : "Cabin open ✓", 240, 470);
  }
  /* station board */
  wood(430, 70, 520, 190, "#3a2a1c");
  ctx.fillStyle = "#0a1428"; rr(446, 86, 488, 158, 12); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3; rr(446, 86, 488, 158, 12); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 26px Georgia"; ctx.textAlign = "center";
  ctx.fillText(S.settings.lang === "he" ? "לוח התחנות · 00:07" : "STATIONS · 00:07", 690, 128);
  STATION_ORDER.forEach(function (st, i) {
    var cx = 515 + i * 88, lit = S.flags.stationsDone || S.stationProgress > i;
    var g = ctx.createRadialGradient(cx, 182, 3, cx, 182, 42);
    g.addColorStop(0, lit ? "rgba(255,222,150,.95)" : "rgba(120,140,180,.25)");
    g.addColorStop(1, "rgba(255,222,150,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, 182, 42, 0, 7); ctx.fill();
    ctx.fillStyle = lit ? "#ffd166" : "#33526e";
    ctx.beginPath(); ctx.arc(cx, 182, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = "24px Arial"; ctx.fillText(["🏠", "🎒", "🧺", "🌊", "🔭"][i], cx, 226);
  });
  /* five station buttons */
  var btns = [["home", "🏠"], ["school", "🎒"], ["market", "🧺"],
              ["seaside", "🌊"], ["observatory", "🔭"]];
  btns.forEach(function (b, i) {
    var bx = 452 + i * 160, by = 292;
    var lit = S.flags.stationsDone || STATION_ORDER[S.stationProgress] === b[0];
    ctx.fillStyle = grad(bx, by, bx, by + 126, [[0, lit ? "#8a6420" : "#274b73"],
      [1, lit ? "#5d4312" : "#12264a"]]);
    rr(bx, by, 126, 126, 22); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3.5; rr(bx, by, 126, 126, 22); ctx.stroke();
    ctx.font = "54px Arial"; ctx.textAlign = "center";
    ctx.fillText(b[1], bx + 63, by + 82);
  });
  /* route map */
  wood(430, 460, 330, 200, "#3a2a1c");
  ctx.fillStyle = grad(446, 476, 744, 644, [[0, "#e8dcc0"], [1, "#c9b48a"]]);
  rr(446, 476, 298, 168, 8); ctx.fill();
  ctx.strokeStyle = "#7a2e2e"; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(478, 596);
  ctx.bezierCurveTo(540, 520, 620, 620, 712, 516); ctx.stroke(); ctx.setLineDash([]);
  if (S.secretsFound.indexOf("routeHidden") >= 0) {
    ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(478, 620);
    ctx.bezierCurveTo(560, 560, 640, 640, 712, 560); ctx.stroke();
  }
  ["🏠", "🎒", "🧺", "🌊", "🔭"].forEach(function (ic, i) {
    ctx.font = "25px Arial"; ctx.textAlign = "center";
    ctx.fillText(ic, 492 + i * 54, 540 + (i % 2) * 62);
  });
  /* desk */
  wood(800, 540, 380, 34, "#54371c");
  wood(824, 574, 30, 92, "#3a2a1c"); wood(1126, 574, 30, 92, "#3a2a1c");
  wood(880, 584, 220, 72, "#4a3421");
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 2; rr(894, 596, 192, 48, 8); ctx.stroke();
  if (!S.flags.deskChecked && S.flags.conductorOpen) {
    ctx.save(); ctx.translate(920, 516); ctx.rotate(-0.1);
    ctx.fillStyle = "#f6e8c8"; rr(-58, -30, 116, 58, 6); ctx.fill();
    ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 3; rr(-58, -30, 116, 58, 6); ctx.stroke();
    ctx.fillStyle = "#7a2e2e"; ctx.font = "bold 19px Georgia"; ctx.textAlign = "center";
    ctx.fillText("00:07", 0, 6); ctx.restore();
    ctx.font = "34px Arial"; ctx.fillText("✂️", 1046, 526);
    ctx.fillText("🖊️", 1116, 526);
  }
  /* bell */
  var bellSwing = S.settings.motion ? 0 : Math.sin(now / 700) * 0.08;
  ctx.save(); ctx.translate(1140, 92); ctx.rotate(bellSwing);
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 42); ctx.stroke();
  var bg = ctx.createRadialGradient(-14, 62, 4, 0, 78, 58);
  bg.addColorStop(0, "#fff3c4"); bg.addColorStop(1, "#b98a2e");
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(-42, 112); ctx.quadraticCurveTo(-38, 52, 0, 44);
  ctx.quadraticCurveTo(38, 52, 42, 112); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a5a1e"; ctx.beginPath(); ctx.arc(0, 122, 11, 0, 7); ctx.fill();
  ctx.restore();
}
function sceneLuggage(now) {
  trainBase(now, "#0f2142", "#1a2f52");
  nightWindow(90, 60, 300, 240, now, "seaside");
  /* parcels */
  [[462, 116, "#8a6420"], [586, 100, "#7a3550"], [700, 124, "#2c6e6a"]].forEach(function (pc) {
    ctx.fillStyle = grad(pc[0], pc[1], pc[0] + 104, pc[1] + 130, [[0, pc[2]], [1, "#16294d"]]);
    rr(pc[0], pc[1], 104, 130, 10); ctx.fill();
    ctx.strokeStyle = "rgba(246,232,200,.75)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(pc[0] + 52, pc[1]); ctx.lineTo(pc[0] + 52, pc[1] + 130); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pc[0], pc[1] + 65); ctx.lineTo(pc[0] + 104, pc[1] + 65); ctx.stroke();
    ctx.fillStyle = "#f6e8c8"; rr(pc[0] + 24, pc[1] + 44, 56, 34, 4); ctx.fill();
  });
  wood(440, 252, 340, 20, "#54371c");
  /* suitcase */
  ctx.fillStyle = "rgba(0,0,0,.42)";
  ctx.beginPath(); ctx.ellipse(610, 596, 190, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = grad(460, 330, 760, 580, [[0, "#7a4a2e"], [0.55, "#5d3a1c"], [1, "#3a2410"]]);
  rr(460, 330, 300, 250, 30); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 4; rr(460, 330, 300, 250, 30); ctx.stroke();
  ctx.strokeStyle = "rgba(246,232,200,.5)"; ctx.lineWidth = 8;
  [520, 700].forEach(function (sx) {
    ctx.beginPath(); ctx.moveTo(sx, 330); ctx.lineTo(sx, 580); ctx.stroke();
  });
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(610, 330, 52, Math.PI, 0); ctx.stroke();
  if (S.flags.suitcaseOpen) {
    ctx.fillStyle = "#180e05"; rr(484, 356, 252, 150, 20); ctx.fill();
    if (!S.flags.suitcaseLooted) {
      drawLantern(560, 448, now, false);
      ctx.font = "44px Arial"; ctx.textAlign = "center";
      ctx.fillText("🔺", 656, 466); ctx.fillText("🧭", 716, 466);
    }
  } else {
    ctx.fillStyle = "#0a1428"; rr(548, 420, 124, 74, 14); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3.5; rr(548, 420, 124, 74, 14); ctx.stroke();
    ctx.fillStyle = "#ffd166"; ctx.font = "bold 40px Georgia"; ctx.textAlign = "center";
    ctx.fillText("· · ·", 610, 472);
  }
  ["🏠", "🌊", "🔭"].forEach(function (ic, i) {
    ctx.font = "26px Arial"; ctx.textAlign = "center";
    ctx.fillText(ic, 506 + i * 104, 552);
  });
  /* crate */
  ctx.fillStyle = "rgba(0,0,0,.42)";
  ctx.beginPath(); ctx.ellipse(1020, 618, 186, 22, 0, 0, 7); ctx.fill();
  wood(860, 320, 320, 286, "#6b4c22");
  ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(860, 320); ctx.lineTo(1180, 606); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1180, 320); ctx.lineTo(860, 606); ctx.stroke();
  if (!S.flags.crateCut) {
    ctx.strokeStyle = "#d9c9a8"; ctx.lineWidth = 11; ctx.lineCap = "round";
    [386, 463, 540].forEach(function (ry) {
      ctx.beginPath(); ctx.moveTo(852, ry);
      ctx.bezierCurveTo(950, ry + 16, 1090, ry - 16, 1188, ry); ctx.stroke();
    });
    ctx.fillStyle = S.flags.stationsDone ? "#ffd166" : "#33526e";
    ctx.beginPath(); ctx.arc(1020, 463, 30, 0, 7); ctx.fill();
    ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.font = "30px Arial"; ctx.textAlign = "center";
    ctx.fillText(S.flags.stationsDone ? "✂️" : "🔒", 1020, 474);
  } else if (!S.flags.clockTaken) {
    drawClockFace(1020, 463, 62, 11, 52, false, now);
  } else {
    ctx.fillStyle = "#e8dcc0";
    for (var si = 0; si < 14; si++) {
      ctx.save(); ctx.translate(900 + (si * 53) % 240, 430 + (si * 37) % 130);
      ctx.rotate(si * 0.7); ctx.fillRect(-26, -3, 52, 6); ctx.restore();
    }
  }
  /* tags */
  wood(110, 380, 280, 220, "#3a2a1c");
  ctx.fillStyle = "#0f2142"; rr(124, 394, 252, 192, 10); ctx.fill();
  ["🏠", "🎒", "🧺", "🌊", "🔭", "🎫"].forEach(function (ic, i) {
    var tx = 158 + (i % 3) * 82, ty = 428 + Math.floor(i / 3) * 88;
    ctx.save(); ctx.translate(tx, ty); ctx.rotate((i % 3 - 1) * 0.09);
    ctx.fillStyle = "#f0dcb2"; rr(-32, -26, 64, 52, 6); ctx.fill();
    ctx.strokeStyle = "#c9962e"; ctx.setLineDash([4, 3]); ctx.lineWidth = 2;
    rr(-27, -21, 54, 42, 5); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = "26px Arial"; ctx.textAlign = "center"; ctx.fillText(ic, 0, 10);
    ctx.restore();
  });
  if (S.secretsFound.indexOf("stampLuggage") < 0) drawStamp(352, 416, false);
}
function sceneDining(now) {
  trainBase(now, "#16294d", "#1f3358");
  nightWindow(90, 60, 380, 290, now, "market");
  /* round window */
  ctx.save();
  ctx.beginPath(); ctx.arc(655, 175, 108, 0, 7); ctx.clip();
  ctx.fillStyle = grad(547, 67, 763, 283, [[0, "#081226"], [1, "#1d3358"]]);
  ctx.fillRect(547, 67, 216, 216);
  for (var i = 0; i < 30; i++) {
    ctx.fillStyle = "rgba(255,243,214,.85)";
    ctx.beginPath();
    ctx.arc(560 + (i * 61) % 190, 82 + (i * 43) % 150, i % 6 === 0 ? 2.3 : 1.3, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = "#fff3d6"; ctx.beginPath(); ctx.arc(716, 116, 19, 0, 7); ctx.fill();
  if (S.flags.seatSat) {
    /* Noam the elephant on a floating island, passing by */
    var ex = S.settings.motion ? 640 : 560 + ((now / 26) % 240);
    ctx.fillStyle = "#2c6e6a";
    ctx.beginPath(); ctx.ellipse(ex, 238, 58, 17, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(ex - 34, 248); ctx.lineTo(ex, 282); ctx.lineTo(ex + 34, 248);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a93a8";
    ctx.beginPath(); ctx.ellipse(ex, 206, 34, 26, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 34, 196, 20, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ex + 22, 196, 13, 17, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a93a8"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(ex + 50, 204);
    ctx.quadraticCurveTo(ex + 72, 196, ex + 70, 172); ctx.stroke();
    ctx.strokeStyle = "#14121c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ex + 30, 192, 8, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex + 47, 192, 8, 0, 7); ctx.stroke();
    ctx.fillStyle = "#8a93a8";
    ctx.fillRect(ex - 24, 222, 12, 20); ctx.fillRect(ex + 12, 222, 12, 20);
  }
  ctx.restore();
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(655, 175, 108, 0, 7); ctx.stroke();
  /* menu */
  wood(860, 110, 240, 300, "#3a2a1c");
  ctx.fillStyle = grad(876, 126, 1084, 394, [[0, "#f6e8c8"], [1, "#e0cda2"]]);
  rr(876, 126, 208, 268, 8); ctx.fill();
  ctx.fillStyle = "#7a2e2e"; ctx.font = "bold 27px Georgia"; ctx.textAlign = "center";
  ctx.fillText(S.settings.lang === "he" ? "תפריט הלילה" : "NIGHT MENU", 980, 172);
  ctx.font = "34px Arial";
  ctx.fillText("🍲  🍵  🍰", 980, 236);
  ctx.strokeStyle = "rgba(90,61,22,.65)"; ctx.lineWidth = 2;
  for (var mi = 0; mi < 4; mi++) {
    ctx.beginPath(); ctx.moveTo(908, 272 + mi * 30); ctx.lineTo(1052, 272 + mi * 30); ctx.stroke();
  }
  if (S.secretsFound.indexOf("stampDining") < 0) drawStamp(1096, 132, false);
  /* table */
  ctx.fillStyle = "rgba(0,0,0,.42)";
  ctx.beginPath(); ctx.ellipse(460, 648, 300, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = grad(200, 500, 720, 620, [[0, "#f6e8c8"], [1, "#d9c9a8"]]);
  ctx.beginPath(); ctx.ellipse(460, 548, 282, 66, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c9962e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(460, 548, 282, 66, 0, 0, 7); ctx.stroke();
  wood(438, 596, 44, 58, "#3a2a1c");
  /* teapot + steam + cups */
  ctx.save(); ctx.translate(392, 500);
  var tg = ctx.createRadialGradient(-18, -26, 8, 0, 0, 76);
  tg.addColorStop(0, "#bfe3ff"); tg.addColorStop(0.55, "#3a6ea8"); tg.addColorStop(1, "#1d3358");
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.ellipse(0, 8, 62, 48, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(52, -6); ctx.lineTo(96, -34); ctx.lineTo(104, -22);
  ctx.lineTo(62, 14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#1d3358"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(-62, 2, 26, Math.PI * 0.55, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(0, -44, 11, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (var st2 = 0; st2 < 3; st2++) {
    var wob = S.settings.motion ? 0 : Math.sin(now / 620 + st2 * 2) * 7;
    ctx.beginPath(); ctx.moveTo(88 + st2 * 9, -52);
    ctx.quadraticCurveTo(96 + wob, -82, 86 + st2 * 9 - wob, -108); ctx.stroke();
  }
  ctx.restore();
  [[540, "#a83a3a"], [624, "#2c6e6a"]].forEach(function (cup) {
    ctx.fillStyle = cup[1]; rr(cup[0], 506, 54, 40, 9); ctx.fill();
    ctx.strokeStyle = cup[1]; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cup[0] + 62, 526, 15, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = "#6b4423";
    ctx.beginPath(); ctx.ellipse(cup[0] + 27, 510, 24, 7, 0, 0, 7); ctx.fill();
  });
  /* matchbox */
  ctx.save(); ctx.translate(980, 520); ctx.rotate(-0.06);
  ctx.fillStyle = grad(-110, -58, 110, 58, [[0, "#a83a3a"], [1, "#6e2222"]]);
  rr(-112, -60, 224, 120, 14); ctx.fill();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; rr(-112, -60, 224, 120, 14); ctx.stroke();
  ctx.font = "52px Arial"; ctx.textAlign = "center"; ctx.fillText("🚂", 0, 2);
  ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 24px Georgia";
  ctx.fillText(S.settings.lang === "he" ? "גפרורים" : "MATCHES", 0, 42);
  if (!has("matches") && !S.flags.lampLit) {
    ctx.strokeStyle = "#d9c9a8"; ctx.lineWidth = 5; ctx.lineCap = "round";
    [-30, 0, 30].forEach(function (mo) {
      ctx.beginPath(); ctx.moveTo(mo, -62); ctx.lineTo(mo + 8, -104); ctx.stroke();
      ctx.fillStyle = "#e08a2e";
      ctx.beginPath(); ctx.arc(mo + 8, -108, 7, 0, 7); ctx.fill();
    });
  }
  ctx.restore();
}
function sceneEngine(now) {
  trainBase(now, "#0c1a36", "#16294d");
  nightWindow(90, 60, 340, 260, now, "observatory");
  /* gauges */
  wood(480, 80, 360, 220, "#3a2a1c");
  ctx.fillStyle = "#0a1428"; rr(496, 96, 328, 188, 12); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3; rr(496, 96, 328, 188, 12); ctx.stroke();
  [566, 660, 754].forEach(function (gx, i) {
    drawClockFace(gx, 178, 44, i === 1 ? 0 : 11, i === 1 ? 7 : 52, false, now);
  });
  ctx.fillStyle = "#ffd166"; ctx.font = "bold 21px Georgia"; ctx.textAlign = "center";
  ctx.fillText("00:07", 660, 262);
  /* clock mount */
  wood(500, 380, 320, 240, "#4a3421");
  ctx.fillStyle = "#0f2142"; rr(518, 398, 284, 204, 14); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3; rr(518, 398, 284, 204, 14); ctx.stroke();
  if (S.flags.clockPlaced || S.flags.clockSet) {
    drawClockFace(660, 492, 76, S.flags.clockSet ? 0 : 11, S.flags.clockSet ? 7 : 52, false, now);
    ctx.strokeStyle = "#3a6ea8"; ctx.lineWidth = 5; ctx.lineCap = "round";
    var na = S.flags.clockSet ? 7 * Math.PI / 30 : 52 * Math.PI / 30;
    ctx.beginPath(); ctx.moveTo(660, 492);
    ctx.lineTo(660 + Math.sin(na) * 58, 492 - Math.cos(na) * 58); ctx.stroke();
    ctx.fillStyle = "#ffd166"; ctx.font = "bold 24px Georgia"; ctx.textAlign = "center";
    ctx.fillText(S.flags.clockSet ? "00:07 ✓" : "🧭", 660, 592);
  } else {
    ctx.strokeStyle = "rgba(233,196,106,.6)"; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(660, 492, 72, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,233,176,.8)"; ctx.font = "bold 44px Georgia"; ctx.textAlign = "center";
    ctx.fillText("?", 660, 508);
  }
  /* brake lever */
  wood(930, 520, 200, 110, "#3a2a1c");
  var leverA = S.flags.brakeReleased ? 0.62 : -0.5;
  ctx.save(); ctx.translate(1030, 540); ctx.rotate(leverA);
  ctx.strokeStyle = "#c9ccd4"; ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -300); ctx.stroke();
  var hg2 = ctx.createRadialGradient(-10, -322, 4, 0, -312, 40);
  hg2.addColorStop(0, "#e88a8a"); hg2.addColorStop(1, "#7a2e2e");
  ctx.fillStyle = hg2; ctx.beginPath(); ctx.arc(0, -312, 34, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5d2222"; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(1030, 540, 24, 0, 7); ctx.fill();
  ctx.fillStyle = "#0a1428"; ctx.font = "bold 19px Georgia"; ctx.textAlign = "center";
  ctx.fillText(S.flags.brakeReleased ? "✓" : "!", 1030, 547);
  ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 21px Arial";
  ctx.fillText(S.settings.lang === "he" ? "בלם" : "BRAKE", 1030, 668);
  /* coal scuttle + firebox glow */
  var fg = ctx.createRadialGradient(260, 540, 8, 260, 540, 170);
  fg.addColorStop(0, "rgba(255,150,60,.55)"); fg.addColorStop(1, "rgba(255,150,60,0)");
  ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(260, 540, 170, 0, 7); ctx.fill();
  ctx.fillStyle = grad(150, 470, 370, 640, [[0, "#33526e"], [1, "#101c30"]]);
  ctx.beginPath(); ctx.moveTo(160, 486); ctx.lineTo(360, 486);
  ctx.lineTo(332, 636); ctx.lineTo(188, 636); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.fillStyle = "#14121c";
  for (var ci = 0; ci < 12; ci++) {
    ctx.beginPath();
    ctx.arc(196 + (ci * 47) % 140, 478 + (ci * 23) % 26, 17 + (ci % 3) * 5, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255,180,90,.85)";
  for (var ei = 0; ei < 6; ei++) {
    var ey = 470 - ((S.settings.motion ? 30 : (now / 22 + ei * 37) % 110));
    ctx.beginPath(); ctx.arc(216 + ei * 22, ey, 3.2, 0, 7); ctx.fill();
  }
  if (S.secretsFound.indexOf("stampEngine") < 0) drawStamp(392, 470, false);
}

/* ================= episode 3 scenes: deep purple / silver / gold ================= */
var OBS = { deep: "#170d33", mid: "#2b1a4d", panel: "#3a2566", silver: "#c9d4e8",
  gold: "#ffd166", ink: "#fff3d6" };
var OBS_STARS = [];
for (var osi = 0; osi < 150; osi++)
  OBS_STARS.push({ x: (osi * 173) % 1280, y: (osi * 97) % 520,
    r: 0.8 + (osi % 4) * 0.7, ph: osi * 1.37 });
function starField(now, h) {
  OBS_STARS.forEach(function (st, i) {
    if (st.y > (h || 520)) return;
    var tw = S.settings.motion ? 0.75 : 0.45 + 0.55 * Math.abs(Math.sin(now / 700 + st.ph));
    ctx.fillStyle = "rgba(255,243,214," + (0.35 + 0.6 * tw) + ")";
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 7); ctx.fill();
    if (i % 17 === 0) {
      ctx.strokeStyle = "rgba(255,209,102," + (0.5 * tw) + ")"; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(st.x - 9, st.y); ctx.lineTo(st.x + 9, st.y);
      ctx.moveTo(st.x, st.y - 9); ctx.lineTo(st.x, st.y + 9); ctx.stroke();
    }
  });
}
function obsBase(now, skyH) {
  ctx.fillStyle = grad(0, 0, 0, 720, [[0, OBS.deep], [0.55, OBS.mid], [1, "#120a28"]]);
  ctx.fillRect(-300, -300, 1880, 1020);
  starField(now, skyH || 560);
  /* stone floor with gold inlay */
  ctx.fillStyle = grad(0, 540, 0, 760, [[0, "#33204f"], [1, "#170d33"]]);
  ctx.fillRect(-300, 540, 1880, 260);
  ctx.strokeStyle = "rgba(201,212,232,.28)"; ctx.lineWidth = 2;
  for (var fx = -100; fx < 1400; fx += 130) {
    ctx.beginPath(); ctx.moveTo(fx, 540); ctx.lineTo(fx - 70, 760); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,209,102,.4)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 660, 430, 62, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 660, 300, 42, 0, 0, 7); ctx.stroke();
  /* warm lamps against cold moonlight */
  [90, 1190].forEach(function (lx) {
    var flick = S.settings.motion ? 0 : Math.sin(now / 300 + lx) * 3;
    var lg = ctx.createRadialGradient(lx, 430 + flick, 4, lx, 430, 120);
    lg.addColorStop(0, "rgba(255,209,102,.75)"); lg.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, 430, 120, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(lx, 430 + flick, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lx, 443); ctx.lineTo(lx, 545); ctx.stroke();
  });
}
function drawMoon(cx, cy, r, now) {
  var glow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.6);
  glow.addColorStop(0, "rgba(230,238,255,.55)"); glow.addColorStop(1, "rgba(230,238,255,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, r * 2.6, 0, 7); ctx.fill();
  var mg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
  mg.addColorStop(0, "#ffffff"); mg.addColorStop(0.75, "#dfe8fa"); mg.addColorStop(1, "#aebfe0");
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(140,160,200,.45)";
  [[-0.35, -0.1, 0.16], [0.25, 0.3, 0.12], [0.45, -0.35, 0.09], [-0.1, 0.5, 0.08]]
    .forEach(function (c) {
      ctx.beginPath(); ctx.arc(cx + c[0] * r, cy + c[1] * r, c[2] * r, 0, 7); ctx.fill();
    });
}
function drawBeam(x0, y0, x1, y1, now, color) {
  var pulse = S.settings.motion ? 0.75 : 0.55 + 0.35 * Math.sin(now / 420);
  ctx.save();
  ctx.strokeStyle = color || "rgba(230,238,255," + pulse + ")";
  ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255," + (pulse + 0.15) + ")"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.restore();
}
function drawLensShape(cx, cy, r, shape, color) {
  var lg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 4, cx, cy, r);
  lg.addColorStop(0, "rgba(255,255,255,.95)"); lg.addColorStop(0.45, color);
  lg.addColorStop(1, "rgba(23,13,51,.85)");
  ctx.fillStyle = lg; ctx.strokeStyle = OBS.gold; ctx.lineWidth = 5;
  ctx.beginPath();
  if (shape === "square") { rr(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7, 12); }
  else if (shape === "triangle") {
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.95, cy + r * 0.8);
    ctx.lineTo(cx - r * 0.95, cy + r * 0.8); ctx.closePath();
  } else ctx.arc(cx, cy, r, 0, 7);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx - r * 0.32, cy - r * 0.36, r * 0.2, 2.6, 4.4); ctx.stroke();
}
function drawAstronomer(now) {
  var f = S.flags, awake = f.astronomerAwake;
  var breathe = S.settings.motion ? 0 : Math.sin(now / 1000) * 2;
  ctx.save(); ctx.translate(210, 650);
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath(); ctx.ellipse(0, 8, 105, 16, 0, 0, 7); ctx.fill();
  /* dress: deep purple with silver stars */
  var dg = grad(0, -300, 0, 0, [[0, "#5d3a8a"], [1, "#2b1a4d"]]);
  ctx.fillStyle = dg; ctx.beginPath();
  ctx.moveTo(-34, -292 + breathe); ctx.quadraticCurveTo(-95, -120, -88, 0);
  ctx.lineTo(88, 0); ctx.quadraticCurveTo(80, -140, 36, -292 + breathe);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 3; ctx.stroke();
  for (var i = 0; i < 14; i++) {
    ctx.fillStyle = "rgba(255,243,214,.9)";
    ctx.beginPath();
    ctx.arc(-55 + (i * 37) % 110, -250 + (i * 53) % 220, 2.4, 0, 7); ctx.fill();
  }
  /* outstretched arm toward the telescope / key */
  ctx.strokeStyle = "#e8b48c"; ctx.lineWidth = 21; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(28, -268 + breathe);
  ctx.quadraticCurveTo(110, -235, 168, -196 + breathe); ctx.stroke();
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath(); ctx.arc(178, -192 + breathe, 17, 0, 7); ctx.fill();
  if (f.keyGiven && !awake) {
    ctx.fillStyle = OBS.gold; ctx.font = "34px Arial"; ctx.textAlign = "center";
    ctx.fillText("⭐", 178, -212 + breathe);
  }
  /* head, hair bun, laughing face */
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath(); ctx.arc(0, -338 + breathe, 46, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a2410";
  ctx.beginPath(); ctx.arc(0, -366 + breathe, 48, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(38, -392 + breathe, 21, 0, 7); ctx.fill();
  ctx.fillStyle = OBS.gold;
  ctx.beginPath(); ctx.arc(38, -392 + breathe, 7, 0, 7); ctx.fill();
  ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  [-17, 17].forEach(function (ex) {
    ctx.beginPath();
    if (awake) ctx.arc(ex, -340 + breathe, 6, 0, 7);
    else ctx.arc(ex, -336 + breathe, 8, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  });
  ctx.beginPath(); ctx.arc(0, -318 + breathe, awake ? 15 : 12, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.fillStyle = "rgba(232,130,150,.55)";
  [-28, 28].forEach(function (ex) {
    ctx.beginPath(); ctx.ellipse(ex, -322 + breathe, 9, 6, 0, 0, 7); ctx.fill();
  });
  ctx.restore();
}
function sceneTelescope(now) {
  var f = S.flags;
  obsBase(now, 430);
  /* dome with animated slit */
  ctx.fillStyle = grad(0, 0, 0, 330, [[0, "#241245"], [1, "#3a2566"]]);
  ctx.beginPath(); ctx.ellipse(640, 330, 660, 330, 0, Math.PI, 7); ctx.fill();
  ctx.strokeStyle = "rgba(201,212,232,.5)"; ctx.lineWidth = 3;
  for (var i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.ellipse(640, 330, 660, 330, 0, Math.PI + i * 0.42, Math.PI + i * 0.42 + 0.02);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(640, 330);
    ctx.lineTo(640 + Math.cos(Math.PI + i * 0.42) * 660, 330 + Math.sin(Math.PI + i * 0.42) * 330);
    ctx.stroke();
  }
  /* slit: bright sky wedge + the new star */
  var slitGlow = S.settings.motion ? 0.5 : 0.4 + 0.2 * Math.sin(now / 900);
  ctx.fillStyle = "rgba(120,90,200," + slitGlow + ")";
  ctx.beginPath(); ctx.moveTo(560, 330); ctx.lineTo(600, 8); ctx.lineTo(690, 8);
  ctx.lineTo(730, 330); ctx.closePath(); ctx.fill();
  starField(now, 320);
  var ns = S.settings.motion ? 1 : 1 + 0.18 * Math.sin(now / 500);
  ctx.save(); ctx.translate(645, 105); ctx.scale(ns, ns);
  ctx.fillStyle = "#fff3d6";
  ctx.beginPath();
  for (var sp = 0; sp < 8; sp++) {
    var sr = sp % 2 ? 11 : 30, sa = sp * Math.PI / 4;
    ctx.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
  /* aim areas: three framed sky windows with star colour/shape */
  [[220, "West", "#e88bb0", "▲"], [640, "North", "#ffd166", "★"],
   [1060, "East", "#7fb2ff", "●"]].forEach(function (a) {
    var found = f["star" + a[1]];
    ctx.fillStyle = "rgba(23,13,51,.72)"; rr(a[0] - 105, 62, 210, 190, 18); ctx.fill();
    ctx.strokeStyle = found ? a[2] : "rgba(201,212,232,.65)"; ctx.lineWidth = found ? 5 : 3;
    rr(a[0] - 105, 62, 210, 190, 18); ctx.stroke();
    ctx.fillStyle = a[2]; ctx.font = "bold 54px Arial"; ctx.textAlign = "center";
    ctx.globalAlpha = found ? 1 : 0.35;
    ctx.fillText(a[3], a[0], 150);
    ctx.globalAlpha = 1;
    ctx.fillStyle = OBS.ink; ctx.font = "bold 21px Arial";
    ctx.fillText(t().hs["aim" + a[1]], a[0], 222);
    if (found) {
      ctx.fillStyle = OBS.gold; ctx.font = "bold 30px Georgia";
      ctx.fillText(String(STAR_AREAS.filter(function (x) { return x.id === a[1]; })[0].num), a[0], 108);
    }
  });
  /* great telescope, angled to the slit */
  ctx.save(); ctx.translate(640, 500); ctx.rotate(-0.62);
  var tg = grad(0, -58, 0, 58, [[0, "#e8eefc"], [0.45, "#8fa3c8"], [1, "#3a4a6e"]]);
  ctx.fillStyle = tg; rr(-330, -56, 660, 112, 46); ctx.fill();
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 5; rr(-330, -56, 660, 112, 46); ctx.stroke();
  [-210, -40, 150, 300].forEach(function (bx) {
    ctx.fillStyle = "#c9962e"; ctx.fillRect(bx, -60, 26, 120);
  });
  ctx.fillStyle = "#241245"; ctx.beginPath(); ctx.ellipse(332, 0, 26, 56, 0, 0, 7); ctx.fill();
  if (f.lensInstalled) drawLensShape(332, 0, 44, "round", "rgba(127,178,255,.85)");
  ctx.restore();
  /* mount + eyepiece */
  ctx.fillStyle = "#2b1a4d"; rr(585, 500, 110, 150, 14); ctx.fill();
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 4; rr(585, 500, 110, 150, 14); ctx.stroke();
  ctx.strokeStyle = "#8fa3c8"; ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(610, 640); ctx.lineTo(520, 700); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(670, 640); ctx.lineTo(770, 700); ctx.stroke();
  ctx.save(); ctx.translate(505, 575); ctx.rotate(-0.62);
  ctx.fillStyle = "#c9962e"; rr(-95, -24, 120, 48, 18); ctx.fill();
  ctx.fillStyle = f.lensInstalled ? "#bfe3ff" : "#5a4a7a";
  ctx.beginPath(); ctx.arc(-98, 0, 21, 0, 7); ctx.fill();
  ctx.restore();
  if (!f.lensInstalled) {
    ctx.strokeStyle = "rgba(255,209,102,.85)"; ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.arc(760, 560, 52, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = OBS.ink; ctx.font = "bold 20px Arial"; ctx.textAlign = "center";
    ctx.fillText("● ?", 760, 568);
  }
  drawAstronomer(now);
  /* Shaonit asleep on the tube (secret) */
  drawCat(870, 300, now, true);
}
function sceneMaps(now) {
  var f = S.flags;
  obsBase(now, 240);
  /* constellation chart (left) */
  wood(66, 96, 208, 292, "#3a2566");
  ctx.fillStyle = "#1d1138"; ctx.fillRect(82, 112, 176, 260);
  starField(now, 360);
  ctx.strokeStyle = "rgba(255,209,102,.8)"; ctx.lineWidth = 2.4;
  ctx.beginPath();
  [[110, 170], [150, 140], [195, 175], [230, 150], [215, 225], [160, 245], [120, 220]]
    .forEach(function (pt, i) { i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]); });
  ctx.stroke();
  ctx.fillStyle = OBS.ink; ctx.font = "26px Arial"; ctx.textAlign = "center";
  ctx.fillText("🐘", 172, 330);
  /* great star map */
  wood(306, 66, 668, 348, "#3a2566");
  ctx.fillStyle = grad(322, 82, 322, 398, [[0, "#1d2a5e"], [1, "#120a33"]]);
  ctx.fillRect(322, 82, 636, 316);
  starField(now, 400);
  /* constellation lines; three missing-star holes */
  ctx.strokeStyle = "rgba(201,212,232,.75)"; ctx.lineWidth = 2.2;
  [[[380, 150], [470, 120], [560, 170], [650, 130]],
   [[700, 300], [790, 250], [880, 300], [920, 220]],
   [[420, 320], [520, 280], [610, 330]]].forEach(function (line) {
    ctx.beginPath();
    line.forEach(function (pt, i) { i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]); });
    ctx.stroke();
  });
  [[560, 170, "#ffd166", "★", "North"], [880, 300, "#7fb2ff", "●", "East"],
   [520, 280, "#e88bb0", "▲", "West"]].forEach(function (m) {
    ctx.strokeStyle = f.mapMarks ? m[2] : "rgba(255,243,214,.55)";
    ctx.lineWidth = 3; ctx.setLineDash(f["star" + m[4]] ? [] : [6, 5]);
    ctx.beginPath(); ctx.arc(m[0], m[1], 27, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = m[2]; ctx.font = "bold 30px Arial"; ctx.textAlign = "center";
    ctx.globalAlpha = f["star" + m[4]] ? 1 : 0.4;
    ctx.fillText(m[3], m[0], m[1] + 11); ctx.globalAlpha = 1;
    if (f.mapMarks) {
      ctx.fillStyle = OBS.gold; ctx.font = "bold 19px Arial";
      ctx.fillText(t().hs["aim" + m[4]], m[0], m[1] - 40);
    }
  });
  /* gold constellations with initials */
  [["1 Lyra", 400, 372], ["2 Aquila", 640, 372], ["3 Cygnus", 880, 372]]
    .forEach(function (g) {
      ctx.fillStyle = "rgba(255,209,102,.16)"; rr(g[1] - 92, g[2] - 24, 184, 36, 10); ctx.fill();
      ctx.fillStyle = OBS.gold; ctx.font = "bold 21px Georgia"; ctx.textAlign = "center";
      ctx.fillText("✦ " + g[0], g[1], g[2] + 2);
    });
  if (f.mapMarks) {
    var lg = ctx.createRadialGradient(640, 240, 30, 640, 240, 420);
    lg.addColorStop(0, "rgba(255,209,102,.30)"); lg.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = lg; ctx.fillRect(306, 60, 668, 360);
  }
  /* map cabinet + stamp */
  wood(1016, 116, 198, 288, "#33204f");
  for (var r = 0; r < 4; r++) {
    ctx.fillStyle = ["#7a5aa8", "#4a6ea8", "#a85a7a", "#c9962e"][r];
    rr(1036, 140 + r * 64, 158, 40, 18); ctx.fill();
    ctx.fillStyle = OBS.ink; ctx.font = "bold 17px Georgia"; ctx.textAlign = "center";
    ctx.fillText(String(2019 + r), 1115, 166 + r * 64);
  }
  if (S.secretsFound.indexOf("stampMaps") < 0) drawStamp(1115, 150, false);
  /* table + letter drawer + journal */
  wood(300, 452, 680, 62, "#4a2c14");
  wood(330, 514, 54, 150, "#33204f"); wood(896, 514, 54, 150, "#33204f");
  ctx.fillStyle = "#f0dcb2"; rr(360, 462, 300, 42, 6); ctx.fill();
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 2;
  for (var li = 0; li < 3; li++) {
    ctx.beginPath(); ctx.moveTo(378, 474 + li * 12); ctx.lineTo(640, 474 + li * 12); ctx.stroke();
  }
  if (f.letterDrawerOpen) {
    ctx.fillStyle = "#5d3a8a"; rr(830, 448, 130, 58, 8); ctx.fill();
    ctx.strokeStyle = OBS.gold; ctx.lineWidth = 3; rr(830, 448, 130, 58, 8); ctx.stroke();
    ctx.fillStyle = OBS.ink; ctx.font = "30px Arial"; ctx.textAlign = "center";
    ctx.fillText("📓", 895, 490);
  }
  wood(386, 592, 508, 92, "#33204f");
  ctx.fillStyle = "#170d33"; rr(566, 612, 148, 52, 10); ctx.fill();
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 3; rr(566, 612, 148, 52, 10); ctx.stroke();
  ctx.fillStyle = OBS.gold; ctx.font = "bold 30px Georgia"; ctx.textAlign = "center";
  ctx.fillText(f.letterDrawerOpen ? "L A C ✓" : "L · A · C ?", 640, 649);
  /* lantern hook with warm glow (carry lantern lives in the bag) */
  drawLantern(180, 520, now, true);
}
function sceneLenses(now) {
  var f = S.flags;
  obsBase(now, 200);
  [["lensRound", 260, "round", "rgba(127,178,255,.9)", "●"],
   ["lensSquare", 640, "square", "rgba(140,220,200,.9)", "■"],
   ["lensTriangle", 1020, "triangle", "rgba(232,139,176,.9)", "▲"]]
   .forEach(function (L) {
    wood(L[1] - 150, 108, 300, 306, "#33204f");
    ctx.fillStyle = "#1d1138"; ctx.fillRect(L[1] - 132, 126, 264, 240);
    starField(now, 360);
    var gone = has(L[0]) || (L[0] === "lensRound" && f.lensInstalled);
    if (!gone) {
      var bob = S.settings.motion ? 0 : Math.sin(now / 800 + L[1]) * 5;
      drawLensShape(L[1], 245 + bob, 82, L[2], L[3]);
    } else {
      ctx.strokeStyle = "rgba(201,212,232,.4)"; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.arc(L[1], 245, 70, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    wood(L[1] - 132, 356, 264, 20, "#4a2c14");
    ctx.fillStyle = OBS.ink; ctx.font = "bold 23px Arial"; ctx.textAlign = "center";
    ctx.fillText(t().items[L[0]] + " " + L[4], L[1], 402);
  });
  /* notes / polishing bench / small cabinet */
  wood(116, 462, 308, 188, "#33204f");
  ctx.fillStyle = "#f0dcb2"; rr(146, 486, 248, 130, 8); ctx.fill();
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 2.4;
  for (var i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(168, 514 + i * 22);
    ctx.lineTo(168 + 150 + (i % 3) * 28, 514 + i * 22); ctx.stroke();
  }
  ctx.fillStyle = "#5d3a8a"; ctx.font = "bold 30px Arial"; ctx.textAlign = "center";
  ctx.fillText("● ■ ▲", 270, 508);
  wood(496, 462, 308, 188, "#4a2c14");
  ctx.fillStyle = "#c9d4e8"; ctx.beginPath(); ctx.ellipse(650, 545, 105, 42, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.beginPath(); ctx.ellipse(615, 530, 42, 14, -0.4, 0, 7); ctx.fill();
  drawLensShape(760, 610, 34, "round", "rgba(255,209,102,.9)");
  wood(876, 462, 288, 188, "#33204f");
  for (var r = 0; r < 2; r++) for (var c = 0; c < 4; c++)
    drawLensShape(930 + c * 62, 512 + r * 78, 24, "round",
      ["rgba(127,178,255,.85)", "rgba(255,209,102,.85)",
       "rgba(232,139,176,.85)", "rgba(140,220,200,.85)"][(r * 4 + c) % 4]);
  if (S.settings.difficulty === "challenge" &&
      S.secretsFound.indexOf("silverComet") < 0) {
    ctx.fillStyle = "#e8eefc"; ctx.font = "34px Arial"; ctx.textAlign = "center";
    ctx.fillText("☄️", 1120, 492);
  }
}
function sceneGlobe(now) {
  var f = S.flags;
  obsBase(now, 300);
  /* sky globe sphere */
  var spin = S.settings.motion ? 0 : Math.sin(now / 2600) * 14;
  var gg = ctx.createRadialGradient(560, 180, 40, 640, 260, 215);
  gg.addColorStop(0, "#4a6ec8"); gg.addColorStop(0.6, "#24356e"); gg.addColorStop(1, "#120a33");
  ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(640, 260, 205, 0, 7); ctx.fill();
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(640, 260, 205, 0, 7); ctx.stroke();
  ctx.strokeStyle = "rgba(201,212,232,.55)"; ctx.lineWidth = 2.2;
  for (var i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(640 + spin, 260, Math.max(24, 205 - Math.abs(i) * 62), 205, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(640, 260 + i * 62, 205, Math.max(18, 74 - Math.abs(i) * 18), 0, 0, 7); ctx.stroke();
  }
  starField(now, 460);
  [[560, 170, "#ffd166", "★"], [760, 300, "#7fb2ff", "●"], [540, 350, "#e88bb0", "▲"]]
    .forEach(function (m) {
      ctx.fillStyle = m[2]; ctx.font = "bold 36px Arial"; ctx.textAlign = "center";
      ctx.fillText(m[3], m[0] + spin * 0.4, m[1]);
    });
  /* rings with live numbers */
  [["North", 240, 225, "#ffd166", "★"], ["East", 240, 425, "#7fb2ff", "●"],
   ["West", 1040, 225, "#e88bb0", "▲"]].forEach(function (r) {
    wood(r[1] - 112, r[2] - 78, 224, 156, "#33204f");
    ctx.strokeStyle = r[3]; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(r[1], r[2] - 8, 52, 0, 7); ctx.stroke();
    ctx.fillStyle = OBS.ink; ctx.font = "bold 52px Georgia"; ctx.textAlign = "center";
    ctx.fillText(String(f["ring" + r[0]] || 0), r[1], r[2] + 10);
    ctx.fillStyle = r[3]; ctx.font = "bold 22px Arial";
    ctx.fillText(r[4] + " " + t().hs["ring" + r[0]], r[1], r[2] + 66);
  });
  /* core compartment */
  wood(928, 347, 224, 156, "#33204f");
  ctx.fillStyle = f.starKeyTaken ? "#241245" : "#5d3a8a";
  rr(958, 372, 164, 106, 14); ctx.fill();
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 4; rr(958, 372, 164, 106, 14); ctx.stroke();
  ctx.font = "52px Arial"; ctx.textAlign = "center";
  ctx.fillText(f.starKeyTaken ? "✦" : "⭐", 1040, 442);
  /* base + atlas + stamp */
  wood(446, 486, 388, 170, "#4a2c14");
  ctx.fillStyle = OBS.gold; ctx.font = "bold 26px Georgia"; ctx.textAlign = "center";
  ctx.fillText("3 · 7 · 5 ?", 640, 545);
  ctx.strokeStyle = "rgba(255,209,102,.6)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(640, 600, 150, 34, 0, 0, 7); ctx.stroke();
  if (S.secretsFound.indexOf("stampGlobe") < 0) drawStamp(500, 610, false);
  wood(96, 546, 268, 128, "#33204f");
  ctx.fillStyle = "#7a2e5e"; rr(126, 566, 208, 88, 8); ctx.fill();
  ctx.fillStyle = OBS.ink; ctx.font = "bold 24px Arial"; ctx.textAlign = "center";
  ctx.fillText("✦ ✦ ✦", 230, 620);
}
function sceneBalcony(now) {
  var f = S.flags;
  obsBase(now, 520);
  drawMoon(1000, 165, 82, now);
  /* elephant constellation (secret, glows after the three stars) */
  var elephant = [[150, 150], [230, 120], [320, 135], [390, 180], [360, 250],
    [270, 265], [190, 240], [150, 150]];
  ctx.strokeStyle = f.starsDone ? "rgba(255,209,102,.9)" : "rgba(201,212,232,.35)";
  ctx.lineWidth = 3; ctx.beginPath();
  elephant.forEach(function (pt, i) { i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1]); });
  ctx.stroke();
  elephant.forEach(function (pt) {
    ctx.fillStyle = "#fff3d6"; ctx.beginPath(); ctx.arc(pt[0], pt[1], 5, 0, 7); ctx.fill();
  });
  if (f.starsDone) {
    ctx.font = "44px Arial"; ctx.textAlign = "center";
    ctx.fillText("🐘", 272, 215);
    ctx.fillStyle = "#170d33"; rr(232, 168, 80, 20, 9); ctx.fill();
    ctx.strokeStyle = OBS.gold; ctx.lineWidth = 2.4; rr(232, 168, 80, 20, 9); ctx.stroke();
  }
  /* city below */
  for (var b = 0; b < 9; b++) {
    var bx = 1030 + (b % 3) * 68, by = 470 + Math.floor(b / 3) * 62;
    ctx.fillStyle = "#241245"; ctx.fillRect(bx, by, 56, 92);
    ctx.fillStyle = "rgba(255,209,102,.9)";
    for (var wy = 0; wy < 3; wy++) for (var wx = 0; wx < 2; wx++)
      if ((b + wy + wx) % 2) ctx.fillRect(bx + 9 + wx * 24, by + 12 + wy * 24, 12, 14);
  }
  /* great mirror on a stand; angle + beam state drawn live */
  var angle = f.beamOn ? 2 : (f.mirrorAngle || 0);
  ctx.strokeStyle = "#8fa3c8"; ctx.lineWidth = 16; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(640, 590); ctx.lineTo(555, 700); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 590); ctx.lineTo(725, 700); ctx.stroke();
  ctx.save(); ctx.translate(640, 450); ctx.rotate([-0.34, 0.3, -0.12][angle]);
  var mg2 = ctx.createRadialGradient(-50, -70, 10, 0, 0, 190);
  if (f.mirrorClean) {
    mg2.addColorStop(0, "#ffffff"); mg2.addColorStop(0.55, "#b9cbe8"); mg2.addColorStop(1, "#5a6ea8");
  } else {
    mg2.addColorStop(0, "#8a7a68"); mg2.addColorStop(1, "#4a4038");
  }
  ctx.fillStyle = mg2; ctx.beginPath(); ctx.ellipse(0, 0, 128, 168, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.ellipse(0, 0, 128, 168, 0, 0, 7); ctx.stroke();
  if (f.mirrorClean) {
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-70, 90); ctx.lineTo(30, -110); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-28, 105); ctx.lineTo(66, -72); ctx.stroke();
  } else {
    ctx.fillStyle = "rgba(90,74,56,.75)";
    for (var d = 0; d < 16; d++) {
      ctx.beginPath();
      ctx.arc(-90 + (d * 47) % 180, -130 + (d * 61) % 260, 13 + (d % 4) * 5, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
  if (f.mirrorClean) {
    drawBeam(965, 200, 680, 400, now);
    if (f.beamOn) drawBeam(600, 480, 120, 640, now);
    else if (angle === 1) drawBeam(700, 500, 1120, 620, now, "rgba(230,238,255,.45)");
    else drawBeam(620, 380, 330, 90, now, "rgba(230,238,255,.45)");
  }
  /* rail + stamp + wind chimes */
  ctx.strokeStyle = "#c9d4e8"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(50, 520); ctx.lineTo(430, 520); ctx.stroke();
  ctx.lineWidth = 5;
  for (var p = 0; p < 7; p++) {
    ctx.beginPath(); ctx.moveTo(75 + p * 56, 520); ctx.lineTo(75 + p * 56, 655); ctx.stroke();
  }
  if (S.secretsFound.indexOf("stampBalcony") < 0) drawStamp(240, 575, false);
  var sway = S.settings.motion ? 0 : Math.sin(now / 650) * 7;
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(860, 350); ctx.lineTo(1020, 350); ctx.stroke();
  for (var ch = 0; ch < 5; ch++) {
    var cx2 = 882 + ch * 30 + sway * (ch % 2 ? 1 : -0.6);
    ctx.beginPath(); ctx.moveTo(882 + ch * 30, 350); ctx.lineTo(cx2, 420 + ch * 9); ctx.stroke();
    ctx.fillStyle = "#c9d4e8"; rr(cx2 - 7, 420 + ch * 9, 14, 62, 6); ctx.fill();
  }
}
function sceneLensDoor(now) {
  var f = S.flags;
  obsBase(now, 260);
  /* inscription */
  wood(346, 56, 588, 118, "#33204f");
  ctx.fillStyle = OBS.gold; ctx.font = "bold 34px Georgia"; ctx.textAlign = "center";
  ctx.fillText("★ ● ▲", 640, 112);
  ctx.fillStyle = OBS.ink; ctx.font = "bold 21px Arial";
  ctx.fillText(t().hs.doorInscription, 640, 150);
  /* prism + incoming beam */
  ctx.save(); ctx.translate(200, 330);
  var pg = ctx.createLinearGradient(-70, -90, 70, 90);
  pg.addColorStop(0, "rgba(255,255,255,.95)"); pg.addColorStop(0.5, "rgba(160,190,255,.75)");
  pg.addColorStop(1, "rgba(232,139,176,.75)");
  ctx.fillStyle = pg; ctx.strokeStyle = OBS.gold; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -105); ctx.lineTo(82, 82); ctx.lineTo(-82, 82);
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  wood(140, 430, 120, 190, "#33204f");
  if (f.beamOn) {
    drawBeam(60, 120, 185, 300, now);
    drawBeam(255, 330, 420, 330, now, "rgba(255,209,102,.8)");
    drawBeam(255, 355, 615, 355, now, "rgba(127,178,255,.8)");
    drawBeam(255, 380, 810, 380, now, "rgba(232,139,176,.8)");
  }
  /* three door lenses, live colour/shape */
  var slotCols = { gold: "rgba(255,209,102,.92)", blue: "rgba(127,178,255,.92)",
                   rose: "rgba(232,139,176,.92)" };
  var slotShapes = { gold: "★", blue: "●", rose: "▲" };
  [445, 640, 835].forEach(function (cx, i) {
    var col = LENS_SLOT_COLORS[f["slot" + (i + 1)] || 0];
    wood(cx - 82, 216, 164, 228, "#33204f");
    drawLensShape(cx, 318, 66, "round", slotCols[col]);
    ctx.fillStyle = "#170d33"; ctx.font = "bold 44px Arial"; ctx.textAlign = "center";
    ctx.fillText(slotShapes[col], cx, 334);
    ctx.fillStyle = OBS.ink; ctx.font = "bold 20px Arial";
    ctx.fillText(t().hs["lensSlot" + (i + 1)], cx, 428);
  });
  /* mechanism door */
  wood(476, 476, 328, 196, f.lensDoorOpen ? "#5d3a8a" : "#33204f");
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 5; rr(476, 476, 328, 196, 14); ctx.stroke();
  ctx.fillStyle = OBS.gold; ctx.font = "64px Arial"; ctx.textAlign = "center";
  ctx.fillText(f.lensDoorOpen ? "✦" : "🔒", 640, 590);
  ctx.fillStyle = OBS.ink; ctx.font = "bold 22px Arial";
  ctx.fillText(t().hs.lensDoorMain, 640, 645);
  if (f.lensDoorOpen) {
    var og = ctx.createRadialGradient(640, 570, 10, 640, 570, 240);
    og.addColorStop(0, "rgba(255,209,102,.5)"); og.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(640, 570, 240, 0, 7); ctx.fill();
  }
  /* archive door with three sockets */
  wood(976, 136, 238, 514, "#241245");
  ctx.strokeStyle = OBS.gold; ctx.lineWidth = 5; rr(976, 136, 238, 514, 18); ctx.stroke();
  ctx.fillStyle = OBS.gold; ctx.font = "bold 40px Georgia"; ctx.textAlign = "center";
  ctx.fillText("VII", 1095, 205);
  [0, 1, 2].forEach(function (i) {
    var cy = 300 + i * 130, filled = i < 2 || S.completed;
    ctx.strokeStyle = OBS.gold; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(1095, cy, 44, 0, 7); ctx.stroke();
    ctx.fillStyle = filled ? OBS.gold : "rgba(23,13,51,.9)";
    ctx.beginPath(); ctx.arc(1095, cy, 38, 0, 7); ctx.fill();
    ctx.fillStyle = filled ? "#241245" : OBS.gold;
    ctx.font = "bold 38px Arial"; ctx.fillText("✦", 1095, cy + 14);
  });
}


/* ---- episode 4 scenes: warm pastel / gold children's room ---- */
var CHILD = { wallTop: "#7a5570", wallBot: "#4a3350", floor: "#3a2438",
  gold: "#ffd166", ink: "#fff3d6", rose: "#f2a7bb", blue: "#9fc7e8",
  green: "#a8d8a8", cream: "#fdf0d5" };
function childBase(now) {
  ctx.fillStyle = grad(0, 0, 0, 720, [[0, CHILD.wallTop], [0.55, CHILD.wallBot], [1, "#2b1a30"]]);
  ctx.fillRect(-300, -300, 1880, 1020);
  /* wallpaper stars + moons, twinkling gently */
  for (var i = 0; i < 46; i++) {
    var sx = (i * 173) % 1280, sy = 36 + (i * 97) % 430;
    var tw = S.settings.motion ? 0.6 : 0.4 + 0.5 * Math.abs(Math.sin(now / 800 + i));
    ctx.fillStyle = "rgba(255,233,176," + (0.25 + 0.5 * tw) + ")";
    ctx.font = (13 + (i % 3) * 5) + "px Arial"; ctx.textAlign = "center";
    ctx.fillText(i % 5 === 0 ? "☾" : "★", sx, sy);
  }
  wood(-60, 500, 1400, 26, "#6b4a3a");
  ctx.fillStyle = grad(0, 526, 0, 760, [[0, "#54384a"], [1, "#2b1a30"]]);
  ctx.fillRect(-300, 526, 1880, 260);
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2;
  for (var fx = -100; fx < 1400; fx += 118) {
    ctx.beginPath(); ctx.moveTo(fx, 526); ctx.lineTo(fx - 60, 760); ctx.stroke();
  }
  /* night-light glow, warmer after the moment of truth */
  var glow = ctx.createRadialGradient(1140, 420, 10, 1140, 420, 340);
  glow.addColorStop(0, "rgba(255,209,102," + (0.32 + warm() * 0.3) + ")");
  glow.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = glow; ctx.fillRect(760, 60, 560, 660);
}
function drawTeddy(cx, cy, s, now) {
  var breathe = S.settings.motion ? 0 : Math.sin(now / 1100) * 2;
  ctx.save(); ctx.translate(cx, cy + breathe); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.3)";
  ctx.beginPath(); ctx.ellipse(0, 62, 58, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#a9744f";
  [-34, 34].forEach(function (ex) {
    ctx.beginPath(); ctx.arc(ex, -52, 19, 0, 7); ctx.fill();
    ctx.fillStyle = "#e8c39a"; ctx.beginPath(); ctx.arc(ex, -52, 10, 0, 7); ctx.fill();
    ctx.fillStyle = "#a9744f";
  });
  var bg = ctx.createRadialGradient(-12, -16, 8, 0, 8, 72);
  bg.addColorStop(0, "#c98f5f"); bg.addColorStop(1, "#8a5a36");
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 14, 46, 52, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8c39a"; ctx.beginPath(); ctx.ellipse(0, 22, 29, 36, 0, 0, 7); ctx.fill();
  /* pocket on the belly (the wooden key lived here) */
  ctx.fillStyle = "#7a4a2e"; rr(-19, 12, 38, 34, 7); ctx.fill();
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 2.4; rr(-19, 12, 38, 34, 7); ctx.stroke();
  ctx.fillStyle = CHILD.gold; ctx.font = "bold 17px Arial"; ctx.textAlign = "center";
  ctx.fillText("★", 0, 36);
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, -38, 36, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8c39a"; ctx.beginPath(); ctx.ellipse(0, -26, 19, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#33200e";
  [-14, 14].forEach(function (ex) { ctx.beginPath(); ctx.arc(ex, -44, 4.4, 0, 7); ctx.fill(); });
  ctx.beginPath(); ctx.ellipse(0, -31, 6, 4.4, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5a3d16"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, -24, 9, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.strokeStyle = "#a9744f"; ctx.lineWidth = 19;
  ctx.beginPath(); ctx.moveTo(-40, -2); ctx.quadraticCurveTo(-66, 16, -58, 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, -2); ctx.quadraticCurveTo(66, 16, 58, 40); ctx.stroke();
  ctx.fillStyle = "#a9744f";
  [-32, 32].forEach(function (lx) {
    ctx.beginPath(); ctx.ellipse(lx, 60, 21, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#e8c39a"; ctx.beginPath(); ctx.ellipse(lx, 58, 11, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#a9744f";
  });
  ctx.restore();
}
function drawSleepingChild(now) {
  var f = S.flags;
  var breathe = S.settings.motion ? 0 : Math.sin(now / 1500) * 3;
  /* bed frame + headboard with moon */
  wood(96, 300, 600, 330, "#7a4a5e");
  ctx.fillStyle = "#5d3a6e"; rr(116, 320, 560, 170, 16); ctx.fill();
  ctx.fillStyle = CHILD.gold; ctx.font = "44px Arial"; ctx.textAlign = "center";
  ctx.fillText("☾", 190, 386); ctx.font = "26px Arial";
  ctx.fillText("★", 262, 362); ctx.fillText("★", 600, 372);
  /* mattress + star blanket */
  ctx.fillStyle = CHILD.cream; rr(116, 470, 560, 66, 14); ctx.fill();
  var bl = grad(116, 500, 116, 640, [[0, "#7fb2d8"], [1, "#4a6ea8"]]);
  ctx.fillStyle = bl; rr(116, 498 + breathe * 0.4, 560, 128, 18); ctx.fill();
  ctx.fillStyle = "rgba(255,243,214,.95)"; ctx.font = "24px Arial";
  for (var i = 0; i < 9; i++)
    ctx.fillText("★", 170 + i * 58, 548 + (i % 3) * 30 + breathe * 0.4);
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 4; rr(116, 498, 560, 128, 18); ctx.stroke();
  /* pillow + child head, smiling in sleep */
  ctx.fillStyle = "#fff8e6"; rr(150, 412, 230, 84, 30); ctx.fill();
  ctx.strokeStyle = "#e8c39a"; ctx.lineWidth = 3; rr(150, 412, 230, 84, 30); ctx.stroke();
  ctx.save(); ctx.translate(300, 448 + breathe * 0.5);
  ctx.fillStyle = "#f2c79b"; ctx.beginPath(); ctx.arc(0, 0, 47, 0, 7); ctx.fill();
  ctx.fillStyle = "#4a2c14";
  ctx.beginPath(); ctx.arc(-4, -22, 47, Math.PI * 0.92, Math.PI * 2.02); ctx.fill();
  ctx.beginPath(); ctx.arc(34, -40, 17, 0, 7); ctx.fill();
  ctx.strokeStyle = "#33200e"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  [-18, 16].forEach(function (ex) {
    ctx.beginPath(); ctx.arc(ex, 2, 8, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  });
  ctx.beginPath();
  ctx.arc(0, 16, f.childSmiles ? 17 : 12, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = "rgba(242,140,160,.6)";
  [-30, 30].forEach(function (ex) {
    ctx.beginPath(); ctx.ellipse(ex, 16, 10, 6.5, 0, 0, 7); ctx.fill();
  });
  ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 25px Georgia"; ctx.textAlign = "center";
  var zbob = S.settings.motion ? 0 : Math.sin(now / 700) * 5;
  ctx.fillText("z", 76, -52 + zbob);
  ctx.font = "bold 18px Georgia"; ctx.fillText("z", 98, -76 + zbob);
  ctx.restore();
  if (f.clockPlaced) drawMemoryClock(640, 452, 0.82, now, true);
}
function drawMemoryClock(cx, cy, s, now, ticking) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.3)";
  ctx.beginPath(); ctx.ellipse(0, 66, 54, 10, 0, 0, 7); ctx.fill();
  /* house-shaped wooden toy clock */
  ctx.fillStyle = "#8a5a36"; rr(-52, -34, 104, 98, 10); ctx.fill();
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3.4; rr(-52, -34, 104, 98, 10); ctx.stroke();
  ctx.fillStyle = "#a83a3a";
  ctx.beginPath(); ctx.moveTo(-64, -32); ctx.lineTo(0, -88); ctx.lineTo(64, -32);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7a2e2e"; ctx.lineWidth = 3; ctx.stroke();
  drawClockFace(0, 8, 40, 7, ticking && !S.settings.motion ? 7 + (now / 1000) % 1 : 7,
    false, now, false);
  /* winding key on the side, turning while wound */
  var rot = ticking && !S.settings.motion ? now / 900 : 0.5;
  ctx.save(); ctx.translate(66, 14); ctx.rotate(rot);
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(8, 0); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(20, -13, 10, 14, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(20, 13, 10, 14, 0, 0, 7); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = CHILD.gold; ctx.font = "bold 20px Arial"; ctx.textAlign = "center";
  ctx.fillText("★", 0, -52);
  ctx.restore();
}
function drawMusicBox(cx, cy, s, now, open) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.32)";
  ctx.beginPath(); ctx.ellipse(0, 64, 96, 13, 0, 0, 7); ctx.fill();
  var bg = grad(-92, -30, 92, 62, [[0, "#a85a7a"], [0.55, "#7a3a5e"], [1, "#4a2438"]]);
  ctx.fillStyle = bg; rr(-92, -26, 184, 88, 14); ctx.fill();
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 4; rr(-92, -26, 184, 88, 14); ctx.stroke();
  /* lid, open with a tiny dancer + stars */
  ctx.save(); ctx.translate(-92, -26); ctx.rotate(open ? -0.5 : -0.08);
  ctx.fillStyle = "#c97a9a"; rr(0, -34, 184, 36, 12); ctx.fill();
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3.4; rr(0, -34, 184, 36, 12); ctx.stroke();
  ctx.fillStyle = CHILD.ink; ctx.font = "bold 21px Arial"; ctx.textAlign = "center";
  ctx.fillText("★ ● ▲ ■", 92, -10);
  ctx.restore();
  if (open) {
    var spin = S.settings.motion ? 0 : Math.sin(now / 600) * 0.24;
    ctx.save(); ctx.translate(0, -30); ctx.rotate(spin);
    ctx.fillStyle = "#f2a7bb";
    ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(-30, 0); ctx.lineTo(30, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f2c79b"; ctx.beginPath(); ctx.arc(0, -76, 15, 0, 7); ctx.fill();
    ctx.fillStyle = "#4a2c14"; ctx.beginPath(); ctx.arc(0, -86, 15, Math.PI, 7); ctx.fill();
    ctx.restore();
    /* floating notes in melody colours */
    MELODY_COLOURS.forEach(function (c, i) {
      var bob = S.settings.motion ? 0 : Math.sin(now / 520 + i * 1.6) * 9;
      ctx.fillStyle = ["#ffd166", "#7fb2ff", "#e88bb0", "#8fd88f"][i];
      ctx.font = "bold 30px Arial"; ctx.textAlign = "center";
      ctx.fillText("♪", -78 + i * 52, -104 + bob - (i % 2) * 22);
    });
  }
  /* cylinder window + crank */
  ctx.fillStyle = "#2b1a30"; rr(-58, 6, 116, 38, 10); ctx.fill();
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3; rr(-58, 6, 116, 38, 10); ctx.stroke();
  if (S.flags.melodyHeard) drawGear(0, 25, 17, S.settings.motion ? 0.4 : now / 700, "#e0aa3e");
  else {
    ctx.strokeStyle = "rgba(255,209,102,.7)"; ctx.setLineDash([6, 5]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 25, 16, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}
function drawAnimalToy(kind, cx, cy, s, now, placed) {
  var bob = S.settings.motion ? 0 : Math.sin(now / 750 + cx) * 3;
  ctx.save(); ctx.translate(cx, cy + bob); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.3)";
  ctx.beginPath(); ctx.ellipse(0, 52, 48, 9, 0, 0, 7); ctx.fill();
  if (placed) {
    ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 50, 56, 13, 0, 0, 7); ctx.stroke();
  }
  if (kind === "animalElephant") {
    ctx.fillStyle = "#9aa7c8";
    ctx.beginPath(); ctx.ellipse(0, 6, 52, 40, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-46, -22, 29, 0, 7); ctx.fill();
    ctx.fillStyle = "#7a87ad"; ctx.beginPath(); ctx.ellipse(-30, -24, 17, 24, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = "#9aa7c8"; ctx.lineWidth = 15; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-68, -12);
    ctx.quadraticCurveTo(-88, 14, -72, 38); ctx.stroke();
    ctx.fillStyle = "#7a87ad";
    [-30, 26].forEach(function (lx) { rr(lx - 11, 34, 22, 22, 6); ctx.fill(); });
    ctx.fillStyle = "#170d33"; rr(-72, -36, 44, 15, 7); ctx.fill();
    ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 2.4; rr(-72, -36, 44, 15, 7); ctx.stroke();
  } else if (kind === "animalBear") {
    drawTeddy(0, -6, 0.92, now);
  } else if (kind === "animalCat") {
    ctx.fillStyle = "#e8a35c";
    ctx.beginPath(); ctx.ellipse(0, 14, 38, 32, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-24, -26, 25, 0, 7); ctx.fill();
    [[-42, -46], [-8, -48]].forEach(function (e) {
      ctx.beginPath(); ctx.moveTo(e[0], e[1] + 16); ctx.lineTo(e[0] + 4, e[1]);
      ctx.lineTo(e[0] + 16, e[1] + 14); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = "#e8a35c"; ctx.lineWidth = 11; ctx.lineCap = "round";
    var tail = S.settings.motion ? 0.2 : Math.sin(now / 480) * 0.3;
    ctx.beginPath(); ctx.moveTo(34, 22);
    ctx.quadraticCurveTo(64, 6, 58, -30 + tail * 26); ctx.stroke();
    ctx.fillStyle = "#33200e";
    [-34, -14].forEach(function (ex) { ctx.beginPath(); ctx.arc(ex, -28, 3.6, 0, 7); ctx.fill(); });
    ctx.strokeStyle = "#b96a2e"; ctx.lineWidth = 4;
    [-14, 4, 22].forEach(function (sx) {
      ctx.beginPath(); ctx.moveTo(sx, -8); ctx.lineTo(sx + 4, 26); ctx.stroke();
    });
  } else { /* bird */
    ctx.fillStyle = "#7fb2d8";
    ctx.beginPath(); ctx.ellipse(0, 10, 38, 30, -0.25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-30, -20, 21, 0, 7); ctx.fill();
    ctx.fillStyle = "#f2a541";
    ctx.beginPath(); ctx.moveTo(-48, -22); ctx.lineTo(-70, -14); ctx.lineTo(-47, -8);
    ctx.closePath(); ctx.fill();
    var flap = S.settings.motion ? 0 : Math.sin(now / 420) * 0.3;
    ctx.save(); ctx.translate(2, 2); ctx.rotate(-0.4 + flap);
    ctx.fillStyle = "#4a7ab8";
    ctx.beginPath(); ctx.ellipse(16, 0, 30, 14, 0.5, 0, 7); ctx.fill(); ctx.restore();
    ctx.fillStyle = "#33200e"; ctx.beginPath(); ctx.arc(-36, -24, 3.8, 0, 7); ctx.fill();
    ctx.strokeStyle = "#f2a541"; ctx.lineWidth = 4; ctx.lineCap = "round";
    [-10, 10].forEach(function (lx) {
      ctx.beginPath(); ctx.moveTo(lx, 36); ctx.lineTo(lx, 52); ctx.stroke();
    });
    ctx.fillStyle = "#e88bb0"; ctx.font = "bold 24px Arial"; ctx.textAlign = "center";
    ctx.fillText("♪", -62, -48 + bob);
  }
  ctx.restore();
}
function sceneBed(now) {
  var f = S.flags;
  childBase(now);
  /* moon window glow behind the bed */
  ctx.fillStyle = "rgba(159,199,232,.20)"; rr(760, 60, 300, 300, 24); ctx.fill();
  drawMoon(910, 180, 62, now);
  drawSleepingChild(now);
  drawTeddy(660, 500, 1.05, now);
  /* pillow + Shaonit asleep on it (secret) */
  ctx.fillStyle = "#fff8e6"; rr(720, 380, 280, 92, 34); ctx.fill();
  ctx.strokeStyle = "#e8c39a"; ctx.lineWidth = 3; rr(720, 380, 280, 92, 34); ctx.stroke();
  drawCat(860, 408, now, true);
  /* night lamp */
  var flick = S.settings.motion ? 0 : Math.sin(now / 500) * 3;
  ctx.fillStyle = "#7a4a5e"; rr(1030, 500, 120, 130, 10); ctx.fill();
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3; rr(1030, 500, 120, 130, 10); ctx.stroke();
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(1090, 500); ctx.lineTo(1090, 420); ctx.stroke();
  var lg = ctx.createRadialGradient(1090, 392 + flick, 6, 1090, 392, 130);
  lg.addColorStop(0, "rgba(255,233,176,.95)"); lg.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(1090, 392, 130, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffe9b0"; ctx.font = "64px Arial"; ctx.textAlign = "center";
  ctx.fillText("☾", 1090, 420 + flick);
  /* under-bed treasures */
  ctx.fillStyle = "#2b1a30"; rr(716, 556, 270, 74, 12); ctx.fill();
  ctx.font = "34px Arial"; ctx.fillText("🧦 ⚽", 850, 606);
  if (f.childSmiles) {
    ctx.font = "40px Arial"; ctx.fillText("✦ ✦", 470, 300);
  }
}
function sceneToyShelf(now) {
  var f = S.flags;
  childBase(now);
  /* shelf unit */
  wood(84, 84, 712, 356, "#7a4a5e");
  ctx.fillStyle = "#4a3350"; ctx.fillRect(102, 102, 676, 320);
  wood(102, 252, 676, 18, "#8a5a6e");
  wood(102, 404, 676, 18, "#8a5a6e");
  /* books + robot + blocks on the top shelf */
  drawBooks(126, 112, 210, 132);
  ctx.font = "62px Arial"; ctx.textAlign = "center";
  ctx.fillText("🤖", 430, 216);
  var blockCols = ["#e88bb0", "#7fb2ff", "#8fd88f", "#ffd166", "#c9a7eb"];
  blockCols.forEach(function (c, i) {
    ctx.fillStyle = c;
    rr(520 + (i % 3) * 56, 196 - Math.floor(i / 3) * 54, 50, 50, 7); ctx.fill();
    ctx.strokeStyle = "rgba(43,26,48,.7)"; ctx.lineWidth = 2.4;
    rr(520 + (i % 3) * 56, 196 - Math.floor(i / 3) * 54, 50, 50, 7); ctx.stroke();
    ctx.fillStyle = "#2b1a30"; ctx.font = "bold 24px Arial";
    ctx.fillText("★●▲■♥"[i], 545 + (i % 3) * 56, 230 - Math.floor(i / 3) * 54);
  });
  if (S.secretsFound.indexOf("stampBlocks") < 0) drawStamp(735, 150, false);
  /* four animal toys in a row */
  var placedCount = f.animalDone ? 4 : (f.animalProgress || 0);
  ANIMAL_TOYS.forEach(function (a, i) {
    drawAnimalToy(a.id, 190 + i * 175, 348, 0.95, now, i < placedCount);
    ctx.fillStyle = CHILD.ink; ctx.font = "bold 19px Arial"; ctx.textAlign = "center";
    ctx.fillText(t().hs[a.id], 190 + i * 175, 432);
  });
  /* music box on its own stand + secret drawer */
  wood(842, 330, 346, 24, "#8a5a6e");
  if (!f.musicBoxTaken) drawMusicBox(1015, 252, 1.12, now, !!f.musicHeard);
  else {
    ctx.strokeStyle = "rgba(255,243,214,.45)"; ctx.setLineDash([8, 7]); ctx.lineWidth = 3;
    rr(930, 196, 170, 112, 14); ctx.stroke(); ctx.setLineDash([]);
  }
  wood(858, 428, 314, 128, f.animalDone ? "#8a5a6e" : "#5d3a4e");
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3.4; rr(858, 428, 314, 128, 12); ctx.stroke();
  ctx.fillStyle = CHILD.gold; ctx.beginPath(); ctx.arc(1015, 492, 14, 0, 7); ctx.fill();
  ctx.font = "34px Arial"; ctx.textAlign = "center";
  ctx.fillText(f.cylinderTaken ? "✦" : f.animalDone ? "🎵" : "🔒", 1015, 478);
  /* city-map rug + track + train */
  ctx.save(); ctx.translate(560, 618); ctx.scale(1, 0.34);
  var rug = ctx.createRadialGradient(0, 0, 40, 0, 0, 400);
  rug.addColorStop(0, "#a8d8a8"); rug.addColorStop(0.7, "#6ea86e");
  rug.addColorStop(0.92, "#ffd166"); rug.addColorStop(1, "#4a7a4a");
  ctx.fillStyle = rug; ctx.beginPath(); ctx.arc(0, 0, 400, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,248,230,.85)"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(240, 640); ctx.quadraticCurveTo(560, 560, 880, 640); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(330, 676); ctx.quadraticCurveTo(560, 606, 790, 676); ctx.stroke();
  ctx.fillStyle = "#7fb2d8"; ctx.beginPath(); ctx.ellipse(700, 646, 74, 17, 0, 0, 7); ctx.fill();
  ctx.font = "30px Arial"; ctx.textAlign = "center";
  ctx.fillText("🏠", 300, 612); ctx.fillText("🌳", 470, 600); ctx.fillText("🏫", 620, 596);
  if (f.trainDone) {
    var tx = S.settings.motion ? 560 : 560 + Math.sin(now / 1600) * 190;
    ctx.save(); ctx.translate(tx, 606);
    ctx.fillStyle = "#a83a3a"; rr(-64, -34, 84, 40, 9); ctx.fill();
    ctx.fillStyle = "#4a6ea8"; rr(26, -28, 62, 34, 8); ctx.fill();
    ctx.fillStyle = "#33200e"; rr(-52, -58, 30, 28, 6); ctx.fill();
    ctx.fillStyle = CHILD.gold; ctx.font = "bold 22px Arial"; ctx.fillText("★", -22, -4);
    [-40, 2, 52].forEach(function (wx) {
      ctx.fillStyle = "#2b1a30"; ctx.beginPath(); ctx.arc(wx, 12, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(wx, 12, 13, 0, 7); ctx.stroke();
    });
    ctx.restore();
  }
  if (f.trainDone && !f.pageMissingSeen) {
    ctx.save(); ctx.translate(1090, 626); ctx.rotate(-0.16);
    ctx.fillStyle = "#5d3a8a"; rr(-52, -38, 104, 76, 8); ctx.fill();
    ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3.4; rr(-52, -38, 104, 76, 8); ctx.stroke();
    ctx.fillStyle = CHILD.ink; ctx.font = "36px Arial"; ctx.textAlign = "center";
    ctx.fillText("☾", 0, 14); ctx.restore();
  }
}
function sceneDrawingTable(now) {
  var f = S.flags;
  childBase(now);
  /* family drawing on the wall; niche behind it once complete */
  wood(116, 96, 438, 330, "#8a5a6e");
  ctx.fillStyle = CHILD.cream; rr(136, 116, 398, 290, 10); ctx.fill();
  if (f.drawingDone) {
    ctx.fillStyle = "#2b1a30"; rr(430, 150, 86, 150, 12); ctx.fill();
    ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3.4; rr(430, 150, 86, 150, 12); ctx.stroke();
    if (!f.clockTaken) drawMemoryClock(473, 238, 0.72, now, false);
    else { ctx.fillStyle = CHILD.gold; ctx.font = "30px Arial"; ctx.textAlign = "center"; ctx.fillText("✦", 473, 248); }
  }
  /* house + family, coloured in melody order when done */
  var cols = f.drawingDone ? ["#e0aa3e", "#4a7ab8", "#d86a92", "#5a9a5a"]
                           : ["#c9b8a8", "#b8a89a", "#c9b8a8", "#b8a89a"];
  ctx.fillStyle = cols[1]; rr(196, 268, 190, 118, 8); ctx.fill();
  ctx.fillStyle = cols[2];
  ctx.beginPath(); ctx.moveTo(182, 270); ctx.lineTo(291, 196); ctx.lineTo(400, 270);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = cols[0]; ctx.beginPath(); ctx.arc(452, 168, 30, 0, 7); ctx.fill();
  [[232, 330, cols[0]], [292, 322, cols[1]], [348, 334, cols[2]], [392, 348, cols[3]]]
    .forEach(function (p, i) {
      ctx.strokeStyle = p[2]; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(p[0], p[1] - 34, 15, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p[0], p[1] - 18); ctx.lineTo(p[0], p[1] + 24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p[0] - 20, p[1] - 2); ctx.lineTo(p[0] + 20, p[1] - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p[0], p[1] + 24); ctx.lineTo(p[0] - 16, p[1] + 52);
      ctx.moveTo(p[0], p[1] + 24); ctx.lineTo(p[0] + 16, p[1] + 52); ctx.stroke();
      if (i === 0) { ctx.fillStyle = p[2]; ctx.font = "22px Arial"; ctx.textAlign = "center"; ctx.fillText("★", p[0], p[1] - 58); }
    });
  ctx.fillStyle = cols[3]; ctx.fillRect(156, 386, 360, 14);
  /* elephant-with-sunglasses wall drawing (secret) */
  ctx.fillStyle = "#fdf0d5"; rr(584, 96, 212, 212, 10); ctx.fill();
  ctx.strokeStyle = "#8a5a6e"; ctx.lineWidth = 4; rr(584, 96, 212, 212, 10); ctx.stroke();
  drawAnimalToy("animalElephant", 700, 216, 1.18, now, false);
  /* hidden wall: glowing animal order through the star lens */
  wood(824, 84, 386, 300, "#5d3a4e");
  ctx.fillStyle = "#3a2438"; ctx.fillRect(842, 102, 350, 264);
  if (f.animalOrderSeen) {
    ANIMAL_TOYS.forEach(function (a, i) {
      drawAnimalToy(a.id, 912 + i * 86, 222, 0.52, now, true);
      ctx.fillStyle = CHILD.gold; ctx.font = "bold 24px Georgia"; ctx.textAlign = "center";
      ctx.fillText(String(i + 1), 912 + i * 86, 152);
    });
    ctx.fillStyle = CHILD.ink; ctx.font = "bold 21px Arial"; ctx.textAlign = "center";
    ctx.fillText("🐘 ← 🐻 ← 🐱 ← 🐦", 1017, 330);
  } else {
    ctx.fillStyle = "rgba(255,243,214,.35)"; ctx.font = "44px Arial"; ctx.textAlign = "center";
    ctx.fillText("? ? ? ?", 1017, 238);
    ctx.font = "30px Arial"; ctx.fillText("🔭", 1017, 300);
  }
  /* drawing table + pencils + clock stand */
  wood(140, 470, 700, 42, "#8a5a6e");
  wood(176, 512, 44, 150, "#6b4a5e"); wood(760, 512, 44, 150, "#6b4a5e");
  ctx.fillStyle = CHILD.cream; rr(230, 428, 300, 44, 7); ctx.fill();
  ctx.strokeStyle = "#d86a92"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(330, 450, 17, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(400, 462); ctx.lineTo(500, 438); ctx.stroke();
  ["#e0aa3e", "#4a7ab8", "#d86a92", "#5a9a5a", "#a83a3a", "#7a5aa8"].forEach(function (c, i) {
    ctx.save(); ctx.translate(600 + i * 30, 446); ctx.rotate(-0.5 + i * 0.16);
    ctx.fillStyle = c; rr(-6, -52, 12, 76, 5); ctx.fill();
    ctx.fillStyle = "#f2d8ae";
    ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(0, -70); ctx.lineTo(6, -52);
    ctx.closePath(); ctx.fill(); ctx.restore();
  });
  wood(884, 540, 292, 30, "#8a5a6e");
  wood(920, 570, 36, 96, "#6b4a5e"); wood(1104, 570, 36, 96, "#6b4a5e");
  if (f.clockTaken && !f.clockPlaced) drawMemoryClock(1030, 470, 0.95, now, !!f.clockWound);
  else {
    ctx.strokeStyle = "rgba(255,243,214,.45)"; ctx.setLineDash([8, 7]); ctx.lineWidth = 3;
    rr(962, 412, 136, 118, 14); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = CHILD.ink; ctx.font = "30px Arial"; ctx.textAlign = "center";
    ctx.fillText("🕰️", 1030, 480);
  }
  if (f.clockTaken && (f.windCount || 0) > 0 && !f.clockPlaced) {
    ctx.fillStyle = CHILD.gold; ctx.font = "bold 26px Arial"; ctx.textAlign = "center";
    ctx.fillText("↻ " + Math.min(3, f.windCount || 0) + "/3", 1030, 404);
  }
}
function sceneWardrobe(now) {
  var f = S.flags;
  childBase(now);
  /* mirror */
  wood(96, 110, 196, 400, "#8a5a6e");
  var mg = ctx.createRadialGradient(160, 220, 16, 194, 310, 190);
  mg.addColorStop(0, "#e8f2fc"); mg.addColorStop(0.6, "#9fc7e8"); mg.addColorStop(1, "#5a7aa8");
  ctx.fillStyle = mg; rr(116, 130, 156, 360, 70); ctx.fill();
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 4; rr(116, 130, 156, 360, 70); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(150, 440); ctx.lineTo(226, 190); ctx.stroke();
  ctx.font = "40px Arial"; ctx.textAlign = "center"; ctx.fillText("☾", 194, 250);
  /* wardrobe body; doors open after the wooden key */
  wood(316, 76, 548, 540, "#7a4a5e");
  if (f.wardrobeOpen) {
    ctx.fillStyle = "#3a2438"; ctx.fillRect(340, 100, 500, 492);
    ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(356, 168); ctx.lineTo(824, 168); ctx.stroke();
    ["#e88bb0", "#7fb2ff", "#8fd88f", "#ffd166", "#c9a7eb"].forEach(function (c, i) {
      var sway = S.settings.motion ? 0 : Math.sin(now / 900 + i) * 4;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(410 + i * 92 + sway, 168); ctx.lineTo(372 + i * 92 + sway, 330);
      ctx.lineTo(448 + i * 92 + sway, 330); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(43,26,48,.6)"; ctx.lineWidth = 2.4; ctx.stroke();
    });
    if (S.secretsFound.indexOf("stampWardrobe") < 0) drawStamp(590, 250, false);
    /* shelf with hats (+ challenge bell) */
    wood(356, 372, 468, 20, "#8a5a6e");
    ctx.font = "46px Arial"; ctx.textAlign = "center";
    ctx.fillText("🎩 🧣 👒", 540, 362);
    if (S.settings.difficulty === "challenge" &&
        S.secretsFound.indexOf("goldenLullaby") < 0)
      ctx.fillText("🔔", 760, 362);
    /* open doors swung wide */
    wood(268, 96, 66, 500, "#8a5a6e"); wood(846, 96, 66, 500, "#8a5a6e");
  } else {
    ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 4;
    rr(344, 104, 236, 484, 14); ctx.stroke();
    rr(600, 104, 236, 484, 14); ctx.stroke();
    ctx.fillStyle = CHILD.gold; ctx.font = "34px Arial"; ctx.textAlign = "center";
    ctx.fillText("★", 462, 220); ctx.fillText("☾", 718, 220);
    ctx.beginPath(); ctx.arc(556, 350, 15, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(624, 350, 15, 0, 7); ctx.fill();
    ctx.font = "44px Arial"; ctx.fillText("🔒", 590, 470);
  }
  /* toy box */
  wood(928, 430, 292, 190, "#a85a7a");
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 4; rr(928, 430, 292, 190, 14); ctx.stroke();
  ctx.fillStyle = "#c97a9a"; rr(916, 396, 316, 48, 14); ctx.fill();
  ctx.strokeStyle = CHILD.gold; rr(916, 396, 316, 48, 14); ctx.stroke();
  ctx.font = "52px Arial"; ctx.textAlign = "center";
  ctx.fillText(f.trainPartsTaken ? "🧸" : "🚂", 1074, 540);
  ctx.fillStyle = CHILD.ink; ctx.font = "bold 21px Arial";
  ctx.fillText(t().hs.toyBox, 1074, 592);
}
function sceneMoonWindow(now) {
  var f = S.flags;
  childBase(now);
  /* big arched window, moon + stars + Noam island cameo */
  wood(336, 46, 608, 452, "#5d3a6e");
  var sky = grad(360, 70, 360, 474, [[0, "#1d2a5e"], [0.7, "#2b3a7a"], [1, "#4a5a9e"]]);
  ctx.fillStyle = sky; rr(360, 70, 560, 404, 26); ctx.fill();
  starField(now, 470);
  drawMoon(820, 190, 74, now);
  /* floating island with a tiny elephant silhouette (Noam cameo) */
  var bob = S.settings.motion ? 0 : Math.sin(now / 1300) * 7;
  ctx.save(); ctx.translate(520, 300 + bob);
  ctx.fillStyle = "#5a9a5a";
  ctx.beginPath(); ctx.ellipse(0, 0, 104, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#8a5a36";
  ctx.beginPath(); ctx.moveTo(-78, 8); ctx.lineTo(78, 8); ctx.lineTo(0, 74);
  ctx.closePath(); ctx.fill();
  drawAnimalToy("animalElephant", -8, -58, 0.62, now, false);
  ctx.restore();
  ctx.strokeStyle = "#8a5a6e"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(640, 70); ctx.lineTo(640, 474); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(360, 272); ctx.lineTo(920, 272); ctx.stroke();
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 4; rr(360, 70, 560, 404, 26); ctx.stroke();
  /* curtains with stars, swaying */
  [-1, 1].forEach(function (side) {
    var sway = S.settings.motion ? 0 : Math.sin(now / 1000 + side) * 9;
    ctx.fillStyle = grad(0, 50, 0, 540, [[0, "#a85a7a"], [1, "#6e3350"]]);
    ctx.beginPath();
    var x0 = side < 0 ? 120 : 1160;
    ctx.moveTo(x0 - 104, 52); ctx.lineTo(x0 + 104, 52);
    ctx.quadraticCurveTo(x0 + 66 + sway, 300, x0 + 92 + sway, 536);
    ctx.lineTo(x0 - 92 + sway, 536);
    ctx.quadraticCurveTo(x0 - 60 + sway, 300, x0 - 104, 52);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,233,176,.9)"; ctx.font = "24px Arial"; ctx.textAlign = "center";
    for (var i = 0; i < 6; i++)
      ctx.fillText("★", x0 - 56 + (i % 3) * 54 + sway * 0.5, 140 + Math.floor(i / 3) * 190 + (i % 2) * 60);
  });
  /* window seat + sill + wooden Noam */
  wood(300, 540, 620, 44, "#8a5a6e");
  wood(340, 584, 48, 92, "#6b4a5e"); wood(832, 584, 48, 92, "#6b4a5e");
  ["#e88bb0", "#7fb2ff", "#ffd166"].forEach(function (c, i) {
    ctx.fillStyle = c; rr(360 + i * 176, 492, 150, 56, 22); ctx.fill();
    ctx.strokeStyle = "rgba(43,26,48,.5)"; ctx.lineWidth = 2.4;
    rr(360 + i * 176, 492, 150, 56, 22); ctx.stroke();
  });
  ctx.font = "36px Arial"; ctx.textAlign = "center";
  ctx.fillText("🥛 🐚", 470, 528);
  if (S.secretsFound.indexOf("stampMoon") < 0) drawStamp(760, 512, false);
  wood(966, 540, 224, 26, "#8a5a6e");
  drawAnimalToy("animalElephant", 1078, 478, 0.78, now,
    S.secretsFound.indexOf("noamToy") >= 0);
  if (f.childSmiles) { ctx.font = "38px Arial"; ctx.fillText("✦", 640, 150); }
}
function sceneMusicDoor(now) {
  var f = S.flags;
  childBase(now);
  /* family photo */
  wood(96, 86, 272, 240, "#8a5a6e");
  ctx.fillStyle = CHILD.cream; rr(116, 106, 232, 200, 10); ctx.fill();
  ctx.font = "72px Arial"; ctx.textAlign = "center"; ctx.fillText("👴", 196, 216);
  ctx.font = "52px Arial"; ctx.fillText("🧒", 282, 190);
  ctx.fillStyle = "#d86a92"; ctx.font = "34px Arial"; ctx.fillText("♥", 232, 282);
  /* seal sockets panel: 3 full, 4+5 together, 6-7 waiting */
  wood(96, 356, 272, 300, "#5d3a4e");
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3.4; rr(96, 356, 272, 300, 14); ctx.stroke();
  for (var i = 0; i < 7; i++) {
    var cx = 158 + (i % 3) * 74, cy = 430 + Math.floor(i / 3) * 82;
    var filled = i < 3 || (i < 5 && S.completed);
    ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, 7); ctx.stroke();
    ctx.fillStyle = filled ? CHILD.gold : "rgba(43,26,48,.9)";
    ctx.beginPath(); ctx.arc(cx, cy, 25, 0, 7); ctx.fill();
    ctx.fillStyle = filled ? "#4a3350" : CHILD.gold;
    ctx.font = "bold 26px Arial"; ctx.textAlign = "center";
    ctx.fillText("✦", cx, cy + 10);
  }
  /* music door with gears + notes */
  wood(436, 86, 408, 540, f.childSmiles ? "#8a5a6e" : "#6e4460");
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 5; rr(436, 86, 408, 540, 18); ctx.stroke();
  drawMusicBox(640, 300, 1.18, now, !!f.melodyHeard);
  drawGear(512, 500, 40, S.settings.motion ? 0.4 : now / 1200, "#e0aa3e");
  drawGear(640, 536, 30, S.settings.motion ? 1.1 : -now / 900, "#c9962e");
  drawGear(768, 500, 40, S.settings.motion ? 0.2 : now / 1100, "#e0aa3e");
  ctx.fillStyle = CHILD.ink; ctx.font = "bold 23px Arial"; ctx.textAlign = "center";
  ctx.fillText(t().hs.musicDoorMain, 640, 606);
  /* archive door with two sockets for seals 4+5 */
  wood(922, 86, 272, 540, "#4a3350");
  ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 5; rr(922, 86, 272, 540, 18); ctx.stroke();
  ctx.fillStyle = CHILD.gold; ctx.font = "bold 42px Georgia"; ctx.textAlign = "center";
  ctx.fillText("VII", 1058, 162);
  [0, 1].forEach(function (j) {
    var cy2 = 286 + j * 168, filled2 = S.completed;
    ctx.strokeStyle = CHILD.gold; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(1058, cy2, 52, 0, 7); ctx.stroke();
    ctx.fillStyle = filled2 ? CHILD.gold : "rgba(43,26,48,.92)";
    ctx.beginPath(); ctx.arc(1058, cy2, 45, 0, 7); ctx.fill();
    ctx.fillStyle = filled2 ? "#4a3350" : CHILD.gold;
    ctx.font = "bold 44px Arial"; ctx.fillText("✦", 1058, cy2 + 16);
    ctx.font = "bold 22px Georgia"; ctx.fillText(String(j + 4), 1058, cy2 + 86);
  });
  if (S.completed) {
    /* the seventh door cracks: a thin line of cold light */
    var pulse = S.settings.motion ? 0.7 : 0.5 + 0.4 * Math.sin(now / 600);
    ctx.strokeStyle = "rgba(190,220,255," + pulse + ")"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(1058, 196); ctx.lineTo(1042, 330);
    ctx.lineTo(1074, 470); ctx.lineTo(1050, 612); ctx.stroke();
  }
  /* painted notes along the wall */
  MELODY_COLOURS.forEach(function (c, i) {
    var bob = S.settings.motion ? 0 : Math.sin(now / 560 + i * 1.4) * 6;
    ctx.fillStyle = ["#ffd166", "#7fb2ff", "#e88bb0", "#8fd88f"][i];
    ctx.font = "bold 36px Arial"; ctx.textAlign = "center";
    ctx.fillText("♪ " + c.shape, 210 + i * 150, 692 + bob);
  });
}


/* ---- episode 5 scenes: cold reversed workshop warming to gold ---- */
var FINAL = { wallTop: "#26324a", wallBot: "#171e2e", gold: "#ffd166",
  ink: "#fff3d6", cold: "#9fc7e8", silver: "#c8d4e8", deep: "#101623" };
function finalBase(now) {
  var w = warm();
  ctx.fillStyle = grad(0, 0, 0, 720, [[0, FINAL.wallTop], [0.55, FINAL.wallBot], [1, FINAL.deep]]);
  ctx.fillRect(-300, -300, 1880, 1020);
  ctx.fillStyle = "rgba(159,199,232,.06)";
  for (var wx = 0; wx < 1280; wx += 86) ctx.fillRect(wx, 0, 2, 520);
  wood(-60, 500, 1400, 26, "#33415e");
  ctx.fillStyle = grad(0, 526, 0, 760, [[0, "#1e2a42"], [1, FINAL.deep]]);
  ctx.fillRect(-300, 526, 1880, 260);
  ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 2;
  for (var fx = -100; fx < 1400; fx += 118) {
    ctx.beginPath(); ctx.moveTo(fx, 526); ctx.lineTo(fx - 60, 760); ctx.stroke();
  }
  var glow = ctx.createRadialGradient(640, 300, 20, 640, 300, 620);
  glow.addColorStop(0, "rgba(255,209,102," + (0.05 + w * 0.22) + ")");
  glow.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 1280, 720);
  /* reversed dust: motes drift upward in the seventh room */
  for (var i = 0; i < 26; i++) {
    var mx = (i * 197) % 1280;
    var my = 680 - ((i * 89 + (S.settings.motion ? 0 : now * 0.012)) % 620);
    ctx.fillStyle = "rgba(200,212,232,.35)";
    ctx.beginPath(); ctx.arc(mx, my, 1.6 + (i % 3), 0, 7); ctx.fill();
  }
}
function drawReverseClock(cx, cy, r, now, label) {
  var back = S.flags.grandfatherAwake ? 1 : -1;
  var mins = 59 - ((S.settings.motion ? 0 : now / 1000) % 60) * back;
  drawClockFace(cx, cy, r, 11, ((mins % 60) + 60) % 60, false, now, false);
  if (label) {
    ctx.fillStyle = FINAL.silver; ctx.font = "bold 20px Arial"; ctx.textAlign = "center";
    ctx.fillText(label, cx, cy + r + 30);
  }
}
function drawSealSocket(cx, cy, symbol, lit, emptyLabel) {
  var g = ctx.createRadialGradient(cx - 12, cy - 14, 6, cx, cy, 58);
  g.addColorStop(0, lit ? "#ffe9b0" : "#33415e");
  g.addColorStop(1, lit ? "#c9962e" : "#171e2e");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 54, 0, 7); ctx.fill();
  ctx.strokeStyle = lit ? FINAL.gold : "#5a6a8a"; ctx.lineWidth = lit ? 5 : 3;
  ctx.beginPath(); ctx.arc(cx, cy, 54, 0, 7); ctx.stroke();
  ctx.fillStyle = lit ? "#5a3d16" : FINAL.silver;
  ctx.font = "bold 44px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(symbol, cx, cy + 2); ctx.textBaseline = "alphabetic";
  if (emptyLabel) {
    ctx.fillStyle = FINAL.ink; ctx.font = "bold 17px Arial";
    ctx.fillText(emptyLabel, cx, cy + 82);
  }
}
function drawGrandfather(now) {
  var f = S.flags, awake = !!f.grandfatherAwake;
  var breathe = S.settings.motion ? 0 : Math.sin(now / 1300) * 2.4;
  ctx.save(); ctx.translate(270, 560 + breathe * 0.3);
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.beginPath(); ctx.ellipse(0, 52, 120, 16, 0, 0, 7); ctx.fill();
  /* long coat, warm brown against the cold room */
  var coat = grad(-70, -260, 70, 50, [[0, "#7a4a2e"], [1, "#4a2c14"]]);
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(-58, 48); ctx.quadraticCurveTo(-72, -150, -44, -238);
  ctx.lineTo(44, -238); ctx.quadraticCurveTo(72, -150, 58, 48);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#fdf0d5"; rr(-26, -238, 52, 120, 10); ctx.fill();
  ctx.fillStyle = "#7a2e2e";
  ctx.beginPath(); ctx.moveTo(-10, -238); ctx.lineTo(10, -238); ctx.lineTo(0, -170);
  ctx.closePath(); ctx.fill();
  /* arms: one reaching to the great clock key, one toward the Keeper */
  ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 30; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(48, -210);
  ctx.quadraticCurveTo(130, -190, 196, -150 + (awake && !S.settings.motion ?
    Math.sin(now / 700) * 5 : 0)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-48, -210);
  ctx.quadraticCurveTo(-104, -140, -96, -70); ctx.stroke();
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath(); ctx.arc(202, -148, 19, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-96, -62, 17, 0, 7); ctx.fill();
  /* head: white hair and beard, kind eyes (closed frozen, open awake) */
  ctx.save(); ctx.translate(0, -292 + breathe * 0.4);
  ctx.fillStyle = "#f2c79b"; ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.fill();
  ctx.fillStyle = "#f4f1e8";
  ctx.beginPath(); ctx.arc(-6, -34, 52, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 44, 40, 52, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#f2c79b"; ctx.beginPath(); ctx.ellipse(0, 8, 34, 30, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#f4f1e8"; ctx.lineWidth = 7; ctx.lineCap = "round";
  [-20, 20].forEach(function (ex) {
    ctx.beginPath(); ctx.moveTo(ex - 11, -16); ctx.lineTo(ex + 11, -18); ctx.stroke();
  });
  if (awake) {
    [-20, 20].forEach(function (ex) {
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(ex, -2, 9, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#33200e"; ctx.beginPath(); ctx.arc(ex, -2, 4.4, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex - 1.5, -5, 1.8, 0, 7); ctx.fill();
    });
    ctx.strokeStyle = "#8a4a2e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 18, 20, 0.25, Math.PI - 0.25); ctx.stroke();
  } else {
    ctx.strokeStyle = "#5a3d16"; ctx.lineWidth = 3.6;
    [-20, 20].forEach(function (ex) {
      ctx.beginPath(); ctx.arc(ex, -4, 9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(0, 22, 13, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.fillStyle = "rgba(200,212,232,.9)"; ctx.font = "bold 24px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("z", 66, -44 + (S.settings.motion ? 0 : Math.sin(now / 650) * 5));
  }
  ctx.fillStyle = "rgba(242,140,160,.55)";
  [-36, 36].forEach(function (ex) {
    ctx.beginPath(); ctx.ellipse(ex, 14, 11, 7, 0, 0, 7); ctx.fill();
  });
  /* little round glasses */
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 2.6;
  [-20, 20].forEach(function (ex) {
    ctx.beginPath(); ctx.arc(ex, -2, 16, 0, 7); ctx.stroke();
  });
  ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(4, -4); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function drawGreatKeyShape(cx, cy, s, teeth, now) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.rotate(S.settings.motion ? -0.12 : -0.12 + Math.sin(now / 900) * 0.03);
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(-86, 0, 42, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(112, 0); ctx.stroke();
  var shapes = ["🔍", "🏮", "🔭", "🎵"];
  for (var i = 0; i < 4; i++) {
    var x = 6 + i * 32, got = i < teeth;
    ctx.strokeStyle = got ? FINAL.gold : "rgba(159,199,232,.65)";
    ctx.lineWidth = got ? 11 : 4;
    if (!got) ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 38); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = "24px Arial"; ctx.textAlign = "center";
    ctx.globalAlpha = got ? 1 : 0.45;
    ctx.fillText(shapes[i], x, -30);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function sceneMirrorWorkshop(now) {
  var f = S.flags; finalBase(now);
  lightShaft(1020, 60, 420, 700);
  wood(96, 84, 300, 220, "#33415e");
  drawReverseClock(180, 180, 62, now, "●");
  drawReverseClock(320, 180, 62, now, "★");
  /* reversed tea corner: teapot pours upward */
  wood(452, 240, 276, 26, "#33415e");
  ctx.fillStyle = "#c8d4e8"; ctx.beginPath(); ctx.ellipse(590, 196, 58, 42, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(159,199,232,.8)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(590, 152); ctx.quadraticCurveTo(576, 112, 596, 84); ctx.stroke();
  ["#e88bb0", "#7fb2ff", "#8fd88f", "#ffd166"].forEach(function (c, i) {
    ctx.fillStyle = c; rr(486 + i * 56, 214, 38, 26, 6); ctx.fill();
  });
  drawBooks(806, 84, 358, 220);
  drawStamp(900, 150, S.secretsFound.indexOf("stampMirror") >= 0);
  /* reversed plant: roots up */
  ctx.fillStyle = "#7a4a5e"; rr(150, 560, 130, 86, 12); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; rr(150, 560, 130, 86, 12); ctx.stroke();
  ctx.strokeStyle = "#5d8a5d"; ctx.lineWidth = 7; ctx.lineCap = "round";
  [-44, -14, 16, 46].forEach(function (dx, i) {
    ctx.beginPath(); ctx.moveTo(215, 560);
    ctx.quadraticCurveTo(215 + dx, 500, 215 + dx * 1.5, 452 - i * 8); ctx.stroke();
    ctx.fillStyle = "#7ab87a";
    ctx.beginPath(); ctx.ellipse(215 + dx * 1.5, 446 - i * 8, 17, 10, dx / 40, 0, 7); ctx.fill();
  });
  /* reversed workbench with the engraving */
  wood(402, 520, 416, 34, "#46587a");
  wood(424, 554, 34, 110, "#33415e"); wood(762, 554, 34, 110, "#33415e");
  ctx.fillStyle = "#fdf0d5"; rr(486, 438, 248, 76, 8); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; rr(486, 438, 248, 76, 8); ctx.stroke();
  ctx.fillStyle = "#5a3d16"; ctx.font = "bold 30px Arial"; ctx.textAlign = "center";
  ctx.fillText(f.sealOrderSeen ? "● ★ ☾ ▲ ■" : "■ ▲ ☾ ★ ●", 610, 486);
  drawGear(452, 478, 30, S.settings.motion ? 0.3 : -now / 1300, "#c8d4e8");
  drawGear(772, 478, 24, S.settings.motion ? 0.6 : now / 1100, "#e0aa3e");
  /* mirror with reversed elephant */
  ctx.fillStyle = grad(892, 392, 1178, 628, [[0, "#9fc7e8"], [1, "#33415e"]]);
  rr(892, 392, 286, 236, 22); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 5; rr(892, 392, 286, 236, 22); ctx.stroke();
  ctx.save(); ctx.translate(1035, 520); ctx.scale(-1.15, 1.15);
  ctx.fillStyle = "#9aa7c8";
  ctx.beginPath(); ctx.ellipse(0, 6, 52, 40, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-46, -22, 29, 0, 7); ctx.fill();
  ctx.strokeStyle = "#9aa7c8"; ctx.lineWidth = 15; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-68, -12); ctx.quadraticCurveTo(-88, 14, -72, 38); ctx.stroke();
  ctx.fillStyle = "#170d33"; rr(-72, -36, 44, 15, 7); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 2.4; rr(-72, -36, 44, 15, 7); ctx.stroke();
  ctx.restore();
}
function sceneSealSockets(now) {
  var f = S.flags; finalBase(now);
  /* door frame stamp + gallery wall */
  wood(104, 132, 202, 276, "#33415e");
  drawStamp(205, 220, S.secretsFound.indexOf("stampSockets") >= 0);
  ctx.fillStyle = FINAL.silver; ctx.font = "bold 34px Georgia"; ctx.textAlign = "center";
  ctx.fillText("VII", 205, 340);
  wood(972, 132, 216, 336, "#33415e");
  ["🕰️", "🚂", "🔭", "🧸"].forEach(function (icon, i) {
    var x = 1010 + (i % 2) * 92, y = 176 + Math.floor(i / 2) * 128;
    ctx.fillStyle = f.sealsPlaced ? "#fdf0d5" : "#26324a";
    rr(x, y, 76, 96, 8); ctx.fill();
    ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; rr(x, y, 76, 96, 8); ctx.stroke();
    ctx.font = "38px Arial"; ctx.fillText(f.sealsPlaced ? icon : "?", x + 38, y + 62);
  });
  /* the great door with seven sockets */
  var dg = grad(402, 60, 878, 640, [[0, "#46587a"], [0.55, "#33415e"], [1, "#1e2a42"]]);
  ctx.fillStyle = dg; rr(402, 60, 476, 580, 30); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 5; rr(402, 60, 476, 580, 30); ctx.stroke();
  ctx.strokeStyle = "rgba(255,209,102,.35)"; ctx.lineWidth = 2;
  rr(430, 88, 420, 524, 22); ctx.stroke();
  var pos = { socketCircle: [515, 215], socketStar: [675, 185],
    socketMoon: [835, 215], socketTriangle: [585, 395],
    socketSquare: [765, 395] };
  var sym = { socketCircle: "●", socketStar: "★", socketMoon: "☾",
    socketTriangle: "▲", socketSquare: "■" };
  SEAL_ORDER_EP5.forEach(function (id, i) {
    var lit = f.sealsPlaced || (f.sealProgress || 0) > i;
    drawSealSocket(pos[id][0], pos[id][1], sym[id], lit, null);
  });
  drawSealSocket(525, 565, "🗝", f.grandfatherAwake, t().hs.socketGrandfather);
  drawSealSocket(775, 565, "✦", !!f.endingChoice, t().hs.socketKeeper);
  if (f.endingChoice) drawSealSocket(640, 500, "★", true, t().hs.eighthSocket);
}
function sceneHandprintWall(now) {
  var f = S.flags; finalBase(now);
  /* unlit wall lamp */
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(180, 180); ctx.lineTo(180, 320); ctx.stroke();
  ctx.fillStyle = "#33415e"; rr(128, 300, 104, 66, 12); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; rr(128, 300, 104, 66, 12); ctx.stroke();
  /* handprint trail, glowing once the lantern revealed it */
  wood(312, 132, 656, 336, "#2b3852");
  for (var i = 0; i < 6; i++) {
    var hx = 392 + i * 104, hy = 226 + (i % 2) * 118;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate((i % 2 ? -0.24 : 0.24));
    ctx.globalAlpha = f.handprintsSeen ? 0.95 : 0.16;
    ctx.fillStyle = f.handprintsSeen ? "#ffd166" : "#9fc7e8";
    ctx.beginPath(); ctx.ellipse(0, 18, 27, 34, 0, 0, 7); ctx.fill();
    [-30, -15, 0, 15, 30].forEach(function (dx, fi) {
      ctx.beginPath();
      ctx.ellipse(dx, -26 - (fi === 2 ? 12 : 0), 8.5, 24, dx / 90, 0, 7); ctx.fill();
    });
    ctx.restore(); ctx.globalAlpha = 1;
  }
  if (f.handprintsSeen) {
    ctx.strokeStyle = "rgba(255,209,102,.75)"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]); ctx.beginPath();
    ctx.moveTo(392, 250); ctx.quadraticCurveTo(640, 420, 912, 330); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = FINAL.gold; ctx.font = "bold 34px Arial"; ctx.textAlign = "center";
    ctx.fillText("➜", 936, 338);
  }
  /* photograph of seven sockets */
  ctx.fillStyle = "#fdf0d5"; rr(1032, 122, 166, 216, 8); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 4; rr(1032, 122, 166, 216, 8); ctx.stroke();
  ctx.fillStyle = "#33415e"; rr(1052, 142, 126, 150, 8); ctx.fill();
  ctx.fillStyle = FINAL.gold; ctx.font = "bold 25px Arial"; ctx.textAlign = "center";
  ctx.fillText("● ★ ☾", 1115, 196); ctx.fillText("▲ ■ ✦", 1115, 238);
  ctx.fillStyle = "#5a3d16"; ctx.font = "bold 17px Arial";
  ctx.fillText("VII", 1115, 322);
  /* archive table with the four carry items waiting */
  wood(362, 560, 556, 30, "#46587a");
  wood(386, 590, 32, 76, "#33415e"); wood(862, 590, 32, 76, "#33415e");
  ctx.font = "46px Arial"; ctx.textAlign = "center";
  ["🔍", "🏮", "🔭", "🎵"].forEach(function (icon, i) {
    ctx.fillText(icon, 470 + i * 114, 552);
  });
  /* Shaonit prints on the floor */
  ctx.fillStyle = "rgba(200,212,232,.55)"; ctx.font = "26px Arial";
  ctx.fillText("🐾", 190, 566); ctx.fillText("🐾", 248, 606);
}
function sceneKeyTable(now) {
  var f = S.flags; finalBase(now);
  drawBooks(112, 192, 256, 268);
  ctx.font = "40px Arial"; ctx.textAlign = "center";
  ctx.fillText("🔧", 180, 540); ctx.fillText("⚙️", 300, 540);
  /* key stand + assembling key */
  wood(502, 330, 276, 26, "#46587a");
  ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(640, 330); ctx.lineTo(640, 272); ctx.stroke();
  if (f.keyAssembled) drawGreatKeyShape(640, 246, 1.15, 4, now);
  else if (has("toothlessKey")) drawGreatKeyShape(640, 246, 1.15, f.keyTeeth || 0, now);
  else {
    ctx.strokeStyle = "rgba(159,199,232,.6)"; ctx.setLineDash([8, 7]); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(554, 246, 42, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(596, 246); ctx.lineTo(752, 246); ctx.stroke();
    ctx.setLineDash([]);
  }
  /* tooth slots with the four carry-item shapes */
  wood(872, 162, 296, 276, "#2b3852");
  ["🔍", "🏮", "🔭", "🎵"].forEach(function (icon, i) {
    var x = 936 + (i % 2) * 136, y = 238 + Math.floor(i / 2) * 128;
    var got = f.keyAssembled || (f.keyTeeth || 0) > i;
    ctx.fillStyle = got ? "#5a3d16" : "#171e2e";
    ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.fill();
    ctx.strokeStyle = got ? FINAL.gold : "#5a6a8a"; ctx.lineWidth = got ? 5 : 3;
    ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.stroke();
    ctx.font = "42px Arial"; ctx.globalAlpha = got ? 1 : 0.55;
    ctx.fillText(icon, x, y + 15); ctx.globalAlpha = 1;
  });
  /* hand-shaped locked drawer */
  wood(402, 442, 476, 178, "#46587a");
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; rr(426, 464, 428, 134, 12); ctx.stroke();
  if (f.drawerOpen7) {
    ctx.fillStyle = "#101623"; rr(426, 464, 428, 134, 12); ctx.fill();
    if (!f.toothlessKeyTaken) drawGreatKeyShape(640, 530, 0.95, 0, now);
  } else {
    ctx.save(); ctx.translate(640, 522);
    ctx.fillStyle = f.handprintsSeen ? "#ffd166" : "#5a6a8a";
    ctx.beginPath(); ctx.ellipse(0, 22, 34, 42, 0, 0, 7); ctx.fill();
    [-38, -19, 0, 19, 38].forEach(function (dx, fi) {
      ctx.beginPath();
      ctx.ellipse(dx, -34 - (fi === 2 ? 14 : 0), 10, 30, dx / 90, 0, 7); ctx.fill();
    });
    ctx.restore();
  }
  /* shelf + memory frames */
  wood(112, 600, 256, 22, "#33415e");
  ctx.font = "34px Arial"; ctx.fillText("📦", 180, 596); ctx.fillText("⏳", 300, 596);
  ["🕰️", "🎫", "⭐", "🎵"].forEach(function (icon, i) {
    var x = 896 + i * 72;
    ctx.fillStyle = "#fdf0d5"; rr(x - 30, 516, 60, 76, 7); ctx.fill();
    ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; rr(x - 30, 516, 60, 76, 7); ctx.stroke();
    ctx.font = "32px Arial"; ctx.fillText(icon, x, 566);
  });
}
function sceneWindowless(now) {
  var f = S.flags; finalBase(now);
  /* old star chart */
  ctx.fillStyle = "#1d2a4a"; rr(102, 122, 186, 276, 10); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; rr(102, 122, 186, 276, 10); ctx.stroke();
  for (var i = 0; i < 22; i++) {
    ctx.fillStyle = "rgba(255,243,214,.85)"; ctx.font = (12 + (i % 3) * 5) + "px Arial";
    ctx.textAlign = "center";
    ctx.fillText("★", 126 + (i * 53) % 140, 156 + (i * 71) % 210);
  }
  ctx.strokeStyle = "#e88bb0"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(196, 238, 34, 0, 7); ctx.stroke();
  /* window with no view: fog, then the standing star through the lens */
  var wg = grad(342, 62, 938, 468, [[0, "#33415e"], [1, "#101623"]]);
  ctx.fillStyle = wg; rr(342, 62, 596, 406, 24); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 5; rr(342, 62, 596, 406, 24); ctx.stroke();
  ctx.strokeStyle = "rgba(255,209,102,.4)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 62); ctx.lineTo(640, 468); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(342, 265); ctx.lineTo(938, 265); ctx.stroke();
  for (var j = 0; j < 7; j++) {
    ctx.fillStyle = "rgba(159,199,232," + (f.starSeen ? 0.1 : 0.22) + ")";
    ctx.beginPath();
    ctx.ellipse(430 + j * 74, 150 + (j % 3) * 110, 96, 34, 0.12, 0, 7); ctx.fill();
  }
  if (f.starSeen) {
    var tw = S.settings.motion ? 1 : 0.82 + 0.18 * Math.sin(now / 620);
    var sg = ctx.createRadialGradient(800, 180, 4, 800, 180, 130);
    sg.addColorStop(0, "rgba(255,233,176," + (0.95 * tw) + ")");
    sg.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(800, 180, 130, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff3d6"; ctx.font = "bold 74px Arial"; ctx.textAlign = "center";
    ctx.fillText("★", 800, 206);
    for (var k = 0; k < 16; k++) {
      ctx.fillStyle = "rgba(255,243,214,.8)"; ctx.font = "17px Arial";
      ctx.fillText("★", 390 + (k * 97) % 500, 104 + (k * 61) % 320);
    }
  } else {
    ctx.fillStyle = "rgba(200,212,232,.5)"; ctx.font = "bold 40px Arial";
    ctx.textAlign = "center"; ctx.fillText("?", 800, 196);
  }
  wood(342, 482, 596, 26, "#46587a");
  drawStamp(880, 452, S.secretsFound.indexOf("stampWindowless") >= 0);
  /* frozen reversed curtain */
  ctx.fillStyle = grad(1002, 72, 1178, 468, [[0, "#5d3a6e"], [1, "#2b1a3a"]]);
  ctx.beginPath(); ctx.moveTo(1002, 72); ctx.lineTo(1178, 72);
  ctx.quadraticCurveTo(1120, 300, 1178, 468); ctx.lineTo(1002, 468);
  ctx.quadraticCurveTo(1064, 300, 1002, 72); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = FINAL.gold; ctx.font = "26px Arial"; ctx.textAlign = "center";
  ctx.fillText("★", 1090, 200); ctx.fillText("☾", 1090, 300);
}
function sceneGreatClock(now) {
  var f = S.flags; finalBase(now);
  drawGrandfather(now);
  /* the great clock, backward until he wakes, forward after */
  wood(452, 52, 376, 448, "#33415e");
  ctx.strokeStyle = FINAL.gold; ctx.lineWidth = 4; rr(452, 52, 376, 448, 24); ctx.stroke();
  drawReverseClock(640, 252, 152, now, null);
  ctx.fillStyle = FINAL.ink; ctx.font = "bold 25px Georgia"; ctx.textAlign = "center";
  ctx.fillText(f.grandfatherAwake ? "00:01 →" : "← 00:01", 640, 462);
  /* pendulum: swings backward-phase until awake */
  var swing = S.settings.motion ? 0.16 :
    Math.sin(now / 720) * 0.3 * (f.grandfatherAwake ? 1 : -1);
  ctx.strokeStyle = "#c8d4e8"; ctx.lineWidth = 6; ctx.lineCap = "round";
  var px = 640 + Math.sin(swing) * 120, py = 404 + Math.cos(swing) * 62;
  ctx.beginPath(); ctx.moveTo(640, 404); ctx.lineTo(px, py); ctx.stroke();
  var pg = ctx.createRadialGradient(px - 8, py - 8, 3, px, py, 34);
  pg.addColorStop(0, "#ffe9b0"); pg.addColorStop(1, "#8a6420");
  ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, 32, 0, 7); ctx.fill();
  /* cat perch on top of the clock */
  wood(892, 168, 276, 22, "#46587a");
  if (f.grandfatherAwake) drawCat(1030, 168, now, true);
  else {
    ctx.fillStyle = FINAL.silver; ctx.font = "30px Arial"; ctx.textAlign = "center";
    ctx.fillText("🐾", 1030, 150);
  }
  /* music-box mechanism */
  wood(892, 238, 276, 196, "#2b3852");
  drawMusicBox(1030, 352, 1.05, now, !!f.rhythmHeard);
  /* final key stand */
  wood(482, 606, 316, 24, "#46587a");
  if (!S.completed) drawGreatKeyShape(640, 574, 1.0, 4, now);
  else {
    ctx.fillStyle = FINAL.gold; ctx.font = "bold 40px Arial"; ctx.textAlign = "center";
    ctx.fillText("✦", 640, 586);
  }
  /* eighth socket, appearing after the choice (season-2 hook) */
  if (f.endingChoice) {
    wood(892, 472, 276, 168, "#2b3852");
    drawSealSocket(1030, 548, "★", true, t().hs.eighthSocket);
  } else {
    ctx.fillStyle = "rgba(159,199,232,.35)"; ctx.font = "28px Arial";
    ctx.textAlign = "center"; ctx.fillText("· · ·", 1030, 560);
  }
}

var SCENES = { workbench: sceneWorkbench, clocks: sceneClocks, desk: sceneDesk,
  tea: sceneTea, window: sceneWindow, teacher: sceneTeacher,
  platform: scenePlatform, carriage: sceneCarriage, conductor: sceneConductor,
  luggage: sceneLuggage, dining: sceneDining, engine: sceneEngine,
  telescope: sceneTelescope, maps: sceneMaps, lenses: sceneLenses,
  globe: sceneGlobe, balcony: sceneBalcony, lensDoor: sceneLensDoor,
  bed: sceneBed, toyShelf: sceneToyShelf, drawingTable: sceneDrawingTable,
  wardrobe: sceneWardrobe, moonWindow: sceneMoonWindow, musicDoor: sceneMusicDoor,
  mirrorWorkshop: sceneMirrorWorkshop, sealSockets: sceneSealSockets,
  handprintWall: sceneHandprintWall, keyTable: sceneKeyTable,
  windowless: sceneWindowless, greatClock: sceneGreatClock };

function drawScene(now) {
  ctx.clearRect(0, 0, 1280, 720);
  ctx.save();
  ctx.translate(640, 360); ctx.scale(view.scale, view.scale);
  if (S.episode === "ep2") {
    ctx.rotate(swayAngle(now));
    ctx.translate(0, S.settings.motion ? 0 : Math.sin(now / 1100) * 3);
  }
  ctx.translate(-view.cx, -view.cy);
  (SCENES[S.zone] || sceneWorkbench)(now);
  /* cat (in grandfather clock when its secret is found and we are there) */
  var catInClock = S.zone === "clocks" && S.secretsFound.indexOf("catClock") >= 0 && S.flags.pendulumOn;
  var catOnTelescope = S.episode === "ep3" && S.zone === "telescope";
  var catOnPillow = S.episode === "ep4" && S.zone === "bed";
  var catOnGreatClock = S.episode === "ep5" && S.zone === "greatClock";
  if (!catInClock && !catOnTelescope && !catOnPillow && !catOnGreatClock)
    drawCat(catPos.x, catPos.y, now, false);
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
    var obj = objectiveHotspot();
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
$("btnRestart").addEventListener("click", function () {
  if (S.started && typeof confirm === "function" &&
      !confirm(t().newGameConfirm)) return;
  restart();
});
bind("btnEpisodes", "click", function () { openPanel("episodesPanel"); });
$("btnCredits").addEventListener("click", function () { openPanel("creditsPanel"); });
$("btnChoiceKeeper").addEventListener("click", function () { chooseEnding("keeper"); });
$("btnChoiceHome").addEventListener("click", function () { chooseEnding("home"); });
$("btnDialogueNext").addEventListener("click", advanceDialogue);
document.querySelectorAll(".closePanel").forEach(function (b) {
  b.addEventListener("click", function () { $(b.getAttribute("data-close")).classList.add("hidden"); });
});
$("btnExportSave").addEventListener("click", function () {
  try {
    save();
    var blob = new Blob([window.ArchiveSave.exportAll()],
      { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "seventh-archive-save.json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  } catch (e) {}
});
$("btnImportSave").addEventListener("click", function () {
  var inp = $("importSaveFile"); if (inp) inp.click();
});
$("importSaveFile").addEventListener("change", function (e) {
  var file = e.target.files && e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function () {
    try {
      window.ArchiveSave.importAll(String(reader.result));
      var r = window.ArchiveSave.load(slot);
      if (r.state) { S = normalizeState(r.state); hadSave = true; }
      save(); refreshUI(); toast(t().importOk, 5600);
    } catch (err) { toast(t().importBad, 5600); }
  };
  reader.readAsText(file);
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
  if (S.settings.sound) { audio(); startPad(); } else stopPad();
});
bind("btnFullscreen", "click", function () {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen();
  } catch (e) {}
});
bind("btnSound", "click", function () {
  S.settings.sound = !S.settings.sound; save(); refreshUI();
  if (S.settings.sound) { audio(); startPad(); } else stopPad();
});
document.addEventListener("visibilitychange", function () {
  if (document.hidden) stopPad();
});
if ($("chkMusic")) $("chkMusic").addEventListener("change", function (e) {
  S.settings.music = e.target.checked; save();
  if (S.settings.music) { audio(); startPad(); } else stopPad();
});
$("chkAssist").addEventListener("change", function (e) {
  S.settings.sparkles = e.target.checked; save(); refreshUI();
});
$("chkMotion").addEventListener("change", function (e) {
  S.settings.motion = e.target.checked; save(); refreshUI();
});
bind("btnStart", "click", function () { begin(false); });
$("btnContinue").addEventListener("click", function () { begin("new"); });
$("btnFreeRoam").addEventListener("click", function () {
  $("completeScreen").classList.add("hidden"); toast(objective());
});
$("btnPlayAgain").addEventListener("click", restart);
$("btnNextEpisode").addEventListener("click", function () {
  if (S.episode === "ep1") { beginEpisode("ep2"); return; }
  if (S.episode === "ep2") { beginEpisode("ep3"); return; }
  if (S.episode === "ep3") { beginEpisode("ep4"); return; }
  if (S.episode === "ep4") { beginEpisode("ep5"); return; }
  /* finale complete: free roam, replay, or any chapter again */
  openPanel("episodesPanel");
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

var startFocusIdx = 0;
function startButtons() {
  return ["btnStart", "btnContinue", "btnEpisodes", "btnCredits"]
    .map(function (id) { return $(id); })
    .filter(function (b) { return b && !b.classList.contains("hidden") && !b.disabled; });
}
function moveStartFocus(d) {
  var btns = startButtons(); if (!btns.length) return;
  var idx = btns.indexOf(document.activeElement);
  if (idx < 0) idx = startFocusIdx;
  startFocusIdx = ((idx + d) % btns.length + btns.length) % btns.length;
  btns[startFocusIdx].focus();
}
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
    if (!$("episodesPanel").classList.contains("hidden") ||
        !$("creditsPanel").classList.contains("hidden")) { closePanels(); return; }
    if (anyPanelOpen() && $("startScreen").classList.contains("hidden")) {
      closePanels(); $("completeScreen").classList.add("hidden");
    } else zoomOut();
    return;
  }
  if (!$("choicePanel").classList.contains("hidden")) {
    if (k === "1") { ev.preventDefault(); chooseEnding("keeper"); }
    else if (k === "2") { ev.preventDefault(); chooseEnding("home"); }
    else if (k === "Tab" || k === "ArrowDown" || k === "ArrowRight") {
      ev.preventDefault(); focusChoice(1);
    } else if (k === "ArrowUp" || k === "ArrowLeft") {
      ev.preventDefault(); focusChoice(-1);
    } else if (k === "Enter" || k === " ") {
      ev.preventDefault();
      chooseEnding(choiceFocusIdx === 0 ? "keeper" : "home");
    }
    return;
  }
  if (!S.started || !$("startScreen").classList.contains("hidden")) {
    if (k === "Tab" || k === "ArrowDown" || k === "ArrowRight") {
      ev.preventDefault(); moveStartFocus(1);
    } else if (k === "ArrowUp" || k === "ArrowLeft") {
      ev.preventDefault(); moveStartFocus(-1);
    } else if (k === "Enter" || k === " ") {
      ev.preventDefault();
      var sb = startButtons();
      var focused = sb.indexOf(document.activeElement);
      if (focused >= 0) sb[focused].click(); else begin(hadSave);
    }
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
  if (!$("codePanel").classList.contains("hidden") && codeMode === "suitcase" &&
      /^[0-9]$/.test(k)) {
    ev.preventDefault(); codeTap(k); return;
  }
  if (!$("codePanel").classList.contains("hidden") &&
      (codeMode === "drawing" || codeMode === "rhythm") &&
      /^[1-4]$/.test(k)) {
    ev.preventDefault(); codeTap(MELODY_COLOURS[Number(k) - 1].id); return;
  }
  if (!$("codePanel").classList.contains("hidden") && codeMode === "letters" &&
      /^[a-zA-Z]$/.test(k) && LETTER_BUTTONS.indexOf(k.toUpperCase()) >= 0) {
    ev.preventDefault(); codeTap(k.toUpperCase()); return;
  }
  if (anyPanelOpen()) {
    if (k === "Enter" && document.activeElement &&
        document.activeElement.tagName === "BUTTON" &&
        $("dialoguePanel").classList.contains("hidden")) {
      ev.preventDefault(); document.activeElement.click(); return;
    }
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
        if (!$("choicePanel").classList.contains("hidden")) focusChoice(dir > 0 ? 1 : -1);
        else if (!$("startScreen").classList.contains("hidden")) moveStartFocus(dir > 0 ? 1 : -1);
        else if (clockOpen) {
          if (dir === 1) adjustClock(0, 1); else if (dir === -1) adjustClock(0, -1);
          else if (dir === 2) adjustClock(1, 0); else adjustClock(-1, 0);
        } else if (anyPanelOpen()) movePanelFocus(dir > 0 ? 1 : -1);
        else if (S.started) moveFocus(dir > 0 ? 1 : -1);
        padCooldown = now + 230;
      }
    }
    if (pressed(0)) {
      audio(); startPad();
      if (!$("choicePanel").classList.contains("hidden"))
        chooseEnding(choiceFocusIdx === 0 ? "keeper" : "home");
      else if (!$("startScreen").classList.contains("hidden")) {
        var sb2 = startButtons();
        var sf = sb2.indexOf(document.activeElement);
        if (sf >= 0) sb2[sf].click(); else begin(hadSave);
      }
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
      if (!$("episodesPanel").classList.contains("hidden") ||
          !$("creditsPanel").classList.contains("hidden")) closePanels();
      else if (anyPanelOpen() && $("startScreen").classList.contains("hidden") &&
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
  pollPad(now); trainClack(now); observatoryChime(now); seasonAmbient(now);
  seventhTick(now);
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
        var merged = normalizeState(cloud, S.progress);
        merged.selected = null; merged.soundProgress = 0;
        merged.codeProgress = []; merged.stationProgress = 0;
        merged.started = true; merged.introSeen = true;
        stashInto(merged);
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
window.__archiveReady = true;
try { if (window.__ctReady) window.__ctReady(); } catch (e) {}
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
  beginEpisode: beginEpisode, stationTap: stationTap,
  STAR_AREAS: STAR_AREAS, GLOBE_CODE: GLOBE_CODE, LETTER_CODE: LETTER_CODE,
  SECRET_IDS_EP3: SECRET_IDS_EP3, SECRET_IDS_EP4: SECRET_IDS_EP4,
  SECRET_IDS_EP5: SECRET_IDS_EP5, SEAL_ORDER_EP5: SEAL_ORDER_EP5,
  KEY_TEETH: KEY_TEETH, seriesTotals: seriesTotals,
  chooseEnding: chooseEnding, openChoice: openChoice,
  ANIMAL_ORDER: ANIMAL_ORDER, MELODY_ORDER: MELODY_ORDER,
  demoMelody: demoMelody, HOTSPOTS: HOTSPOTS,
  SOUND_ORDER: SOUND_ORDER, TEA_CODE: TEA_CODE, SECRET_IDS: SECRET_IDS,
  SECRET_IDS_EP2: SECRET_IDS_EP2, SUITCASE_CODE: SUITCASE_CODE,
  STATION_ORDER: STATION_ORDER, secretTotal: secretTotal,
  codeMode: function () { return codeMode; },
  loadSource: function () { return loadSource; },
  drawScene: drawScene, canvasSize: function () { return [cv.width, cv.height]; },
  setDifficulty: function (d) { S.settings.difficulty = d; catLead(); save(); refreshUI(); }
};
})();
