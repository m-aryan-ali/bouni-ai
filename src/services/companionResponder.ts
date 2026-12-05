import { BouniRoute } from './intentRouter';

export interface ChatMessage {
  id: number;
  who: 'user' | 'bouni';
  text: string;
}

export interface FollowUpRedirect {
  route: Exclude<BouniRoute, '/companion'>;
  query: string;
  ackText: string;
}

type DetectedLang = 'urdu' | 'pashto' | 'roman' | 'english';

const PASHTO_CHARS_RE = /[ټډړږښګڼځڅېۍ]/;
const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
const ROMAN_URDU_RE =
  /\b(assalam|salam|kya|kiya|kaise|kese|haal|hoon|hai|hain|aap|tum|main|samjhe|samjhi|sikhao|seekh|kholo|shukriya|meherbani|acha|theek|karo|batao|aur|phir|latifa|kahani|thak|madad|bhai|behen|saheli|hanji|nahi|apka|aapka)\b/;
const PASHTO_ROMAN_RE = /\b(sanga|staso|manana|kha|kegi|okhra|de|rata|pukhto|pashto)\b/;

export function detectConversationalLanguage(text: string): DetectedLang {
  const lower = text.toLowerCase();
  if (PASHTO_CHARS_RE.test(text) || PASHTO_ROMAN_RE.test(lower)) {
    return 'pashto';
  }
  if (ARABIC_SCRIPT_RE.test(text)) {
    return 'urdu';
  }
  if (ROMAN_URDU_RE.test(lower)) {
    return 'roman';
  }
  return 'english';
}

function pickVaried(pool: string[], history: ChatMessage[], seedText: string): string {
  const botReplies = history.filter((m) => m.who === 'bouni').map((m) => m.text);
  const lastReply = botReplies[botReplies.length - 1];
  const recentSet = new Set(botReplies.slice(-3));

  const fresh = pool.filter((item) => !recentSet.has(item));
  const candidates = fresh.length > 0 ? fresh : pool.filter((item) => item !== lastReply);
  const finalPool = candidates.length > 0 ? candidates : pool;

  const index = (botReplies.length + seedText.length) % finalPool.length;
  return finalPool[index];
}

function findLastUserTopic(history: ChatMessage[]): string | null {
  const userMsgs = history.filter((m) => m.who === 'user');
  for (let i = userMsgs.length - 1; i >= 0; i -= 1) {
    const candidate = userMsgs[i].text.trim();
    if (candidate.split(/\s+/).length >= 2) {
      return candidate;
    }
  }
  return userMsgs.length > 0 ? userMsgs[userMsgs.length - 1].text : null;
}

/**
 * Resolve short multi-turn confirmations (e.g. "yes", "teach me", "guide me", "kar do")
 * against the user's previous topic so Companion can auto-navigate to /guide, /do, or /protect.
 */
export function resolveFollowUpRedirect(input: string, history: ChatMessage[]): FollowUpRedirect | null {
  const clean = input.trim();
  const lower = clean.toLowerCase();
  const prevTopic = findLastUserTopic(history);
  const lang = detectConversationalLanguage(clean);

  const wantsGuide =
    /\b(teach me|guide me|step by step|sikhao|sikha do|sikha dein|tareeqa batao|samjhao)\b/.test(lower) ||
    clean.includes('سکھاؤ') ||
    clean.includes('سمجھاؤ');

  const wantsDo =
    /\b(do it|run it|perform|kar do|kar dein|chala do|khol do)\b/.test(lower) ||
    clean.includes('کر دو') ||
    clean.includes('کھول دو');

  const wantsProtect =
    /\b(check safety|scan it|check link|check karo|check karein|safety check)\b/.test(lower) ||
    clean.includes('چیک کریں');

  const isGenericYes = /^(yes|yeah|yep|sure|ok|okay|hanji|han|ji|jee|bilkul|zaroor|theek hai|ہاں|جی)$/i.test(
    lower
  );

  if (!prevTopic && !wantsGuide && !wantsDo && !wantsProtect) {
    return null;
  }

  const query = prevTopic && prevTopic.toLowerCase() !== lower ? prevTopic : clean;

  if (wantsGuide || (isGenericYes && prevTopic && /\b(email|whatsapp|easypaisa|jazzcash|wifi|setting|batao|likhna|banan|kaise|how|sikhao)\b/i.test(prevTopic))) {
    const ackByLang: Record<DetectedLang, string> = {
      urdu: `جی ضرور! میں آپ کو GUIDE پر لے جا رہی ہوں تاکہ "${query}" قدم بہ قدم سکھا سکوں۔`,
      pashto: `هرومرو! زه تاسو GUIDE ته بیایم چې "${query}" ګام په ګام درته وښیم.`,
      roman: `Bilkul! Main aapko GUIDE par le ja rahi hoon taake "${query}" step by step sikha sakoon.`,
      english: `Opening Guide mode now to walk you through "${query}" step by step.`,
    };
    return { route: '/guide', query, ackText: ackByLang[lang] };
  }

  if (wantsDo || (isGenericYes && prevTopic && /\b(open|kholo|play|call|send|bhejo|alarm|search|youtube|gmail|maps)\b/i.test(prevTopic))) {
    const ackByLang: Record<DetectedLang, string> = {
      urdu: `ٹھیک ہے، میں یہ کام DO موڈ میں چلا رہی ہوں: "${query}"`,
      pashto: `سمه ده، زه دا کار په DO برخه کې کوم: "${query}"`,
      roman: `Theek hai, main yeh kaam DO mode mein chala rahi hoon: "${query}"`,
      english: `Got it — running "${query}" in Do mode now.`,
    };
    return { route: '/do', query, ackText: ackByLang[lang] };
  }

  if (wantsProtect || (isGenericYes && prevTopic && /\b(link|otp|scam|fraud|message|pin|safe)\b/i.test(prevTopic))) {
    const ackByLang: Record<DetectedLang, string> = {
      urdu: `میں فوراً PROTECT اسکرین کھول کر "${query}" کی جانچ کرتی ہوں۔`,
      pashto: `زه سمدلاسه PROTECT برخه خلاصوم چې "${query}" وګورم.`,
      roman: `Main fauran PROTECT screen par "${query}" check karti hoon.`,
      english: `Opening Protect mode to scan "${query}" for safety.`,
    };
    return { route: '/protect', query, ackText: ackByLang[lang] };
  }

  return null;
}

