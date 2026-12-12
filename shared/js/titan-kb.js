/* Mini knowledge base (scripted, EN+HU). Pass 3: link labels may be "t:<i18n key>"; hrefs may be "ext:<config key>" or https URLs.
   Edit texts here, then run tools/build_titan_voice.py to render clips for NEW texts only (existing clips are kept). */
window.TITAN_KB = {
 "greet": {
  "home": 1,
  "learn": 1,
  "words": 1,
  "test": 1,
  "make": 1,
  "worlds": 1,
  "prime-kids": 1,
  "create": 1,
  "plus": 1,
  "parents": 1,
  "camps": 1,
  "flowpoint": 1,
  "about": 1,
  "services": 1,
  "media": 1,
  "methodology": 1,
  "levels": 1,
  "play": 1,
  "progress": 1,
  "install": 1
 },
 "pageSuggestions": {
  "home": [
   "mini.q.practice",
   "mini.q.encourage",
   "mini.q.explain",
   "mini.q.where",
   "mini.q.which",
   "mini.q.nav",
   "mini.q.install",
   "titan.q.start",
   "titan.q.whichtest",
   "titan.q.habit",
   "titan.q.parents",
   "titan.q.services",
   "titan.q.facebook"
  ],
  "levels": [
   "titan.q.after",
   "titan.q.whichtest",
   "titan.q.improve"
  ],
  "learn": [
   "titan.q.lesson",
   "titan.q.words",
   "titan.q.activity",
   "titan.q.hungarian"
  ],
  "words": [
   "titan.q.words",
   "titan.q.import",
   "titan.q.improve"
  ],
  "test": [
   "titan.q.whichtest",
   "titan.q.after",
   "titan.q.test"
  ],
  "make": [
   "titan.q.printer",
   "titan.q.design",
   "titan.q.build",
   "titan.q.safety"
  ],
  "worlds": [
   "titan.q.game",
   "titan.q.story",
   "titan.q.activity"
  ],
  "create": [
   "titan.q.story",
   "titan.q.activity",
   "titan.q.game"
  ],
  "parents": [
   "titan.q.parents",
   "titan.q.whichtest",
   "titan.q.contact"
  ],
  "services": [
   "titan.q.services",
   "titan.q.register",
   "titan.q.contact"
  ],
  "media": [
   "titan.q.habit",
   "titan.q.facebook",
   "titan.q.register"
  ],
  "methodology": [
   "titan.q.habit",
   "titan.q.improve",
   "titan.q.start"
  ],
  "camps": [
   "titan.q.register",
   "titan.q.contact"
  ],
  "flowpoint": [
   "titan.q.register",
   "titan.q.facebook"
  ],
  "prime-kids": [
   "titan.q.build",
   "titan.q.points",
   "titan.q.facebook"
  ],
  "plus": [
   "titan.q.services",
   "titan.q.improve",
   "titan.q.words"
  ],
  "about": [
   "titan.q.contact",
   "titan.q.services",
   "titan.q.facebook"
  ],
  "progress": [
   "mini.q.progress",
   "mini.q.next",
   "mini.q.feedback"
  ],
  "play": [
   "mini.q.which",
   "mini.q.howex",
   "mini.q.feedback"
  ]
 },
 "intents": [
  {
   "id": "nav-lab",
   "keys": [
    "language lab",
    "nyelvi labor",
    "grammar",
    "nyelvtan",
    "confusing words",
    "osszekevert",
    "make or do",
    "since or for"
   ],
   "en": "The Language Lab is in the Learning Library: 38 grammar and confusing-word topics, each with an explanation, multiple choice, a correction task, sentence building and a context gap.",
   "hu": "A Nyelvi labor a Tanulási könyvtárban van: 38 nyelvtani és összekevert szavas téma, mindegyikben magyarázat, feleletválasztós, javítós, mondatépítő és szövegkörnyezetes feladat.",
   "links": [
    [
     "Language Lab / Nyelvi labor",
     "learn/textbook/index.html#/lab"
    ],
    [
     "Learning Library / Tanulási könyvtár",
     "learn/textbook/index.html#/hub"
    ]
   ]
  },
  {
   "id": "nav-sound",
   "keys": [
    "sound lab",
    "hanglabor",
    "pronunciation",
    "kiejtes",
    "alphabet",
    "abece",
    "pre-a1",
    "phonics",
    "w and v"
   ],
   "en": "The Sound Lab (Pre-A1) is in the Learning Library: the alphabet, W and V, pan and pen, numbers, colours, time and more. Tap a word to hear it, then say it.",
   "hu": "A Hanglabor (Pre-A1) a Tanulási könyvtárban van: ábécé, W és V, pan és pen, számok, színek, idő és még sok más. Koppints egy szóra, hallgasd meg, aztán mondd ki.",
   "links": [
    [
     "Sound Lab / Hanglabor",
     "learn/textbook/index.html#/sound"
    ],
    [
     "Learning Library / Tanulási könyvtár",
     "learn/textbook/index.html#/hub"
    ]
   ]
  },
  {
   "id": "nav-daily5",
   "keys": [
    "daily five",
    "daily 5",
    "napi otos",
    "napi angol",
    "five words",
    "5 words",
    "every day"
   ],
   "en": "Daily English Five gives you five words a day with reading, recall, speaking and writing. It is in the Learning Library.",
   "hu": "A Napi angol ötös naponta öt szót ad hallással, olvasással, felidézéssel, beszéddel és írással. A Tanulási könyvtárban találod.",
   "links": [
    [
     "Daily English Five / Napi angol ötös",
     "learn/textbook/index.html#/daily5"
    ]
   ]
  },
  {
   "id": "nav-downloads",
   "keys": [
    "download",
    "letolt",
    "printable",
    "nyomtathato",
    "pdf",
    "poster",
    "stl",
    "worksheet"
   ],
   "en": "Downloads has the printables, posters, 3D model files and badges. Open the Textbook and choose Downloads.",
   "hu": "A Letöltések oldalon vannak a nyomtatható anyagok, poszterek, 3D modellfájlok és a jelvények. Nyisd meg a Tankönyvet, és válaszd a Letöltéseket.",
   "links": [
    [
     "Downloads / Letöltések",
     "learn/textbook/index.html#/downloads"
    ]
   ]
  },
  {
   "id": "nav-library",
   "keys": [
    "learning library",
    "tanulasi konyvtar",
    "library",
    "konyvtar",
    "where is",
    "hol van",
    "menu",
    "navigation"
   ],
   "en": "The site has four learning areas: the Textbook (33 lessons), the Learning Library (Language Lab, Sound Lab, Daily Five, vocabulary), Games & Activities, and Downloads. AngolOn Words is the vocabulary app.",
   "hu": "Az oldalon négy tanulási terület van: a Tankönyv (33 lecke), a Tanulási könyvtár (Nyelvi labor, Hanglabor, Napi ötös, szókincs), a Játékok és feladatok, valamint a Letöltések. Az AngolOn Words a szótanuló app.",
   "links": [
    [
     "Textbook / Tankönyv",
     "learn/textbook/index.html"
    ],
    [
     "Learning Library / Tanulási könyvtár",
     "learn/textbook/index.html#/hub"
    ],
    [
     "Games & Activities / Játékok",
     "learn/textbook/index.html#/games"
    ],
    [
     "Downloads / Letöltések",
     "learn/textbook/index.html#/downloads"
    ]
   ]
  },
  {
   "id": "badges-how",
   "keys": [
    "badge",
    "jelveny",
    "earn a badge",
    "certificate",
    "english engineer",
    "verified"
   ],
   "en": "There are three kinds of recognition. Marking a lesson complete gives a checkmark only. A practice badge comes automatically when you score eighty percent or more in the quiz. Practical badges, like English Engineer, are checked by Chris: submit your work to him.",
   "hu": "Háromféle elismerés van. A lecke befejezettnek jelölése csak pipát ad. A gyakorló jelvényt automatikusan megkapod, ha a kvízben legalább nyolcvan százalékot érsz el. A gyakorlati jelvényeket, például az English Engineert, Chris ellenőrzi: küldd el neki a munkádat.",
   "links": [
    [
     "Lessons / Leckék",
     "learn/textbook/index.html"
    ],
    [
     "Contact / Kapcsolat",
     "about/#contact"
    ]
   ]
  },
  {
   "id": "rec-beginner",
   "keys": [
    "beginner",
    "kezdo",
    "just starting",
    "where do i begin",
    "easy lesson",
    "konnyu",
    "a1",
    "elso lecke"
   ],
   "en": "New to English? Start with Welcome to AngolOn Plus in the Textbook, then try Daily English Five for five minutes a day. The Sound Lab helps with tricky sounds.",
   "hu": "Most kezded az angolt? Kezdd a Tankönyvben a Welcome to AngolOn Plus leckével, aztán napi öt percben próbáld ki a Daily English Five-ot. A Hanglabor a nehéz hangokban segít.",
   "links": [
    [
     "Welcome to AngolOn Plus",
     "learn/textbook/index.html#/lesson/AP-A-01"
    ],
    [
     "Daily English Five",
     "learn/textbook/index.html#/daily5"
    ],
    [
     "Sound Lab / Hanglabor",
     "learn/textbook/index.html#/sound"
    ]
   ]
  },
  {
   "id": "rec-intermediate",
   "keys": [
    "intermediate",
    "kozephalado",
    "b1",
    "b2",
    "next level",
    "harder",
    "nehezebb",
    "challenge",
    "kihivas"
   ],
   "en": "Ready for more? Try Explain How It Works, Price It Right or the 3D printing lessons. Then pick a Language Lab topic you find confusing.",
   "hu": "Készen állsz a többre? Próbáld ki az Explain How It Works, a Price It Right vagy a 3D nyomtatós leckéket. Utána válassz egy olyan Nyelvi labor témát, ami összezavar.",
   "links": [
    [
     "Textbook / Tankönyv",
     "learn/textbook/index.html"
    ],
    [
     "Language Lab / Nyelvi labor",
     "learn/textbook/index.html#/lab"
    ]
   ]
  },
  {
   "id": "rec-speaking",
   "keys": [
    "speaking",
    "speak",
    "beszed",
    "beszelni",
    "talk",
    "conversation",
    "beszelgetes",
    "fluency",
    "folyekony"
   ],
   "en": "For speaking, try Ordering, Asking and Helping, or Tell, Describe, Present. Each has a role-play and a talk planner. Say your answers aloud, then compare with the model.",
   "hu": "A beszédhez próbáld ki az Ordering, Asking and Helping vagy a Tell, Describe, Present leckét. Mindkettőben van szerepjáték és beszédtervező. Mondd ki hangosan a válaszaidat, aztán hasonlítsd össze a mintával.",
   "links": [
    [
     "Ordering, Asking and Helping",
     "learn/textbook/index.html#/lesson/B-COMM-01"
    ],
    [
     "Tell, Describe, Present",
     "learn/textbook/index.html#/lesson/B-COMM-02"
    ]
   ]
  },
  {
   "id": "rec-pronunciation",
   "keys": [
    "pronunciation",
    "kiejtes",
    "pronounce",
    "kiejteni",
    "accent",
    "akcentus",
    "sounds",
    "hangok",
    "th sound"
   ],
   "en": "The Sound Lab practises sounds that Hungarian speakers often find hard. Listen to each model clip, then repeat it slowly. Where a clip is not ready yet, you will see Audio coming soon.",
   "hu": "A Hanglabor azokat a hangokat gyakoroltatja, amelyek a magyar anyanyelvűeknek gyakran nehezek. Hallgasd meg a mintát, aztán ismételd lassan. Ahol még nincs kész hangfájl, ott a Hang hamarosan felirat látható.",
   "links": [
    [
     "Sound Lab / Hanglabor",
     "learn/textbook/index.html#/sound"
    ]
   ]
  },
  {
   "id": "rec-grammar-help",
   "keys": [
    "tense",
    "igeido",
    "present perfect",
    "past simple",
    "articles",
    "nevelo",
    "a or the",
    "prepositions",
    "elolj"
   ],
   "en": "Grammar questions live in the Language Lab. Each topic has a short explanation, then four kinds of practice. Start with the one that confuses you most.",
   "hu": "A nyelvtani kérdések a Nyelvi laborban vannak. Minden témában van egy rövid magyarázat, utána négyféle gyakorlás. Azzal kezdd, ami a legjobban összezavar.",
   "links": [
    [
     "Language Lab / Nyelvi labor",
     "learn/textbook/index.html#/lab"
    ]
   ]
  },
  {
   "id": "rec-vocab",
   "keys": [
    "vocabulary",
    "szokincs",
    "new words",
    "uj szavak",
    "remember words",
    "megjegyezni",
    "memorise",
    "flashcard",
    "szokartya"
   ],
   "en": "Every lesson has a word list. The vocabulary sets group words by topic. For daily spaced review, AngolOn Words is the best tool.",
   "hu": "Minden leckében van szólista. A szókincs-csomagok téma szerint csoportosítják a szavakat. A napi, ismétlésre épülő gyakorláshoz az AngolOn Words a legjobb eszköz.",
   "links": [
    [
     "Vocabulary sets / Szókincs-csomagok",
     "learn/textbook/index.html#/vocab-sets"
    ],
    [
     "AngolOn Words",
     "words/"
    ]
   ]
  },
  {
   "id": "diff-words-textbook",
   "keys": [
    "difference",
    "kulonbseg",
    "textbook or words",
    "tankonyv vagy",
    "which tool",
    "melyik eszkoz",
    "what is the textbook"
   ],
   "en": "The Textbook teaches through projects: read, build, speak and check. AngolOn Words is for remembering words with short daily review. Use both: a lesson for new ideas, Words to keep them.",
   "hu": "A Tankönyv projekteken keresztül tanít: olvasás, építés, beszéd és ellenőrzés. Az AngolOn Words a szavak megjegyzésére való, rövid napi ismétléssel. Használd mindkettőt: lecke az új dolgokhoz, Words a megtartásukhoz.",
   "links": [
    [
     "Textbook / Tankönyv",
     "learn/textbook/index.html"
    ],
    [
     "AngolOn Words",
     "words/"
    ]
   ]
  },
  {
   "id": "how-lesson",
   "keys": [
    "how do lessons work",
    "hogyan mukodik",
    "use a lesson",
    "lesson steps",
    "lecke lepesei",
    "how long",
    "mennyi ideig"
   ],
   "en": "A lesson takes about twenty to forty minutes. Read each short step, try the activity, then check yourself in the quiz. Your progress is saved on this device.",
   "hu": "Egy lecke körülbelül húsz-negyven perc. Olvasd el a rövid lépéseket, próbáld ki a feladatot, aztán ellenőrizd magad a kvízben. A haladásod ezen az eszközön mentődik.",
   "links": [
    [
     "Textbook / Tankönyv",
     "learn/textbook/index.html"
    ]
   ]
  },
  {
   "id": "progress",
   "keys": [
    "progress",
    "haladas",
    "saved",
    "mentes",
    "lost my",
    "elveszett",
    "another device",
    "masik eszkoz",
    "account",
    "fiok"
   ],
   "en": "Your progress is saved in this browser on this device. There is no account, so nothing is sent anywhere. If you change device or clear the browser, the progress starts again.",
   "hu": "A haladásod ebben a böngészőben, ezen az eszközön mentődik. Nincs fiók, így semmi sem kerül el sehova. Ha eszközt váltasz vagy törlöd a böngészőt, a haladás elölről indul.",
   "links": [
    [
     "My progress / Haladásom",
     "learn/textbook/index.html#/portal"
    ]
   ]
  },
  {
   "id": "audio-soon",
   "keys": [
    "no sound",
    "nincs hang",
    "audio coming soon",
    "hang hamarosan",
    "cant hear",
    "nem hallom",
    "audio not working",
    "voice"
   ],
   "en": "The lessons have no audio buttons. Pronunciation practice is in the Sound Lab (Hanglabor), which speaks with your browser's English voice. If you hear nothing there, check that your device volume is on.",
   "hu": "A leckékben nincs hanggomb. A kiejtést a Hanglaborban gyakorolhatod, ami a böngésző angol hangján szólal meg. Ha ott nem hallasz semmit, nézd meg, be van-e kapcsolva a hangerő.",
   "links": []
  },
  {
   "id": "ai-lessons",
   "keys": [
    "artificial intelligence",
    "mesterseges intelligencia",
    "chatgpt",
    "ai lesson",
    "prompt",
    "safe with ai"
   ],
   "en": "Two lessons teach smart AI use: Smart and Safe With AI, and Prompts and Checking. You learn to write clear prompts, check facts and never share private details.",
   "hu": "Két lecke tanítja az okos MI-használatot: a Smart and Safe With AI és a Prompts and Checking. Megtanulod a világos promptírást, a tények ellenőrzését, és hogy soha ne ossz meg személyes adatot.",
   "links": [
    [
     "Smart and Safe With AI",
     "learn/textbook/index.html#/lesson/AP-D-02"
    ],
    [
     "Prompts and Checking",
     "learn/textbook/index.html#/lesson/B-AI-01"
    ]
   ]
  },
  {
   "id": "money-lessons",
   "keys": [
    "money",
    "penz",
    "price",
    "ar ",
    "profit",
    "budget",
    "koltsegvetes",
    "shop",
    "bolt",
    "market"
   ],
   "en": "For money English, try Price It Right, Mini Market or Save, Spend, Share. You practise prices, costs and polite shop language.",
   "hu": "A pénzzel kapcsolatos angolhoz próbáld ki a Price It Right, a Mini Market vagy a Save, Spend, Share leckét. Árakat, költségeket és udvarias bolti kifejezéseket gyakorolsz.",
   "links": [
    [
     "Price It Right",
     "learn/textbook/index.html#/lesson/AP-F-01"
    ],
    [
     "Mini Market",
     "learn/textbook/index.html#/lesson/B-MONEY-01"
    ],
    [
     "Save, Spend, Share",
     "learn/textbook/index.html#/lesson/B-MONEY-02"
    ]
   ]
  },
  {
   "id": "science-lessons",
   "keys": [
    "science",
    "tudomany",
    "experiment",
    "kiserlet",
    "engineering",
    "mernok",
    "gears",
    "fogaskerek",
    "lever",
    "emelo",
    "measure",
    "meres"
   ],
   "en": "Science and engineering lessons include Bicycle Gears and Chains, Levers, Fair Tests and Measure Twice. You explain how things work in clear English.",
   "hu": "A tudományos és mérnöki leckék között van a Bicycle Gears and Chains, a Levers, a Fair Tests és a Measure Twice. Világos angolsággal magyarázod el, hogyan működnek a dolgok.",
   "links": [
    [
     "Bicycle Gears and Chains",
     "learn/textbook/index.html#/lesson/AP-C-01"
    ],
    [
     "Fair Tests",
     "learn/textbook/index.html#/lesson/B-SCI-01"
    ]
   ]
  },
  {
   "id": "story-lessons",
   "keys": [
    "write a story",
    "tortenetet irni",
    "writing",
    "iras",
    "comic",
    "kepregeny",
    "dialogue",
    "parbeszed",
    "creative"
   ],
   "en": "For writing, try Hero, Problem, Solution, then Dialogue, Pictures, Comic Panels. You plan a story step by step and turn it into comic panels.",
   "hu": "Az íráshoz próbáld ki a Hero, Problem, Solution, majd a Dialogue, Pictures, Comic Panels leckét. Lépésről lépésre megtervezel egy történetet, és képregénykockákká alakítod.",
   "links": [
    [
     "Hero, Problem, Solution",
     "learn/textbook/index.html#/lesson/B-STORY-01"
    ],
    [
     "Comic Panels",
     "learn/textbook/index.html#/lesson/B-STORY-02"
    ]
   ]
  },
  {
   "id": "daily-plan",
   "keys": [
    "how often",
    "milyen gyakran",
    "every day",
    "minden nap",
    "study plan",
    "tanulasi terv",
    "routine",
    "rutin",
    "motivation",
    "motivacio"
   ],
   "en": "A good rhythm: Daily English Five every day, one lesson a week, and a few minutes of AngolOn Words. Small and regular beats long and rare.",
   "hu": "Jó ritmus: minden nap Daily English Five, hetente egy lecke, és néhány perc AngolOn Words. A kicsi és rendszeres többet ér, mint a hosszú és ritka.",
   "links": [
    [
     "Daily English Five",
     "learn/textbook/index.html#/daily5"
    ],
    [
     "AngolOn Words",
     "words/"
    ]
   ]
  },
  {
   "id": "titan-limits",
   "keys": [
    "are you ai",
    "mesterseges vagy",
    "are you real",
    "valodi vagy",
    "chatbot",
    "can you understand",
    "erted",
    "robot"
   ],
   "en": "I am Mini, a scripted guide. I match your question to prepared answers about AngolOn. I am not a live AI, so for other questions I show text only or point you to a teacher.",
   "hu": "Mini vagyok, egy előre megírt útmutató. A kérdésedet előkészített AngolOn-válaszokhoz illesztem. Nem vagyok élő MI, ezért más kérdéseknél csak szöveget mutatok, vagy tanárhoz irányítalak.",
   "links": [
    [
     "Contact / Kapcsolat",
     "about/#contact"
    ]
   ]
  },
  {
   "id": "parents",
   "keys": [
    "parent",
    "a parent",
    "szulo vagyok",
    "szulo",
    "my child",
    "my son",
    "my daughter",
    "gyermekem",
    "gyerekem",
    "questionnaire",
    "kerdoiv"
   ],
   "en": "On the For Parents page you can read how AngolOn works and fill in an optional questionnaire about your child. Nothing is sent automatically. After that, your child can take the level test.",
   "hu": "A Szülőknek oldalon elolvashatja, hogyan működik az AngolOn, és kitölthet egy önkéntes kérdőívet a gyermekéről. Semmi nem kerül automatikusan elküldésre. Utána a gyermeke kitöltheti a szintfelmérőt.",
   "links": [
    [
     "t:nav.parents",
     "parents/"
    ],
    [
     "t:nav.test",
     "test/"
    ]
   ]
  },
  {
   "id": "start",
   "keys": [
    "start",
    "begin",
    "where should",
    "first",
    "new here",
    "kezd",
    "hol kezd",
    "elso",
    "uj vagyok",
    "hogyan kezdjem"
   ],
   "en": "Welcome! Start with the level test. It takes about 15 minutes. Then open Where to go next, tap your level and start a lesson. Save new words in AngolOn Words.",
   "hu": "Üdv! Kezdd a szintfelmérővel, körülbelül 15 perc. Utána nyisd meg a Merre tovább? oldalt, koppints a szintedre, és kezdj el egy leckét. Az új szavakat mentsd el az AngolOn Wordsbe.",
   "links": [
    [
     "t:nav.test",
     "test/"
    ],
    [
     "t:nav.levels",
     "levels/"
    ],
    [
     "AngolOn Words",
     "words/"
    ]
   ]
  },
  {
   "id": "whichtest",
   "keys": [
    "which test",
    "which one",
    "melyik teszt",
    "melyik szintfelmero",
    "melyiket",
    "v2",
    "beginner",
    "kezdo vagyok",
    "two tests",
    "ket teszt"
   ],
   "en": "There are two tests. Level Test V2 covers every level from A1 to C2, so choose it if you are a beginner or not sure. The original online test suits more confident learners; B1 or higher will feel most comfortable, but anyone may try it. Neither test has a minimum level.",
   "hu": "Két teszt van. A Level Test V2 minden szintet lefed A1-től C2-ig, ezért ezt válaszd, ha kezdő vagy, vagy nem vagy biztos a szintedben. A jelenlegi online teszt B1-es vagy magasabb szintű tanulóknak szól.",
   "links": [
    [
     "Level Test V2",
     "test/v2/index.html"
    ],
    [
     "t:nav.test",
     "test/"
    ]
   ]
  },
  {
   "id": "aftertest",
   "keys": [
    "after the test",
    "after test",
    "my result",
    "eredmeny",
    "teszt utan",
    "what next",
    "mi kovetkezik",
    "next step",
    "kovetkezo lepes",
    "what do i do after"
   ],
   "en": "After the test, open Where to go next and tap your level. You will see which lessons fit, what to practice and what the next step is.",
   "hu": "A teszt után nyisd meg a Merre tovább? oldalt, és koppints a szintedre. Ott látod, melyik leckék illenek hozzád, mit gyakorolj, és mi a következő lépés.",
   "links": [
    [
     "t:nav.levels",
     "levels/"
    ],
    [
     "t:nav.lessons",
     "learn/"
    ]
   ]
  },
  {
   "id": "test",
   "keys": [
    "test",
    "level",
    "szint",
    "felmero",
    "cefr",
    "placement",
    "official",
    "hivatalos"
   ],
   "en": "The AngolOn level test is a practice placement test. It is not an official CEFR certificate. Your result suggests where to start.",
   "hu": "Az AngolOn szintfelmérő gyakorló besorolási teszt, nem hivatalos CEFR-bizonyítvány. Az eredmény megmutatja, hol érdemes kezdeni.",
   "links": [
    [
     "t:nav.test",
     "test/"
    ]
   ]
  },
  {
   "id": "habit",
   "keys": [
    "habit",
    "duty",
    "szokas",
    "kotelesseg",
    "methodology",
    "method",
    "modszer",
    "modszertan",
    "every day",
    "minden nap"
   ],
   "en": "Habit over Duty means English becomes a small, regular part of your day, not a duty. Even two minutes count. Try not to go more than two days without English, and if you miss a day, simply start again.",
   "hu": "A Habit over Duty azt jelenti, hogy az angol a napod kis, rendszeres része lesz, nem kötelesség. Már két perc is számít. Lehetőleg ne teljen el két napnál több angol nélkül, és ha kimarad egy nap, egyszerűen kezdd újra.",
   "links": [
    [
     "t:nav.methodology",
     "methodology/"
    ],
    [
     "t:nav.media",
     "media/"
    ]
   ]
  },
  {
   "id": "improve",
   "keys": [
    "improve",
    "better",
    "practice",
    "practise",
    "fejlod",
    "gyakorol",
    "jobb legyek",
    "javit",
    "fejleszt"
   ],
   "en": "Three habits help most: 1) ten new words a day in AngolOn Words, 2) one narrated lesson a week, listen, then repeat out loud, 3) speak: explain something you made, in English.",
   "hu": "Három szokás segít a legtöbbet: 1) napi tíz új szó az AngolOn Words-ben, 2) heti egy hangos lecke, hallgasd meg, aztán mondd vissza hangosan, 3) beszélj: angolul magyarázd el, amit készítettél.",
   "links": [
    [
     "AngolOn Words",
     "words/"
    ],
    [
     "t:nav.lessons",
     "learn/"
    ]
   ],
   "prompt": {
    "en": "You are my friendly English coach. My level is [A2/B1/B2]. Ask me 5 short questions about [my hobby]. After each answer, correct one mistake kindly and give me one better phrase. Do not write long texts.",
    "hu": "Te vagy a barátságos angol edzőm. A szintem [A2/B1/B2]. Tegyél fel 5 rövid kérdést angolul a [hobbim] témában. Minden válaszom után javíts ki kedvesen egy hibát, és adj egy jobb kifejezést. Ne írj hosszú szövegeket."
   }
  },
  {
   "id": "words",
   "keys": [
    "teach me",
    "words",
    "vocabulary",
    "word",
    "szavak",
    "szokincs",
    "szo",
    "tanits"
   ],
   "en": "Open AngolOn Words. Every lesson has a word list you can copy in one click and paste into Words with the \"English = Hungarian\" format. Pictures help for things and animals; for verbs and phrases, use example sentences.",
   "hu": "Nyisd meg az AngolOn Words-öt. Minden leckéhez tartozik szólista, amit egy kattintással kimásolhatsz, és „angol = magyar” formában beilleszthetsz. Tárgyakhoz és állatokhoz a képek segítenek, igékhez és kifejezésekhez a példamondatok.",
   "links": [
    [
     "AngolOn Words",
     "words/"
    ],
    [
     "Lesson word lists / Szólisták",
     "words/#lists"
    ]
   ]
  },
  {
   "id": "import",
   "keys": [
    "import",
    "paste",
    "beilleszt",
    "format",
    "export",
    "backup",
    "mentes",
    "illessz",
    "szolista",
    "word list"
   ],
   "en": "Use one line per word: apple = alma. Paste the lines into AngolOn Words → Add words → Paste list. Use Export in Words to keep a backup file.",
   "hu": "Soronként egy szó: apple = alma. Illeszd be az AngolOn Words → Szavak hozzáadása → Lista beillesztése mezőbe. Biztonsági mentéshez használd a Words exportálás funkcióját.",
   "links": [
    [
     "AngolOn Words",
     "words/"
    ]
   ]
  },
  {
   "id": "lesson",
   "keys": [
    "lesson",
    "understand",
    "explain this",
    "lecke",
    "megert",
    "fejezet"
   ],
   "en": "In every lesson press ▶ to listen to each page. Read along, then try the activity. If a word is new, add it to AngolOn Words.",
   "hu": "Minden leckében nyomd meg a ▶ gombot, és hallgasd meg az oldalt. Olvasd közben a szöveget, aztán próbáld ki a feladatot. Ha új szót látsz, tedd be az AngolOn Words-be.",
   "links": [
    [
     "t:nav.lessons",
     "learn/"
    ]
   ],
   "prompt": {
    "en": "I am learning English (level [A2/B1]). Explain this lesson text in simple English, then give me 3 check questions: [paste text]",
    "hu": "Angolul tanulok ([A2/B1] szint). Magyarázd el ezt a lecke-szöveget egyszerű angolsággal, aztán adj 3 ellenőrző kérdést: [szöveg beillesztése]"
   }
  },
  {
   "id": "services",
   "keys": [
    "service",
    "szolgaltatas",
    "private lesson",
    "maganora",
    "group lesson",
    "group",
    "csoportos",
    "angolon plus",
    "what do you offer",
    "mit kinal"
   ],
   "en": "AngolOn offers private lessons, group lessons, the optional AngolOn Plus and summer camps. Prices are shared personally. The public materials on this website are free. FlowPoint and Prime Kids are separate organizations.",
   "hu": "Az AngolOn magánórákat, csoportos órákat, a választható AngolOn Plust és nyári táborokat kínál. Az árakról személyesen tájékoztatunk. A weboldal nyilvános anyagai ingyenesek. A FlowPoint és a Prime Kids különálló szervezetek.",
   "links": [
    [
     "t:nav.services",
     "services/"
    ],
    [
     "t:nav.contact",
     "about/#contact"
    ]
   ]
  },
  {
   "id": "register",
   "keys": [
    "register",
    "registration",
    "jelentkez",
    "sign up",
    "camp",
    "tabor",
    "flowpoint",
    "feliratkoz"
   ],
   "en": "To register for summer camp, open the Camps page and use the registration button. For FlowPoint, use the registration form on the FlowPoint page. Camp dates are still to be confirmed.",
   "hu": "A nyári táborra a Táborok oldalon, a jelentkezés gombbal jelentkezhetsz. A FlowPointhoz a FlowPoint oldalon található jelentkezési lapot használd. A tábor időpontjai még egyeztetés alatt vannak.",
   "links": [
    [
     "t:nav.camps",
     "camps/"
    ],
    [
     "t:nav.flowpoint",
     "flowpoint/"
    ]
   ]
  },
  {
   "id": "contact",
   "keys": [
    "contact",
    "price",
    "lesson booking",
    "book a lesson",
    "kapcsolat",
    "ar",
    "oradij",
    "email",
    "phone",
    "telefon",
    "cost",
    "how much",
    "mennyibe",
    "erhetem el",
    "elerni"
   ],
   "en": "To contact Chris or to register, use the Contact page. You can also send a message on Facebook. Prices are shared personally.",
   "hu": "Chrisszel vagy a jelentkezéshez a Kapcsolat oldalon veheted fel a kapcsolatot. Facebookon is írhatsz üzenetet. Az árakról személyesen tájékoztatunk.",
   "links": [
    [
     "t:nav.contact",
     "about/#contact"
    ],
    [
     "Facebook",
     "https://www.facebook.com/share/1FKAnd1ruK/?mibextid=wwXIfr"
    ]
   ]
  },
  {
   "id": "facebook",
   "keys": [
    "facebook",
    "fb",
    "social",
    "website",
    "weboldal",
    "honlap",
    "links",
    "primeschool",
    "flowpointclub"
   ],
   "en": "AngolOn shares news and videos on Facebook. FlowPoint has its own website and Facebook page. Prime Kids is part of Prime School, at primeschool.hu, where Chris teaches English in grades 1 to 8.",
   "hu": "Az AngolOn a Facebookon oszt meg híreket és videókat. A FlowPointnak saját weboldala és Facebook-oldala van. A Prime Kids a Prime School része, a primeschool.hu címen.",
   "links": [
    [
     "AngolOn Facebook",
     "https://www.facebook.com/share/1FKAnd1ruK/?mibextid=wwXIfr"
    ],
    [
     "FlowPoint Facebook",
     "https://www.facebook.com/share/1CSHcoLpX9/?mibextid=wwXIfr"
    ],
    [
     "flowpointclub.hu",
     "https://flowpointclub.hu"
    ],
    [
     "primeschool.hu",
     "https://primeschool.hu"
    ]
   ]
  },
  {
   "id": "printer",
   "keys": [
    "3d",
    "printer",
    "print",
    "nyomtat",
    "p1s",
    "bambu",
    "filament",
    "extruder",
    "hotend",
    "slicing",
    "szeletel"
   ],
   "en": "A 3D printer builds an object layer by layer. The P1S melts plastic filament in a hot nozzle and draws each thin layer on the build plate. Open the printer explorer and tap each part to hear what it does.",
   "hu": "A 3D nyomtató rétegről rétegre építi fel a tárgyat. A P1S egy forró fúvókában megolvasztja a műanyag filamentet, és minden vékony réteget a tárgyasztalra rajzol. Nyisd meg a nyomtató-felfedezőt, és koppints az egyes részekre.",
   "links": [
    [
     "Printer explorer / Nyomtató-felfedező",
     "make/#printer"
    ],
    [
     "Lesson: Meet the P1S",
     "learn/textbook/index.html#/lesson/AP-B-BL2"
    ]
   ],
   "withLessons": true
  },
  {
   "id": "safety",
   "keys": [
    "safe",
    "safety",
    "danger",
    "fumes",
    "ventil",
    "biztons",
    "veszely",
    "szelloz",
    "printer safe",
    "is the printer safe",
    "biztonsagos"
   ],
   "en": "Printer safety: only trained adults operate the printer. Keep fingers away from the hot nozzle and moving parts, ventilate the room, and never print safety-critical parts. An enclosed printer reduces but does not remove emissions.",
   "hu": "Nyomtatóbiztonság: a nyomtatót csak betanított felnőtt kezeli. A forró fúvókához és a mozgó részekhez ne nyúlj, szellőztesd a termet, és soha ne nyomtass biztonsági szempontból fontos alkatrészt. A zárt nyomtató csökkenti, de nem szünteti meg a kibocsátást.",
   "links": [
    [
     "Lesson: Printer safety",
     "learn/textbook/index.html#/lesson/AP-B-BL1"
    ]
   ]
  },
  {
   "id": "design",
   "keys": [
    "design",
    "create",
    "model",
    "cad",
    "tervez",
    "modell",
    "alkot"
   ],
   "en": "Start small: sketch it, measure it, then build it in a free CAD tool such as Tinkercad or OpenSCAD. Our editable models are a good starting point, change the name tag text or the star size.",
   "hu": "Kezdd kicsiben: rajzold le, mérd le, aztán építsd meg egy ingyenes CAD programban (pl. Tinkercad vagy OpenSCAD). A szerkeszthető modelljeink jó kiindulópontok, írd át a névtábla szövegét vagy a csillag méretét.",
   "links": [
    [
     "3D models / 3D modellek",
     "make/#models"
    ],
    [
     "Lesson: Idea to print",
     "learn/textbook/index.html#/lesson/AP-B-BL3"
    ]
   ],
   "prompt": {
    "en": "Help me design a small 3D-printable [object] for [person]. Ask me 3 questions about size and use, then give me a simple sketch description with measurements in millimeters. Use easy English (A2).",
    "hu": "Segíts megtervezni egy kicsi, 3D-nyomtatható [tárgyat] [valakinek]. Kérdezz 3 dolgot a méretről és a használatról, aztán írj egy egyszerű vázlatleírást milliméteres méretekkel. Könnyű angolt használj (A2)."
   }
  },
  {
   "id": "build",
   "keys": [
    "build today",
    "what can i build",
    "make today",
    "project",
    "mit epithetek",
    "projekt",
    "barkacs",
    "keszit"
   ],
   "en": "Today you could: make a name tag, design a Christmas ornament, explain a bicycle gear, or build a lever demo. Pick one on the Make & 3D page.",
   "hu": "Ma készíthetsz névtáblát, tervezhetsz karácsonyi díszt, elmagyarázhatod a bicikli fogaskerekét, vagy építhetsz emelő-modellt. Válassz egyet az Alkotás és 3D oldalon.",
   "links": [
    [
     "t:nav.make",
     "make/"
    ],
    [
     "Christmas workshop / Karácsonyi műhely",
     "make/christmas/"
    ]
   ]
  },
  {
   "id": "christmas",
   "keys": [
    "christmas",
    "xmas",
    "ornament",
    "gift",
    "karacsony",
    "disz",
    "ajandek"
   ],
   "en": "The Christmas Maker Workshop has ornaments, name tags, gift boxes and the English to talk about them.",
   "hu": "A Karácsonyi Alkotóműhelyben díszek, névtáblák, ajándékdobozok és a hozzájuk tartozó angol szókincs vár.",
   "links": [
    [
     "Christmas workshop / Karácsonyi műhely",
     "make/christmas/"
    ]
   ]
  },
  {
   "id": "game",
   "keys": [
    "game",
    "play",
    "quest",
    "jatek",
    "jatsz",
    "novara",
    "titan awakens",
    "materials",
    "tananyag"
   ],
   "en": "Our games are on the Games and Learning Materials page: The Light of Novara, the Novara Prime book reader, TITAN Awakens and older English Quest versions. Each card says how to play.",
   "hu": "A játékaink a Játékok és tananyagok oldalon vannak: The Light of Novara, a Novara Prime könyvolvasó, a TITAN Awakens és a régebbi English Quest változatok. Minden kártyán ott van, hogyan kell játszani.",
   "links": [
    [
     "t:nav.worlds",
     "worlds/"
    ],
    [
     "Games & Activities / Játékok és feladatok",
     "learn/textbook/index.html#/games"
    ]
   ]
  },
  {
   "id": "story",
   "keys": [
    "story",
    "character",
    "seven",
    "book",
    "konyv",
    "urvara",
    "torkvara",
    "mese",
    "karakter",
    "tortenet",
    "creative",
    "kreativ",
    "create a character",
    "karaktert alkot"
   ],
   "en": "Go to Stories and Create. Read The Legend of Novara Prime, then create your own character: describe it in English, write its story, and later it can become a 3D-printed miniature.",
   "hu": "Nézz be a Történetek és alkotás oldalra. Olvasd el a The Legend of Novara Prime könyvet, aztán alkoss saját szereplőt: írd le angolul, írd meg a történetét, később 3D-nyomtatott figura is lehet belőle.",
   "links": [
    [
     "t:nav.create",
     "create/"
    ],
    [
     "Lesson: One character, many uses",
     "learn/textbook/index.html#/lesson/AP-D-01"
    ]
   ]
  },
  {
   "id": "activity",
   "keys": [
    "activity",
    "find",
    "bored",
    "idea",
    "tevekenyseg",
    "unatkoz",
    "otlet",
    "mit csinaljak"
   ],
   "en": "Tell me what you like, for example \"bikes\", \"Christmas\", \"money\" or \"robots\", and I will find a lesson. For group activities, try the Adventure Portal .",
   "hu": "Mondd meg, mit szeretsz: például „bicikli”, „karácsony”, „pénz” vagy „robot”, és keresek hozzá leckét. Csoportos tevékenységhez próbáld ki az Adventure Portalt a Történetek és alkotás oldalon.",
   "links": [
    [
     "Adventure Portal",
     "ext:adventurePortal"
    ],
    [
     "t:nav.lessons",
     "learn/"
    ]
   ],
   "withLessons": true
  },
  {
   "id": "hungarian",
   "keys": [
    "hungarian",
    "magyar",
    "explain in",
    "magyaraz",
    "nem ertem",
    "dont understand",
    "in hungarian"
   ],
   "en": "Press HU at the top right. Lessons stay in English, because that is how you learn. In Hungarian mode, short Hungarian help lines explain goals, instructions, quizzes and buttons. Answers are never translated for you.",
   "hu": "Nyomd meg a jobb felső sarokban a HU gombot. A leckék angolul maradnak, mert így tanulsz. Magyar módban rövid magyar segítség magyarázza a célokat, az utasításokat, a kvízeket és a gombokat. A válaszokat soha nem fordítjuk le helyetted.",
   "links": []
  },
  {
   "id": "homework",
   "keys": [
    "homework",
    "hazi",
    "assignment"
   ],
   "en": "Your teacher shares tasks in class. I can help you understand words and lessons, but do the thinking yourself!",
   "hu": "A feladatokat a tanár az órán adja ki. Segítek megérteni a szavakat és a leckéket, de a gondolkodást te végezd!",
   "links": [
    [
     "t:nav.primekids",
     "prime-kids/"
    ],
    [
     "AngolOn Words",
     "words/"
    ]
   ]
  },
  {
   "id": "points",
   "keys": [
    "light points",
    "points",
    "top seven",
    "badge",
    "pont",
    "jelveny",
    "fenypont"
   ],
   "en": "Light Points and badges celebrate learning, creativity and teamwork. They are not grades and not money. Your teacher awards them in class.",
   "hu": "A Fénypontok és a jelvények a tanulást, a kreativitást és a csapatmunkát ünneplik. Nem jegyek és nem pénz. A tanár osztja ki őket az órán.",
   "links": [
    [
     "Badges / Jelvények",
     "prime-kids/#badges"
    ]
   ]
  },
  {
   "id": "who",
   "keys": [
    "who are you",
    "what are you",
    "ki vagy",
    "mi vagy",
    "ai",
    "robot"
   ],
   "en": "I am Mini, the AngolOn guide. I give scripted help and directions. I am not a live AI chatbot. For open questions, copy one of my prompts into an AI assistant your teacher or parent approved.",
   "hu": "Mini vagyok, az AngolOn kalauza. Előre megírt segítséget és útbaigazítást adok. Nem vagyok élő MI chatbot. Nyitott kérdésekhez másold ki az egyik promptomat egy tanár vagy szülő által jóváhagyott MI-asszisztensbe.",
   "links": [
    [
     "Mini",
     "titan/"
    ]
   ]
  },
  {
   "id": "ind-start",
   "keys": [
    "where should i start",
    "where do i start",
    "start here",
    "hol kezdjem",
    "hol kezdjek",
    "new here",
    "first time",
    "elso alkalom",
    "begin"
   ],
   "en": "Start with “Test my English” for a quick level check. Then open “Learn and practise” and pick one small activity. Five minutes a day is enough. If you are a parent or teacher, try “For Parents” or ask Chris.",
   "hu": "Kezdd a „Teszteld az angolodat” résszel: gyors szintfelmérés. Utána nyisd meg a „Tanulj és gyakorolj” részt, és válassz egy kis feladatot. Napi öt perc elég. Szülőként vagy tanárként nézd meg a „Szülőknek” oldalt, vagy kérdezd Christ.",
   "links": [
    [
     "t:pillar.test",
     "test/"
    ],
    [
     "t:pillar.learn",
     "learn/"
    ],
    [
     "t:nav.parents",
     "parents/"
    ]
   ]
  },
  {
   "id": "ind-choose",
   "keys": [
    "which activity",
    "what should i choose",
    "what should i do",
    "what to do",
    "melyik tevekenyseg",
    "mit csinaljak",
    "bored",
    "unalmas",
    "i dont know what to do"
   ],
   "en": "Not sure? Pick by time: 5 minutes → “Today’s practice” on the home page. 10 minutes → a Mistake Library round or AngolOn Words. 20 minutes → a lesson or a story game. Want to talk or write more? Ask your teacher for AngolOn Plus.",
   "hu": "Nem tudod? Válassz idő szerint: 5 perc → „A mai gyakorlás” a főoldalon. 10 perc → Hibatár-kör vagy AngolOn Words. 20 perc → egy lecke vagy egy történetjáték. Többet szeretnél beszélni vagy írni? Kérj AngolOn Plus-t a tanárodtól.",
   "links": [
    [
     "t:pillar.learn",
     "learn/"
    ],
    [
     "t:pillar.play",
     "play/"
    ],
    [
     "t:nav.words.tab",
     "words/"
    ]
   ]
  },
  {
   "id": "ind-howex",
   "keys": [
    "how do exercises work",
    "how does it work",
    "exercise",
    "feladat",
    "hogyan mukodik",
    "how to answer",
    "tap an answer",
    "instructions",
    "utmutato",
    "what do the buttons",
    "mit jelent"
   ],
   "en": "Read or listen to the question (the speaker button reads it aloud). Tap your answer. Some exercises record your answer automatically; for speaking, your teacher marks it. Skip is fine: skipped questions are never counted as wrong. Easier and Harder change the question; Next topic jumps to the next topic.",
   "hu": "Olvasd el vagy hallgasd meg a kérdést (a hangszóró gomb felolvassa). Koppints a válaszodra. Egyes feladatok automatikusan rögzítik a választ; beszédnél a tanárod értékel. A Kihagyás rendben van: a kihagyott kérdések sosem számítanak hibának. A Könnyebb és Nehezebb másik kérdést ad; a Köv. téma a következő témára ugrik.",
   "links": [
    [
     "t:pillar.test",
     "test/assessment/"
    ]
   ]
  },
  {
   "id": "ind-next",
   "keys": [
    "what should i practise",
    "what to practise next",
    "practice next",
    "mit gyakoroljak",
    "what next",
    "mi a kovetkezo",
    "recommend",
    "ajanl"
   ],
   "en": "Look at “My Progress” for ideas, or use “Today’s practice”. A good rule: practise the thing that felt hardest in your last test, in a short round, then try something fun. Repeating a small step beats one long session.",
   "hu": "Nézd meg a „Haladásom” oldalt, vagy használd „A mai gyakorlást”. Jó szabály: gyakorold azt, ami a legutóbbi tesztben a legnehezebb volt, rövid körben, utána csinálj valami szórakoztatót. A kis lépések ismétlése többet ér egy hosszú alkalomnál.",
   "links": [
    [
     "t:pillar.progress",
     "progress/"
    ],
    [
     "t:pl.learn.fix",
     "learn/textbook/index.html#/fixit"
    ]
   ]
  },
  {
   "id": "ind-progress",
   "keys": [
    "my progress",
    "progress",
    "haladas",
    "haladasom",
    "badge",
    "kituzo",
    "level estimate",
    "estimated level",
    "history",
    "history of tests"
   ],
   "en": "“My Progress” shows what you have done on this device: activities, badges and your practice days. Badges are only one part. Your estimated level, skills and recurring mistakes will appear when real test results are connected; nothing is made up. Everything stays on your device.",
   "hu": "A „Haladásom” azt mutatja, mit végeztél ezen az eszközön: tevékenységek, kitűzők és gyakorlási napok. A kitűzők csak egy részei. A becsült szint, a készségek és a visszatérő hibák akkor jelennek meg, amikor a valódi tesztek eredményei kapcsolódnak; semmit sem találunk ki. Minden az eszközödön marad.",
   "links": [
    [
     "t:pillar.progress",
     "progress/"
    ]
   ]
  },
  {
   "id": "ind-nav",
   "keys": [
    "find things",
    "where is",
    "how do i find",
    "navigation",
    "menu",
    "home page",
    "back home",
    "hogyan talalom",
    "hol van",
    "fooldal",
    "menu",
    "lost",
    "eltevedtem"
   ],
   "en": "Use the four big choices on the home page: Test my English, Learn and practise, Play and explore, My Progress. Every page has a Home link at the top. The ☰ menu on a phone shows everything else. I can also take you somewhere: just tell me what you want to do.",
   "hu": "Használd a főoldal négy nagy választását: Teszteld az angolodat, Tanulj és gyakorolj, Játssz és fedezz fel, Haladásom. Minden oldalon van Főoldal link felül. Telefonon a ☰ menü mutat mindent. El is vihetlek valahová: mondd el, mit szeretnél csinálni.",
   "links": [
    [
     "t:nav.home2",
     ""
    ]
   ]
  },
  {
   "id": "ind-install",
   "keys": [
    "install",
    "phone",
    "home screen",
    "app",
    "telepit",
    "telefon",
    "kezdokepernyo",
    "alkalmazas",
    "download the app"
   ],
   "en": "You can put Angolon on your phone’s home screen like an app. On iPhone: open it in Safari, tap Share, then “Add to Home Screen”. On Android: open it in Chrome, tap the three dots, then “Install app”. The Install page has the steps.",
   "hu": "Az Angolont felteheted a telefonod kezdőképernyőjére, mint egy alkalmazást. iPhone-on: nyisd meg Safariban, koppints a Megosztásra, majd „Főképernyőhöz adás”. Androidon: nyisd meg Chrome-ban, három pont, majd „Alkalmazás telepítése”. A Telepítés oldalon vannak a lépések.",
   "links": [
    [
     "t:more.install",
     "install/"
    ]
   ]
  },
  {
   "id": "ind-feedback",
   "keys": [
    "feedback",
    "visszajelzes",
    "suggest",
    "javaslat",
    "report a problem",
    "something broke",
    "nem mukodik",
    "bug",
    "i have an idea",
    "what i think"
   ],
   "en": "Thank you! Use the “Feedback” link at the bottom of any page: say whether it was easy to understand, ask for help, report a problem or suggest an idea. It is saved on your device. To share it, press Email and it opens a message to Chris. Please do not write names or private details.",
   "hu": "Köszönjük! Használd az oldalak alján lévő „Visszajelzés” linket: jelezd, hogy könnyen érthető volt-e, kérj segítséget, jelents hibát vagy javasolj ötletet. Az eszközödön mentődik. A megosztáshoz nyomd meg az Email gombot, és üzenet nyílik Chrisnek. Kérjük, ne írj neveket vagy privát adatokat.",
   "links": []
  },
  {
   "id": "ind-modes",
   "keys": [
    "chrisler mode",
    "independent mode",
    "mode",
    "mod",
    "what is chrisler",
    "onallo mod",
    "chrisler mod",
    "teacher mode",
    "teacher tools"
   ],
   "en": "Independent mode is the simple default for learning on your own. Chrisler mode is for lessons where Chris guides you: more controls and teacher tools. Switching is just a choice of view, not a login. You can switch in the top bar.",
   "hu": "Az önálló mód az egyszerű alapbeállítás, ha egyedül tanulsz. A Chrisler mód olyan órákra való, ahol Chris vezet: több vezérlő és tanári eszköz. A váltás csak nézetválasztás, nem belépés. A felső sávban válthatsz.",
   "links": []
  },
  {
   "id": "ind-assess-types",
   "keys": [
    "which test",
    "what kind of test",
    "difference between tests",
    "guided assessment",
    "independent assessment",
    "exam practice",
    "level check",
    "melyik teszt",
    "szintfelmeres",
    "vizsga"
   ],
   "en": "Three kinds: a level check you do on your own; a guided assessment, where Chris asks and you answer aloud (he marks it); and exam practice for a specific exam. They are separate. If you are not sure, start with the level check.",
   "hu": "Háromféle van: önálló szintfelmérés; vezetett felmérés, ahol Chris kérdez, te szóban válaszolsz (ő értékeli); és vizsgagyakorlás egy adott vizsgához. Külön vannak. Ha bizonytalan vagy, kezdd az önálló szintfelméréssel.",
   "links": [
    [
     "t:pl.test.all",
     "test/assessment/"
    ],
    [
     "t:pl.test.exam",
     "exam/"
    ]
   ]
  },
  {
   "id": "gram-an",
   "keys": [
    "a or an",
    "a an",
    "an apple",
    "a vs an",
    "nevelo a an"
   ],
   "en": "Use “a” before a consonant sound (a dog, a university) and “an” before a vowel sound (an apple, an hour). It is about the sound, not the letter.",
   "hu": "„a” mássalhangzó hang előtt (a dog, a university), „an” magánhangzó hang előtt (an apple, an hour). A hangról szól, nem a betűről.",
   "links": [
    [
     "t:pl.learn.lab",
     "learn/textbook/index.html#/lab"
    ]
   ]
  },
  {
   "id": "gram-makedo",
   "keys": [
    "make or do",
    "do or make",
    "make vs do",
    "csinal make do"
   ],
   "en": "Use “make” for creating something (make a cake, make a plan) and “do” for tasks and activities (do homework, do the dishes). Many fixed phrases just have to be learned: make a mistake, do your best.",
   "hu": "A „make” valaminek az elkészítésére (make a cake, make a plan), a „do” feladatokra és tevékenységekre (do homework, do the dishes). Sok állandósult kifejezést meg kell tanulni: make a mistake, do your best.",
   "links": [
    [
     "t:pl.learn.lab",
     "learn/textbook/index.html#/lab"
    ],
    [
     "t:pl.learn.fix",
     "learn/textbook/index.html#/fixit"
    ]
   ]
  },
  {
   "id": "gram-sincefor",
   "keys": [
    "since or for",
    "for or since",
    "since vs for",
    "present perfect since",
    "ota ideje"
   ],
   "en": "Use “for” with a length of time (for two years) and “since” with a starting point (since 2020, since Monday). Both often go with the present perfect: I have lived here for two years.",
   "hu": "A „for” időtartammal (for two years), a „since” kezdőponttal (since 2020, since Monday) használatos. Gyakran a present perfect-tel állnak: I have lived here for two years.",
   "links": [
    [
     "t:pl.learn.lab",
     "learn/textbook/index.html#/lab"
    ]
   ]
  },
  {
   "id": "gram-tobe",
   "keys": [
    "to be",
    "am is are",
    "verb to be",
    "vagyok",
    "am are is"
   ],
   "en": "“To be” changes: I am, you are, he/she/it is, we are, they are. Questions turn it round: Are you ready? Negatives add not: She is not (isn’t) here.",
   "hu": "A „to be” alakot vált: I am, you are, he/she/it is, we are, they are. Kérdésben megfordul: Are you ready? Tagadásnál not kerül mögé: She is not (isn’t) here.",
   "links": [
    [
     "t:pl.learn.lessons",
     "learn/"
    ]
   ]
  },
  {
   "id": "gram-prep",
   "keys": [
    "in on at",
    "prepositions",
    "elojarok",
    "in or on",
    "on or at",
    "time prepositions"
   ],
   "en": "For time: “at” for clock times (at 5), “on” for days (on Monday), “in” for months and years (in May, in 2026). For place: “in” inside, “on” on a surface, “at” for a point (at the door).",
   "hu": "Időhöz: „at” óraidőhöz (at 5), „on” napokhoz (on Monday), „in” hónapokhoz és évekhez (in May, in 2026). Helyhez: „in” bent, „on” felületen, „at” ponton (at the door).",
   "links": [
    [
     "t:pl.learn.fix",
     "learn/textbook/index.html#/fixit"
    ]
   ]
  },
  {
   "id": "vocab-help",
   "keys": [
    "vocabulary",
    "new words",
    "learn words",
    "szokincs",
    "szavak",
    "how to remember words",
    "remember",
    "megjegyez"
   ],
   "en": "Learn a few words at a time, say them aloud, and use each one in a sentence. Review them again tomorrow. AngolOn Words helps you build and review your own list.",
   "hu": "Egyszerre néhány szót tanulj, mondd ki hangosan, és használd mindegyiket mondatban. Holnap ismételd át őket. Az AngolOn Words segít saját listát építeni és ismételni.",
   "links": [
    [
     "t:nav.words.tab",
     "words/"
    ]
   ]
  },
  {
   "id": "mini-limits",
   "keys": [
    "are you ai",
    "are you real",
    "are you a robot",
    "are you chatgpt",
    "esi",
    "ai vagy",
    "robot vagy",
    "live ai"
   ],
   "en": "I am Mini, a scripted guide: I know this website well, but I am not a live AI and I cannot chat freely. If I cannot answer, I will point you to the right page or to Chris.",
   "hu": "Mini vagyok, egy előre megírt útmutató: jól ismerem ezt az oldalt, de nem vagyok élő mesterséges intelligencia, és nem tudok szabadon csevegni. Ha nem tudok válaszolni, a megfelelő oldalra vagy Chrishez irányítalak.",
   "links": [
    [
     "t:nav.contact",
     "about/#contact"
    ]
   ]
  }
 ]
};
