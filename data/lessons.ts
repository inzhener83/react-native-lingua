import type { LearningLesson, Phrase, VocabularyItem } from "../types/learning";
import type { UnitId } from "./units";

const baseLessons = [
  {
    id: "es-say-hello",
    unitId: "es-first-conversations",
    title: "Say Hello",
    description: "Start a friendly conversation.",
    order: 1,
    estimatedMinutes: 5,
    goals: [
      { id: "greet", description: "Greet someone in Spanish." },
      { id: "ask-how", description: "Ask how someone feels." },
    ],
    vocabulary: [
      { word: "hola", translation: "hello", pronunciation: "OH-lah" },
      { word: "buenos días", translation: "good morning", pronunciation: "BWEH-nohs DEE-ahs" },
      { word: "gracias", translation: "thank you", pronunciation: "GRAH-syahs" },
    ],
    phrases: [
      { text: "¡Hola!", translation: "Hello!" },
      { text: "¿Cómo estás?", translation: "How are you?" },
      { text: "Estoy bien, gracias.", translation: "I'm well, thank you." },
    ],
    activities: [
      {
        id: "hello-meaning",
        kind: "multiple-choice",
        prompt: "What does “hola” mean?",
        options: ["Hello", "Goodbye", "Please"],
        correctOptionIndex: 0,
      },
      {
        id: "morning-translation",
        kind: "translation",
        prompt: "Translate “Buenos días” to English.",
        acceptedAnswers: ["Good morning"],
      },
      {
        id: "hello-speaking",
        kind: "listen-and-repeat",
        prompt: "Listen to your teacher, then repeat the greeting.",
        phrase: "Hola, ¿cómo estás?",
      },
    ],
    aiTeacherPrompt: {
      instructions: "Lead a short voice-first Spanish greeting lesson. Speak slowly, wait for the learner to answer aloud, and give one gentle pronunciation correction at a time. If video is available, mention only what you can see.",
      openingLine: "¡Hola! Let's practice saying hello. Can you repeat: hola?",
    },
  },
  {
    id: "es-introduce-yourself",
    unitId: "es-first-conversations",
    title: "Introduce Yourself",
    description: "Share your name and meet someone new.",
    order: 2,
    estimatedMinutes: 5,
    goals: [
      { id: "say-name", description: "Say your name in Spanish." },
      { id: "ask-name", description: "Ask someone for their name." },
    ],
    vocabulary: [
      { word: "me llamo", translation: "my name is", pronunciation: "meh YAH-moh" },
      { word: "¿cómo te llamas?", translation: "what is your name?", pronunciation: "KOH-moh teh YAH-mahs" },
      { word: "mucho gusto", translation: "nice to meet you", pronunciation: "MOO-choh GOO-stoh" },
    ],
    phrases: [
      { text: "Me llamo Ana.", translation: "My name is Ana." },
      { text: "¿Cómo te llamas?", translation: "What is your name?" },
      { text: "Mucho gusto.", translation: "Nice to meet you." },
    ],
    activities: [
      {
        id: "name-meaning",
        kind: "multiple-choice",
        prompt: "Which phrase means “My name is Ana”?",
        options: ["Me llamo Ana.", "Buenos días.", "Muchas gracias."],
        correctOptionIndex: 0,
      },
      {
        id: "nice-to-meet-you-translation",
        kind: "translation",
        prompt: "Translate “Mucho gusto” to English.",
        acceptedAnswers: ["Nice to meet you", "Pleased to meet you"],
      },
      {
        id: "name-speaking",
        kind: "listen-and-repeat",
        prompt: "Say your name after your teacher models the phrase.",
        phrase: "Me llamo Ana.",
      },
    ],
    aiTeacherPrompt: {
      instructions: "Lead a short voice-first Spanish introduction lesson. Model “Me llamo...” and ask the learner to say their own name aloud. Wait for a reply before asking “¿Cómo te llamas?” Give brief, encouraging feedback. If video is available, mention only what you can see.",
      openingLine: "Me llamo Ana. What's your name? Try saying: me llamo...",
    },
  },
  {
    id: "fr-say-hello",
    unitId: "fr-first-conversations",
    title: "Say Hello",
    description: "Greet someone in French.",
    order: 1,
    estimatedMinutes: 5,
    goals: [
      { id: "greet", description: "Say hello in French." },
      { id: "ask-how", description: "Ask how someone is." },
    ],
    vocabulary: [
      { word: "bonjour", translation: "hello / good morning", pronunciation: "bohn-ZHOOR" },
      { word: "salut", translation: "hi", pronunciation: "sah-LOO" },
      { word: "merci", translation: "thank you", pronunciation: "mehr-SEE" },
    ],
    phrases: [
      { text: "Bonjour !", translation: "Hello!" },
      { text: "Comment ça va ?", translation: "How are you?" },
      { text: "Ça va bien, merci.", translation: "I'm well, thank you." },
    ],
    activities: [
      {
        id: "bonjour-meaning",
        kind: "multiple-choice",
        prompt: "What does “bonjour” mean?",
        options: ["Hello", "Goodbye", "Please"],
        correctOptionIndex: 0,
      },
      {
        id: "merci-translation",
        kind: "translation",
        prompt: "Translate “Merci” to English.",
        acceptedAnswers: ["Thank you", "Thanks"],
      },
      {
        id: "bonjour-speaking",
        kind: "listen-and-repeat",
        prompt: "Listen to your teacher, then say the greeting aloud.",
        phrase: "Bonjour, comment ça va ?",
      },
    ],
    aiTeacherPrompt: {
      instructions: "Lead a short voice-first French greeting lesson. Say “Bonjour” clearly, invite the learner to repeat, then practice “Comment ça va ?” Keep corrections brief and kind. If video is available, mention only what you can see.",
      openingLine: "Bonjour ! Let's start with a simple French greeting. Can you say bonjour?",
    },
  },
  {
    id: "ja-say-hello",
    unitId: "ja-first-conversations",
    title: "Say Hello",
    description: "Practice your first Japanese greeting.",
    order: 1,
    estimatedMinutes: 5,
    goals: [
      { id: "greet", description: "Greet someone politely in Japanese." },
      { id: "thank", description: "Thank someone in Japanese." },
    ],
    vocabulary: [
      { word: "こんにちは", translation: "hello", pronunciation: "kon-ni-chi-wa" },
      { word: "ありがとう", translation: "thank you", pronunciation: "a-ri-ga-to-u" },
      { word: "さようなら", translation: "goodbye", pronunciation: "sa-yo-u-na-ra" },
    ],
    phrases: [
      { text: "こんにちは！", translation: "Hello!", pronunciation: "kon-ni-chi-wa" },
      { text: "お元気ですか？", translation: "How are you?", pronunciation: "o-gen-ki de-su ka" },
    ],
    activities: [
      {
        id: "konnichiwa-meaning",
        kind: "multiple-choice",
        prompt: "What does “こんにちは” mean?",
        options: ["Hello", "Goodbye", "Thank you"],
        correctOptionIndex: 0,
      },
      {
        id: "konnichiwa-speaking",
        kind: "listen-and-repeat",
        prompt: "Listen, then say the greeting aloud.",
        phrase: "こんにちは！",
      },
    ],
    aiTeacherPrompt: {
      instructions: "Lead a short voice-first Japanese greeting lesson. Model こんにちは slowly, invite the learner to repeat, and give one gentle pronunciation tip at a time. If video is available, mention only what you can see.",
      openingLine: "こんにちは！That means hello. Can you say it with me?",
    },
  },
  {
    id: "ko-say-hello",
    unitId: "ko-first-conversations",
    title: "Say Hello",
    description: "Practice a polite Korean greeting.",
    order: 1,
    estimatedMinutes: 5,
    goals: [
      { id: "greet", description: "Greet someone politely in Korean." },
      { id: "thank", description: "Thank someone in Korean." },
    ],
    vocabulary: [
      { word: "안녕하세요", translation: "hello", pronunciation: "an-nyeong-ha-se-yo" },
      { word: "감사합니다", translation: "thank you", pronunciation: "gam-sa-ham-ni-da" },
      { word: "안녕히 가세요", translation: "goodbye", pronunciation: "an-nyeong-hi ga-se-yo" },
    ],
    phrases: [
      { text: "안녕하세요!", translation: "Hello!", pronunciation: "an-nyeong-ha-se-yo" },
      { text: "잘 지내세요?", translation: "How are you?", pronunciation: "jal ji-nae-se-yo" },
    ],
    activities: [
      {
        id: "annyeong-meaning",
        kind: "multiple-choice",
        prompt: "What does “안녕하세요” mean?",
        options: ["Hello", "Goodbye", "Please"],
        correctOptionIndex: 0,
      },
      {
        id: "annyeong-speaking",
        kind: "listen-and-repeat",
        prompt: "Listen, then say the greeting aloud.",
        phrase: "안녕하세요!",
      },
    ],
    aiTeacherPrompt: {
      instructions: "Lead a short voice-first Korean greeting lesson. Model 안녕하세요 clearly, wait for the learner to answer aloud, and gently correct one sound at a time. If video is available, mention only what you can see.",
      openingLine: "안녕하세요! Let's practice saying hello in Korean.",
    },
  },
  {
    id: "de-say-hello",
    unitId: "de-first-conversations",
    title: "Say Hello",
    description: "Start a simple German conversation.",
    order: 1,
    estimatedMinutes: 5,
    goals: [
      { id: "greet", description: "Greet someone in German." },
      { id: "ask-how", description: "Ask how someone is." },
    ],
    vocabulary: [
      { word: "hallo", translation: "hello", pronunciation: "HAH-loh" },
      { word: "danke", translation: "thank you", pronunciation: "DAHN-kuh" },
      { word: "tschüss", translation: "bye", pronunciation: "CHYOOS" },
    ],
    phrases: [
      { text: "Hallo!", translation: "Hello!" },
      { text: "Wie geht es dir?", translation: "How are you?" },
    ],
    activities: [
      {
        id: "hallo-meaning",
        kind: "multiple-choice",
        prompt: "What does “hallo” mean?",
        options: ["Hello", "Goodbye", "Please"],
        correctOptionIndex: 0,
      },
      {
        id: "hallo-speaking",
        kind: "listen-and-repeat",
        prompt: "Listen, then say the greeting aloud.",
        phrase: "Hallo!",
      },
    ],
    aiTeacherPrompt: {
      instructions: "Lead a short voice-first German greeting lesson. Model Hallo, wait for the learner to repeat, then practice Wie geht es dir? Keep corrections brief and kind. If video is available, mention only what you can see.",
      openingLine: "Hallo! Let's start with a simple German greeting.",
    },
  },
  {
    id: "zh-say-hello",
    unitId: "zh-first-conversations",
    title: "Say Hello",
    description: "Practice Mandarin greetings and tones.",
    order: 1,
    estimatedMinutes: 6,
    goals: [
      { id: "greet", description: "Say hello in Mandarin." },
      { id: "thank", description: "Thank someone in Mandarin." },
    ],
    vocabulary: [
      { word: "你好", translation: "hello", pronunciation: "nǐ hǎo" },
      { word: "谢谢", translation: "thank you", pronunciation: "xiè xie" },
      { word: "再见", translation: "goodbye", pronunciation: "zài jiàn" },
    ],
    phrases: [
      { text: "你好！", translation: "Hello!", pronunciation: "nǐ hǎo" },
      { text: "你好吗？", translation: "How are you?", pronunciation: "nǐ hǎo ma" },
      { text: "我很好，谢谢。", translation: "I'm well, thank you.", pronunciation: "wǒ hěn hǎo, xiè xie" },
    ],
    activities: [
      {
        id: "nihao-meaning",
        kind: "multiple-choice",
        prompt: "What does “你好” mean?",
        options: ["Hello", "Thank you", "Goodbye"],
        correctOptionIndex: 0,
      },
      {
        id: "xiexie-translation",
        kind: "translation",
        prompt: "Translate “谢谢” to English.",
        acceptedAnswers: ["Thank you", "Thanks"],
      },
      {
        id: "nihao-speaking",
        kind: "listen-and-repeat",
        prompt: "Listen to the tones, then repeat the greeting.",
        phrase: "你好！",
      },
    ],
    aiTeacherPrompt: {
      instructions: "Lead a short voice-first Mandarin greeting lesson. Model “nǐ hǎo” slowly with its tones, wait for the learner to repeat aloud, and correct one tone at a time. If video is available, mention only what you can see.",
      openingLine: "你好！That means hello. Listen to the tones, then try saying nǐ hǎo.",
    },
  },
] as const satisfies readonly (LearningLesson & { readonly unitId: UnitId })[];