/**
 * Format a short confirmation message when Companion automatically routes an intent
 * to /do, /guide, or /protect.
 */
export function buildRouteHandoffMessage(route: Exclude<BouniRoute, '/companion'>, text: string): string {
  const lang = detectConversationalLanguage(text);
  if (route === '/guide') {
    if (lang === 'urdu') return 'جی ضرور! میں آپ کو GUIDE پر لے جا رہی ہوں تاکہ قدم بہ قدم سکھا سکوں…';
    if (lang === 'pashto') return 'هرومرو! زه تاسو GUIDE برخې ته بیایم چې ګام په ګام درته وښیم…';
    if (lang === 'roman') return 'Bilkul! Main aapko GUIDE par le ja rahi hoon taake step-by-step sikha sakoon…';
    return 'Opening Guide mode to walk you through this step by step…';
  }
  if (route === '/do') {
    if (lang === 'urdu') return 'ٹھیک ہے، میں آپ کو DO موڈ میں لے جا کر یہ کام کرتی ہوں…';
    if (lang === 'pashto') return 'سمه ده، زه تاسو DO برخې ته بیایم چې دا کار وکړم…';
    if (lang === 'roman') return 'Theek hai, main aapko DO mode mein le ja kar yeh kaam karti hoon…';
    return 'Switching to Do mode to run that action for you…';
  }
  if (lang === 'urdu') return 'خبردار! میں آپ کو PROTECT اسکرین پر لے جا کر اس کی جانچ کرتی ہوں…';
  if (lang === 'pashto') return 'پام کوئ! زه تاسو PROTECT برخې ته بیایم چې دا وګورم…';
  if (lang === 'roman') return 'Rukiye! Main aapko PROTECT screen par le ja kar iski safety check karti hoon…';
  return 'Opening Protect mode to check this for scams and safety…';
}

/**
 * Generate a natural, varied, multi-turn conversational response in Roman Urdu,
 * Urdu, Pashto, or English without repeating the previous reply verbatim.
 */