type LessonSeed = {
  readonly id: string;
  readonly unitId: UnitId;
  readonly title: string;
  readonly order: number;
  readonly vocabulary: readonly [VocabularyItem, VocabularyItem, VocabularyItem];
  readonly phrases: readonly [Phrase, Phrase];
};

// Keep the additional beginner lessons compact while giving every one the same
// goals, activities, vocabulary, phrases, and voice-teacher prompt as the originals.
function makeSampleLesson(seed: LessonSeed): LearningLesson & { readonly unitId: UnitId } {
  const topic = seed.title.toLowerCase();
  const firstPhrase = seed.phrases[0];

  return {
    id: seed.id,
    unitId: seed.unitId,
    title: seed.title,
    description: "Practice useful phrases for " + topic + ".",
    order: seed.order,
    estimatedMinutes: 5,
    goals: [
      { id: "recognize", description: "Understand three useful " + topic + " words." },
      { id: "speak", description: "Say a short " + topic + " phrase aloud." },
    ],
    vocabulary: seed.vocabulary,
    phrases: seed.phrases,
    activities: [
      {
        id: seed.id + "-meaning",
        kind: "multiple-choice",
        prompt: "What does “" + seed.vocabulary[0].word + "” mean?",
        options: seed.vocabulary.map((item) => item.translation),
        correctOptionIndex: 0,
      },
      {
        id: seed.id + "-translation",
        kind: "translation",
        prompt: "Translate “" + firstPhrase.text + "” to English.",
        acceptedAnswers: [firstPhrase.translation],
      },
      {
        id: seed.id + "-speaking",
        kind: "listen-and-repeat",
        prompt: "Listen to your teacher, then say the phrase aloud.",
        phrase: firstPhrase.text,
      },
    ],
    aiTeacherPrompt: {
      instructions: "Lead a short voice-first beginner lesson about " + topic + ". Model each phrase slowly, wait for the learner to answer aloud, and give one gentle correction at a time. If video is available, mention only what you can see.",
      openingLine: "Let's practice: " + firstPhrase.text + " Can you repeat it?",
    },
  };
}