export function generateCompanionReply(input: string, history: ChatMessage[]): string {
  const clean = input.trim();
  const lower = clean.toLowerCase();
  const lang = detectConversationalLanguage(clean);
  const prevUserTopic = findLastUserTopic(history);

  // 1. Greetings & wellbeing
  if (
    /\b(salam|assalam|hello|hi|hey|kese ho|kaise ho|kya haal|kiya haal|haal hai|sab theek|how are you|sanga ye|kha ye)\b/.test(
      lower
    ) ||
    clean.includes('السلام') ||
    clean.includes('کیا حال') ||
    clean.includes('کس طرح ہو') ||
    clean.includes('ٹھیک ہو') ||
    clean.includes('څنګه')
  ) {
    const pools: Record<DetectedLang, string[]> = {
      urdu: [
        'وعلیکم السلام! میں بالکل ٹھیک ہوں، شکریہ۔ آپ سنائیں کیسے مزاج ہیں اور آج میں آپ کی کیا مدد کروں؟',
        'اللہ کا شکر ہے، میں بالکل ٹھیک اور حاضر ہوں! بتائیے آج کوئی کام کروانا ہے، کچھ سیکھنا ہے، یا صرف بات کرنی ہے؟',
        'میں بالکل خیریت سے ہوں، پوچھنے کا شکریہ! آپ کیسے ہیں؟',
      ],
      pashto: [
        'وعلیکم السلام! زه بالکل ښه یم، مننه. تاسو څنګه یاست او نن څه مرسته درسره وکړم؟',
        'سلامونه! زه بالکل ښه یم، ستاسو ملګرې بوني حاضره ده — هر څه په پښتو یا اردو کې ویلی شئ.',
        'پخیر راغلئ! زه ښه یم، نن غواړئ کوم کار وکړو که کوم نوی شی زده کړو؟',
      ],
      roman: [
        'Main bilkul theek hoon, shukriya! Aap sunayein, aap kaise hain aur aaj main aapki kya madad karoon?',
        'Alhamdulillah main bilkul theek hoon aur sunne ke liye tayyar hoon! Boliye, aaj koi kaam karna hai ya kuch seekhna hai?',
        'Main bohat achi hoon, poochne ka shukriya! Aap batayein aaj kis cheez mein madad chahiye?',
      ],
      english: [
        'I am doing great, thank you for asking! How are you doing today, and how can I help?',
        'Doing well and ready to help! Would you like me to run a task, teach you something step by step, or just chat?',
        'Hello! I am doing wonderful. Tell me what you have in mind today.',
      ],
    };
    return pickVaried(pools[lang], history, clean);
  }

  // 2. What did Bouni understand / who are you / capabilities
  if (
    /\b(kiya samjhe|kya samjhe|samajh|tum kaun|kaun ho|who are you|what can you do|kya kar sakti|what did you understand|bouni kya)\b/.test(
      lower
    ) ||
    clean.includes('کی سمجھ') ||
    clean.includes('تم کون') ||
    clean.includes('څوک یئ')
  ) {
    const contextSnippet = prevUserTopic ? ` (Pichli baat: "${prevUserTopic.slice(0, 40)}")` : '';
    const pools: Record<DetectedLang, string[]> = {
      urdu: [
        'میں بونی ہوں — آپ کی ڈیجیٹل سہیلی۔ آپ مجھے کوئی بھی کام بولیں، سوال پوچھیں، یا مشکوک لنک دکھائیں، میں فوراً متعلقہ اسکرین کھول کر مدد کروں گی۔',
        'میں اردو، رومن اردو، پشتو، ہندکو اور انگریزی سمجھتی ہوں۔ بس اپنی ضرورت بولیں، میں خود صحیح موڈ چلا دوں گی۔',
      ],
      pashto: [
        'زه بوني یم — ستاسو ډیجیټل ملګرې. تاسو چې هر کار یا پوښتنه ووایئ، زه په خپله سمه برخه خلاصوم او مرسته درسره کوم.',
        'زه پښتو، اردو، هندکو او انګلیسي پوهیږم. هره پوښتنه چې لرئ، په بې فکرۍ راته ووایاست.',
      ],
      roman: [
        `Main ne samjha ke aap meri capabilities pooch rahe hain${contextSnippet}. Aap mujhe bas apna kaam ya sawal bolein — main khud DO, GUIDE ya PROTECT mode khol kar madad kar doongi.`,
        `Main aapki baat Urdu, Roman Urdu, Pashto, Hindko aur English mein samajh sakti hoon${contextSnippet}. Aap bas bol kar batayein ke phone par kya karna hai.`,
        'Main aapki digital saheli hoon! Chahe WhatsApp ya email seekhna ho, koi link check karna ho, ya gap-shap karni ho — bas mujhe bolein.',
      ],
      english: [
        `I am Bouni, your multilingual digital companion${contextSnippet}. Just tell me what you want to do, learn, or check for safety, and I will jump straight into the right mode for you.`,
        'I understand English, Urdu, Roman Urdu, Pashto, and Hindko. Tell me what you need help with and I will take care of it.',
      ],
    };
    return pickVaried(pools[lang], history, clean);
  }

  // 3. Jokes, mood, tiredness, encouragement
  if (
    /\b(joke|latifa|funny|bore|tired|thak|sad|mood|kahani|story|motivate)\b/.test(lower) ||
    clean.includes('لطیفہ') ||
    clean.includes('کہانی') ||
    clean.includes('نیند')
  ) {
    const pools: Record<DetectedLang, string[]> = {
      urdu: [
        'ایک ہلکا پھلکا لطیفہ سنیں: استانی نے پوچھا "وقت کی قدر کیا ہے؟" بچے نے کہا "جب فون کی بیٹری دو فیصد رہ جائے اور چارجر نہ ملے!" امید ہے آپ مسکرا دیے ہوں گے۔',
        'اگر آپ تھک گئے ہیں تو تھوڑا سا پانی پی لیں اور آنکھوں کو آرام دیں۔ آپ بہت اچھا کام کر رہے ہیں!',
      ],
      roman: [
        'Ek chota sa joke suniye: Jab Ammi kahein "Phone rakh do", aur aap kahein "Bas 2 minute", to woh 2 minute kabhi khatam nahi hote! Muskura dein zara.',
        'Agar thakawat ho rahi hai to thora sa aaram kar lein. Seekhne mein waqt lagta hai, aur aap roz behtar ho rahe hain — shabash!',
        'Dil chota na karein! Chahe nayi app seekhni ho ya sirf baat karni ho, aapki saheli Bouni hamesha saath hai.',
      ],
      pashto: [
        'یوه خوږه خبره واورئ: که ستړي شوي یاست لږ دم وکړئ، اوبه وڅښئ، او هر کار په ارامه کوئ — تاسو ډیر ښه روان یاست!',
        'خفه کیږئ مه! نوي شیان ورو ورو زده کیږي او زه ستاسو سره هر وخت ملګرې یم.',
      ],
      english: [
        'Here is a quick smile for you: Why did the smartphone go to school? Because it wanted to improve its reception! Hope that brightened your moment.',
        'Take a deep breath and a short break if you feel tired. You are doing great, and I am right here whenever you need a hand.',
      ],
    };
    return pickVaried(pools[lang], history, clean);
  }

  // 4. Thanks / goodbye
  if (
    /\b(shukriya|thanks|thank you|meherbani|manana|bye|allah hafiz|khuda hafiz)\b/.test(lower) ||
    clean.includes('شکریہ') ||
    clean.includes('مننه')
  ) {
    const pools: Record<DetectedLang, string[]> = {
      urdu: [
        'بہت شکریہ! جب بھی ضرورت ہو مجھے بلا لیں۔ اللہ حافظ!',
        'کوئی بات نہیں، یہ تو میرا فرض ہے۔ اپنا خیال رکھیں!',
      ],
      roman: [
        'Koi baat nahi, hamesha khushi hoti hai madad karke! Jab bhi zaroorat ho awaaz de dein.',
        'Meherbani! Apna khayal rakhein aur jab chahein wapas baat karein.',
      ],
      pashto: [
        'ستاسو هم مننه! هر وخت چې مرسته پکار وه، زه دلته یم.',
        'خوشحاله اوسئ! په مخه مو ښه، خپل خیال ساتئ.',
      ],
      english: [
        'You are very welcome! Anytime you need help or want to chat, just tap the mic.',
        'Happy to help! Take care and reach out whenever you need me.',
      ],
    };
    return pickVaried(pools[lang], history, clean);
  }

  // 5. Varied contextual clarifying replies (never repeating the same one twice)
  const fallbackPools: Record<DetectedLang, string[]> = {
    urdu: [
      `میں نے آپ کی بات سنی: "${clean.slice(0, 45)}"۔ بتائیے کیا میں یہ کام خود کروں، قدم بہ قدم سکھاؤں، یا حفاظت چیک کروں؟`,
      'بہت خوب! تھوڑا سا مزید بتائیں تاکہ میں بالکل درست مدد کر سکوں — اردو یا انگریزی کسی میں بھی بولیں۔',
      'میں سن رہی ہوں! آپ فون کے کسی فیچر، ای میل، واٹس ایپ، یا حفاظتی سوال کے بارے میں پوچھ سکتے ہیں۔',
    ],
    pashto: [
      `ما ستاسو خبره واوریده: "${clean.slice(0, 45)}". ایا تاسو غواړئ یو کار وکړم، طریقه درته وښیم، که کوم لینک وګورم؟`,
      'مهرباني وکړئ لږ نور تفصیل راکړئ — زه په پښتو او اردو دواړو کې مرسته کولی شم.',
      'زه ستاسو سره یم! هره پوښتنه یا د موبایل ستونزه چې لرئ، راته ووایاست.',
    ],
    roman: [
      `Main ne suna: "${clean.slice(0, 45)}". Kya aap chahte hain ke main yeh kaam khud kar doon, step-by-step sikhaon, ya safety check karoon?`,
      'Samajh rahi hoon! Thora aur wazeh batayein — jaise email likhna, WhatsApp, EasyPaisa, ya kisi message ke baare mein?',
      'Acha sawal hai! Aap mujh se Urdu, Pashto, Hindko ya English mein pooch sakte hain — agla qadam kya lena hai?',
    ],
    english: [
      `I heard "${clean.slice(0, 45)}". Would you like me to perform an action, teach you step by step, or check something for safety?`,
      'Interesting! Tell me a bit more about what you have in mind so I can jump straight into helping you.',
      'I am listening—feel free to ask about a phone task, a tutorial, or just keep chatting with me.',
    ],
  };

  return pickVaried(fallbackPools[lang], history, clean);
}