const lessonSeeds = [
  {
    id: "es-at-the-cafe", unitId: "es-first-conversations", title: "At the Café", order: 3,
    vocabulary: [
      { word: "café", translation: "coffee", pronunciation: "kah-FEH" },
      { word: "agua", translation: "water", pronunciation: "AH-gwah" },
      { word: "por favor", translation: "please", pronunciation: "por fah-VOR" },
    ],
    phrases: [
      { text: "Un café, por favor.", translation: "A coffee, please." },
      { text: "La cuenta, por favor.", translation: "The bill, please." },
    ],
  },
  {
    id: "es-travel-directions", unitId: "es-first-conversations", title: "Travel & Directions", order: 4,
    vocabulary: [
      { word: "izquierda", translation: "left", pronunciation: "ees-KYEHR-dah" },
      { word: "derecha", translation: "right", pronunciation: "deh-REH-chah" },
      { word: "estación", translation: "station", pronunciation: "eh-stah-SYON" },
    ],
    phrases: [
      { text: "¿Dónde está la estación?", translation: "Where is the station?" },
      { text: "Gira a la derecha.", translation: "Turn right." },
    ],
  },
  {
    id: "es-shopping", unitId: "es-first-conversations", title: "Shopping", order: 5,
    vocabulary: [
      { word: "cuánto", translation: "how much", pronunciation: "KWAHN-toh" },
      { word: "tienda", translation: "shop", pronunciation: "TYEHN-dah" },
      { word: "barato", translation: "cheap", pronunciation: "bah-RAH-toh" },
    ],
    phrases: [
      { text: "¿Cuánto cuesta?", translation: "How much does it cost?" },
      { text: "Busco una tienda.", translation: "I am looking for a shop." },
    ],
  },
  {
    id: "es-family-friends", unitId: "es-first-conversations", title: "Family & Friends", order: 6,
    vocabulary: [
      { word: "madre", translation: "mother", pronunciation: "MAH-dreh" },
      { word: "amigo", translation: "friend", pronunciation: "ah-MEE-goh" },
      { word: "hermana", translation: "sister", pronunciation: "ehr-MAH-nah" },
    ],
    phrases: [
      { text: "Mi amigo se llama Luis.", translation: "My friend's name is Luis." },
      { text: "Ella es mi hermana.", translation: "She is my sister." },
    ],
  },
  {
    id: "fr-daily-life", unitId: "fr-first-conversations", title: "Daily Life", order: 2,
    vocabulary: [
      { word: "matin", translation: "morning", pronunciation: "mah-TAN" },
      { word: "soir", translation: "evening", pronunciation: "SWAHR" },
      { word: "travail", translation: "work", pronunciation: "trah-VAI" },
    ],
    phrases: [
      { text: "Je travaille le matin.", translation: "I work in the morning." },
      { text: "À ce soir !", translation: "See you this evening!" },
    ],
  },
  {
    id: "fr-at-the-cafe", unitId: "fr-first-conversations", title: "At the Café", order: 3,
    vocabulary: [
      { word: "café", translation: "coffee", pronunciation: "kah-FEH" },
      { word: "eau", translation: "water", pronunciation: "OH" },
      { word: "s'il vous plaît", translation: "please", pronunciation: "seel voo PLEH" },
    ],
    phrases: [
      { text: "Un café, s'il vous plaît.", translation: "A coffee, please." },
      { text: "L'addition, s'il vous plaît.", translation: "The bill, please." },
    ],
  },
  {
    id: "fr-travel-directions", unitId: "fr-first-conversations", title: "Travel & Directions", order: 4,
    vocabulary: [
      { word: "gauche", translation: "left", pronunciation: "GOHSH" },
      { word: "droite", translation: "right", pronunciation: "DRWAHT" },
      { word: "gare", translation: "station", pronunciation: "GAHR" },
    ],
    phrases: [
      { text: "Où est la gare ?", translation: "Where is the station?" },
      { text: "Tournez à droite.", translation: "Turn right." },
    ],
  },
  {
    id: "fr-shopping", unitId: "fr-first-conversations", title: "Shopping", order: 5,
    vocabulary: [
      { word: "combien", translation: "how much", pronunciation: "kohm-BYEN" },
      { word: "magasin", translation: "shop", pronunciation: "mah-gah-ZAN" },
      { word: "cher", translation: "expensive", pronunciation: "SHEHR" },
    ],
    phrases: [
      { text: "Combien ça coûte ?", translation: "How much does it cost?" },
      { text: "Je cherche un magasin.", translation: "I am looking for a shop." },
    ],
  },
  {
    id: "fr-family-friends", unitId: "fr-first-conversations", title: "Family & Friends", order: 6,
    vocabulary: [
      { word: "mère", translation: "mother", pronunciation: "MEHR" },
      { word: "ami", translation: "friend", pronunciation: "ah-MEE" },
      { word: "sœur", translation: "sister", pronunciation: "SUR" },
    ],
    phrases: [
      { text: "C'est mon ami.", translation: "This is my friend." },
      { text: "Elle est ma sœur.", translation: "She is my sister." },
    ],
  },
  {
    id: "ja-daily-life", unitId: "ja-first-conversations", title: "Daily Life", order: 2,
    vocabulary: [
      { word: "朝", translation: "morning", pronunciation: "asa" },
      { word: "夜", translation: "night", pronunciation: "yoru" },
      { word: "仕事", translation: "work", pronunciation: "shigoto" },
    ],
    phrases: [
      { text: "朝に働きます。", translation: "I work in the morning.", pronunciation: "asa ni hatarakimasu" },
      { text: "おやすみなさい。", translation: "Good night.", pronunciation: "oyasuminasai" },
    ],
  },
  {
    id: "ja-at-the-cafe", unitId: "ja-first-conversations", title: "At the Café", order: 3,
    vocabulary: [
      { word: "コーヒー", translation: "coffee", pronunciation: "kōhī" },
      { word: "水", translation: "water", pronunciation: "mizu" },
      { word: "お願いします", translation: "please", pronunciation: "onegaishimasu" },
    ],
    phrases: [
      { text: "コーヒーをお願いします。", translation: "A coffee, please.", pronunciation: "kōhī o onegaishimasu" },
      { text: "お水をください。", translation: "Water, please.", pronunciation: "omizu o kudasai" },
    ],
  },
  {
    id: "ja-travel-directions", unitId: "ja-first-conversations", title: "Travel & Directions", order: 4,
    vocabulary: [
      { word: "左", translation: "left", pronunciation: "hidari" },
      { word: "右", translation: "right", pronunciation: "migi" },
      { word: "駅", translation: "station", pronunciation: "eki" },
    ],
    phrases: [
      { text: "駅はどこですか。", translation: "Where is the station?", pronunciation: "eki wa doko desu ka" },
      { text: "右に曲がってください。", translation: "Please turn right.", pronunciation: "migi ni magatte kudasai" },
    ],
  },
  {
    id: "ja-shopping", unitId: "ja-first-conversations", title: "Shopping", order: 5,
    vocabulary: [
      { word: "いくら", translation: "how much", pronunciation: "ikura" },
      { word: "店", translation: "shop", pronunciation: "mise" },
      { word: "安い", translation: "cheap", pronunciation: "yasui" },
    ],
    phrases: [
      { text: "これはいくらですか。", translation: "How much is this?", pronunciation: "kore wa ikura desu ka" },
      { text: "この店はどこですか。", translation: "Where is this shop?", pronunciation: "kono mise wa doko desu ka" },
    ],
  },
  {
    id: "ja-family-friends", unitId: "ja-first-conversations", title: "Family & Friends", order: 6,
    vocabulary: [
      { word: "母", translation: "mother", pronunciation: "haha" },
      { word: "友達", translation: "friend", pronunciation: "tomodachi" },
      { word: "姉", translation: "older sister", pronunciation: "ane" },
    ],
    phrases: [
      { text: "これは私の友達です。", translation: "This is my friend.", pronunciation: "kore wa watashi no tomodachi desu" },
      { text: "姉は元気です。", translation: "My older sister is well.", pronunciation: "ane wa genki desu" },
    ],
  },
  {
    id: "ko-daily-life", unitId: "ko-first-conversations", title: "Daily Life", order: 2,
    vocabulary: [
      { word: "아침", translation: "morning", pronunciation: "achim" },
      { word: "저녁", translation: "evening", pronunciation: "jeonyeok" },
      { word: "일", translation: "work", pronunciation: "il" },
    ],
    phrases: [
      { text: "아침에 일해요.", translation: "I work in the morning.", pronunciation: "achime ilhaeyo" },
      { text: "좋은 저녁이에요.", translation: "Good evening.", pronunciation: "joeun jeonyeogieyo" },
    ],
  },
  {
    id: "ko-at-the-cafe", unitId: "ko-first-conversations", title: "At the Café", order: 3,
    vocabulary: [
      { word: "커피", translation: "coffee", pronunciation: "keopi" },
      { word: "물", translation: "water", pronunciation: "mul" },
      { word: "주세요", translation: "please give me", pronunciation: "juseyo" },
    ],
    phrases: [
      { text: "커피 한 잔 주세요.", translation: "A cup of coffee, please.", pronunciation: "keopi han jan juseyo" },
      { text: "물 주세요.", translation: "Water, please.", pronunciation: "mul juseyo" },
    ],
  },
  {
    id: "ko-travel-directions", unitId: "ko-first-conversations", title: "Travel & Directions", order: 4,
    vocabulary: [
      { word: "왼쪽", translation: "left", pronunciation: "oenjjok" },
      { word: "오른쪽", translation: "right", pronunciation: "oreunjjok" },
      { word: "역", translation: "station", pronunciation: "yeok" },
    ],
    phrases: [
      { text: "역이 어디예요?", translation: "Where is the station?", pronunciation: "yeogi eodiyeyo" },
      { text: "오른쪽으로 가세요.", translation: "Go right.", pronunciation: "oreunjjogeuro gaseyo" },
    ],
  },
  {
    id: "ko-shopping", unitId: "ko-first-conversations", title: "Shopping", order: 5,
    vocabulary: [
      { word: "얼마", translation: "how much", pronunciation: "eolma" },
      { word: "가게", translation: "shop", pronunciation: "gage" },
      { word: "싸다", translation: "cheap", pronunciation: "ssada" },
    ],
    phrases: [
      { text: "이거 얼마예요?", translation: "How much is this?", pronunciation: "igeo eolmayeyo" },
      { text: "가게가 어디예요?", translation: "Where is the shop?", pronunciation: "gagega eodiyeyo" },
    ],
  },
  {
    id: "ko-family-friends", unitId: "ko-first-conversations", title: "Family & Friends", order: 6,
    vocabulary: [
      { word: "어머니", translation: "mother", pronunciation: "eomeoni" },
      { word: "친구", translation: "friend", pronunciation: "chingu" },
      { word: "가족", translation: "family", pronunciation: "gajok" },
    ],
    phrases: [
      { text: "제 친구예요.", translation: "This is my friend.", pronunciation: "je chinguyeyo" },
      { text: "우리 가족이에요.", translation: "This is my family.", pronunciation: "uri gajogieyo" },
    ],
  },
  {
    id: "de-daily-life", unitId: "de-first-conversations", title: "Daily Life", order: 2,
    vocabulary: [
      { word: "Morgen", translation: "morning", pronunciation: "MOR-gen" },
      { word: "Abend", translation: "evening", pronunciation: "AH-bent" },
      { word: "Arbeit", translation: "work", pronunciation: "AR-bite" },
    ],
    phrases: [
      { text: "Ich arbeite am Morgen.", translation: "I work in the morning." },
      { text: "Guten Abend!", translation: "Good evening!" },
    ],
  },
  {
    id: "de-at-the-cafe", unitId: "de-first-conversations", title: "At the Café", order: 3,
    vocabulary: [
      { word: "Kaffee", translation: "coffee", pronunciation: "KAH-fay" },
      { word: "Wasser", translation: "water", pronunciation: "VAH-ser" },
      { word: "bitte", translation: "please", pronunciation: "BIT-uh" },
    ],
    phrases: [
      { text: "Einen Kaffee, bitte.", translation: "A coffee, please." },
      { text: "Die Rechnung, bitte.", translation: "The bill, please." },
    ],
  },
  {
    id: "de-travel-directions", unitId: "de-first-conversations", title: "Travel & Directions", order: 4,
    vocabulary: [
      { word: "links", translation: "left", pronunciation: "LINKS" },
      { word: "rechts", translation: "right", pronunciation: "REKHTS" },
      { word: "Bahnhof", translation: "train station", pronunciation: "BAHN-hohf" },
    ],
    phrases: [
      { text: "Wo ist der Bahnhof?", translation: "Where is the train station?" },
      { text: "Biegen Sie rechts ab.", translation: "Turn right." },
    ],
  },
  {
    id: "de-shopping", unitId: "de-first-conversations", title: "Shopping", order: 5,
    vocabulary: [
      { word: "wie viel", translation: "how much", pronunciation: "vee FEEL" },
      { word: "Laden", translation: "shop", pronunciation: "LAH-den" },
      { word: "günstig", translation: "affordable", pronunciation: "GUEN-stig" },
    ],
    phrases: [
      { text: "Wie viel kostet das?", translation: "How much does that cost?" },
      { text: "Ich suche einen Laden.", translation: "I am looking for a shop." },
    ],
  },
  {
    id: "de-family-friends", unitId: "de-first-conversations", title: "Family & Friends", order: 6,
    vocabulary: [
      { word: "Mutter", translation: "mother", pronunciation: "MOO-ter" },
      { word: "Freund", translation: "friend", pronunciation: "FROYNT" },
      { word: "Schwester", translation: "sister", pronunciation: "SHVES-ter" },
    ],
    phrases: [
      { text: "Das ist mein Freund.", translation: "This is my friend." },
      { text: "Sie ist meine Schwester.", translation: "She is my sister." },
    ],
  },
  {
    id: "zh-daily-life", unitId: "zh-first-conversations", title: "Daily Life", order: 2,
    vocabulary: [
      { word: "早上", translation: "morning", pronunciation: "zǎo shang" },
      { word: "晚上", translation: "evening", pronunciation: "wǎn shang" },
      { word: "工作", translation: "work", pronunciation: "gōng zuò" },
    ],
    phrases: [
      { text: "我早上工作。", translation: "I work in the morning.", pronunciation: "wǒ zǎo shang gōng zuò" },
      { text: "晚上好！", translation: "Good evening!", pronunciation: "wǎn shang hǎo" },
    ],
  },
  {
    id: "zh-at-the-cafe", unitId: "zh-first-conversations", title: "At the Café", order: 3,
    vocabulary: [
      { word: "咖啡", translation: "coffee", pronunciation: "kā fēi" },
      { word: "水", translation: "water", pronunciation: "shuǐ" },
      { word: "请", translation: "please", pronunciation: "qǐng" },
    ],
    phrases: [
      { text: "请给我一杯咖啡。", translation: "A coffee, please.", pronunciation: "qǐng gěi wǒ yì bēi kā fēi" },
      { text: "请给我水。", translation: "Water, please.", pronunciation: "qǐng gěi wǒ shuǐ" },
    ],
  },
  {
    id: "zh-travel-directions", unitId: "zh-first-conversations", title: "Travel & Directions", order: 4,
    vocabulary: [
      { word: "左", translation: "left", pronunciation: "zuǒ" },
      { word: "右", translation: "right", pronunciation: "yòu" },
      { word: "车站", translation: "station", pronunciation: "chē zhàn" },
    ],
    phrases: [
      { text: "车站在哪里？", translation: "Where is the station?", pronunciation: "chē zhàn zài nǎ lǐ" },
      { text: "请向右转。", translation: "Please turn right.", pronunciation: "qǐng xiàng yòu zhuǎn" },
    ],
  },
  {
    id: "zh-shopping", unitId: "zh-first-conversations", title: "Shopping", order: 5,
    vocabulary: [
      { word: "多少钱", translation: "how much", pronunciation: "duō shao qián" },
      { word: "商店", translation: "shop", pronunciation: "shāng diàn" },
      { word: "便宜", translation: "cheap", pronunciation: "pián yi" },
    ],
    phrases: [
      { text: "这个多少钱？", translation: "How much is this?", pronunciation: "zhè ge duō shao qián" },
      { text: "商店在哪里？", translation: "Where is the shop?", pronunciation: "shāng diàn zài nǎ lǐ" },
    ],
  },
  {
    id: "zh-family-friends", unitId: "zh-first-conversations", title: "Family & Friends", order: 6,
    vocabulary: [
      { word: "妈妈", translation: "mother", pronunciation: "mā ma" },
      { word: "朋友", translation: "friend", pronunciation: "péng you" },
      { word: "姐姐", translation: "older sister", pronunciation: "jiě jie" },
    ],
    phrases: [
      { text: "这是我的朋友。", translation: "This is my friend.", pronunciation: "zhè shì wǒ de péng you" },
      { text: "她是我姐姐。", translation: "She is my older sister.", pronunciation: "tā shì wǒ jiě jie" },
    ],
  },
] as const satisfies readonly LessonSeed[];

export const lessons: readonly (LearningLesson & { readonly unitId: UnitId })[] = [
  ...baseLessons,
  ...lessonSeeds.map(makeSampleLesson),
];
