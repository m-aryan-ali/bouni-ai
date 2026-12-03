export interface ChatMessage {
  id: number;
  who: 'user' | 'bouni';
  text: string;
}

type DetectedLang = 'urdu' | 'pashto' | 'roman' | 'english';

const PASHTO_CHARS_RE = /[ټډړږښګڼځڅېۍ]/;
const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
const ROMAN_URDU_RE =
  /\b(assalam|salam|kya|kiya|kaise|kese|haal|hoon|hai|hain|aap|tum|main|samjhe|samjhi|sikhao|seekh|kholo|shukriya|meherbani|acha|theek|karo|batao|aur|phir|latifa|kahani|thak|madad|bhai|behen|saheli|hanji|nahi)\b/;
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
  return userMsgs.length > 0 ? userMsgs[userMsgs.length - 1].text : null;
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
    /\b(salam|assalam|hello|hi|hey|kese ho|kaise ho|kya haal|sab theek|how are you|sanga ye|kha ye)\b/.test(
      lower
    ) ||
    clean.includes('السلام') ||
    clean.includes('کیا حال') ||
    clean.includes('څنګه')
  ) {
    const pools: Record<DetectedLang, string[]> = {
      urdu: [
        'وعلیکم السلام! میں بالکل ٹھیک ہوں، شکریہ۔ بتائیے آج میں آپ کی کیا مدد کروں — کوئی کام، رہنمائی، یا تحفظ؟',
        'السلام علیکم! اللہ کا شکر ہے، میں حاضر ہوں۔ آپ سنائیں کیسے مزاج ہیں اور آج فون پر کیا کرنا ہے؟',
        'وعلیکم السلام! آپ سے بات کر کے اچھا لگا۔ آج کوئی نئی چیز سیکھنی ہے یا کوئی کام کروانا ہے؟',
      ],
      pashto: [
        'وعلیکم السلام! زه بالکل ښه یم، مننه. ووایاست نن ستاسو څه مرسته وکړم؟',
        'سلامونه! زه ستاسو ملګرې بوني یم، هر څه په پښتو یا اردو کې ویلی شئ.',
        'پخیر راغلئ! زه ښه یم، نن غواړئ کوم کار وکړو که کوم نوی شی زده کړو؟',
      ],
      roman: [
        'Wa alaikum assalam! Main bilkul theek hoon, shukriya. Aap sunayein, aaj koi kaam karwana hai, kuch seekhna hai, ya koi message check karna hai?',
        'Assalam-o-Alaikum! Alhamdulillah main theek hoon aur sunne ke liye tayyar hoon. Aaj kis cheez mein madad chahiye?',
        'Salam! Bohat khushi hui aap se baat karke. Boliye, aaj DO, GUIDE, ya PROTECT mein se kya madad karoon?',
      ],
      english: [
        'Wa alaikum assalam! I am doing great and ready to help. Would you like me to run a task, guide you step by step, or check something for safety?',
        'Hello! I am doing well, thank you for asking. How is your day going, and what would you like to do together?',
        'Hi there! Good to hear from you. Tell me what you need help with today.',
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
        `میں بونی ہوں — آپ کی ڈیجیٹل سہیلی۔ میں تین کام کرتی ہوں: DO سے ایپس چلاتی ہوں، GUIDE سے قدم بہ قدم سکھاتی ہوں، اور PROTECT سے فراڈ سے بچاتی ہوں۔`,
        `میں اردو، رومن اردو، پشتو، ہندکو اور انگریزی سمجھتی ہوں۔ آپ مجھے کوئی بھی کام بولیں یا سوال پوچھیں، میں فوراً مدد کروں گی۔`,
      ],
      pashto: [
        'زه بوني یم — ستاسو ډیجیټل ملګرې. زه ایپس خلاصولی شم، په اسانه طریقه درته ښوونه کوم، او د درغلۍ نه مو ساتم.',
        'زه پښتو، اردو، هندکو او انګلیسي پوهیږم. هره پوښتنه یا کار چې لرئ، په بې فکرۍ راته ووایاست.',
      ],
      roman: [
        `Main ne samjha ke aap meri capabilities pooch rahe hain${contextSnippet}. Main Bouni hoon: DO mein kaam karti hoon, GUIDE mein step-by-step sikhati hoon, aur PROTECT mein scam se bachati hoon.`,
        `Main aapki baat Urdu, Roman Urdu, Pashto, Hindko aur English mein samajh sakti hoon${contextSnippet}. Aap bas bol kar batayein ke phone par kya karna hai.`,
        `Main aapki digital saheli hoon! Chahe WhatsApp chalana seekhna ho, koi link check karna ho, ya sirf gap-shap karni ho — main yahin hoon.`,
      ],
      english: [
        `I am Bouni, your multilingual digital companion${contextSnippet}. I can perform tasks in DO mode, teach you step by step in GUIDE mode, and check suspicious links or OTP scams in PROTECT mode.`,
        `I understand English, Urdu, Roman Urdu, Pashto, and Hindko. Tell me what you want to learn, check, or automate on your phone.`,
      ],
    };
    return pickVaried(pools[lang], history, clean);
  }

  // 3. Safety / scam queries mentioned inside chat
  if (
    /\b(otp|fraud|scam|phishing|pin|lottery|dhoka|link)\b/.test(lower) ||
    clean.includes('فراڈ') ||
    clean.includes('لنک')
  ) {
    const pools: Record<DetectedLang, string[]> = {
      urdu: [
        'خبردار! کوئی بھی بینک یا سرکاری ادارہ فون پر او ٹی پی یا پن کوڈ نہیں مانگتا۔ مشکوک لنک پر کلک نہ کریں اور PROTECT اسکرین میں اس کی جانچ کریں۔',
        'یہ پیغام خطرناک ہو سکتا ہے۔ براہِ کرم اپنا شناختی کارڈ نمبر، بینک تفصیل یا کوڈ ہرگز شیئر نہ کریں۔',
      ],
      roman: [
        'Rukiye! Bank, JazzCash ya EasyPaisa kabhi call ya WhatsApp par OTP nahi maangta. Kisi ko code na dein aur PROTECT mode mein scan check zaroor karein.',
        'Yeh scam ya phishing ki nishani lagti hai. Anjaan link par tap na karein — agar ghalti se click ho gaya ho to bank helpline par fauran rabta karein.',
      ],
      pashto: [
        'پام کوئ! هیڅ بانک په زنګ یا میسج کې ستاسو کوډ او پټه شمیره نه غواړي. چا ته خپل OTP مه ورکوئ.',
        'دا لینک کیدای شي خطرناک وي. مهرباني وکړئ پرې کلیک مه کوئ او د PROTECT برخه وګورئ.',
      ],
      english: [
        'Hold on! Legitimate banks and services never ask for your OTP or PIN over a call or message. Do not click suspicious links — check them in PROTECT mode.',
        'That sounds like a phishing attempt. Never share card photos, CNIC details, or verification codes with unknown senders.',
      ],
    };
    return pickVaried(pools[lang], history, clean);
  }

  // 4. How-to / teaching mentions inside chat
  if (
    /\b(sikhao|seekh|teach|kaise|tareeqa|kiven|how to)\b/.test(lower) ||
    clean.includes('کیسے') ||
    clean.includes('طریقہ')
  ) {
    const pools: Record<DetectedLang, string[]> = {
      urdu: [
        'بالکل! آپ GUIDE اسکرین کھول کر مجھ سے بول کر پوچھیں، میں ایک ایک قدم آسان الفاظ میں سمجھاؤں گی۔',
        'فکر نہ کریں، میں ساتھ ہوں۔ آپ GUIDE موڈ میں جا کر "Talk to Guide" دبائیں تو میں قدم بہ قدم سکھا دوں گی۔',
      ],
      roman: [
        'Bilkul! Aap GUIDE mode mein jayein ya yahin pooch lein — main bilkul aaram se, ek ek qadam karke sikhaungi.',
        'Zaroor sikhaungi! Koi jaldi nahi hai. Aap GUIDE screen par voice se bhi pooch sakte hain ke kaunsa button dabana hai.',
      ],
      pashto: [
        'هرومرو! تاسو GUIDE برخې ته لاړ شئ، زه به درته په اسانه پښتو کې ګام په ګام وښایم.',
        'هیڅ فکر مه کوئ، زه درته هره طریقه په ارامه او روښانه ډول ښیم.',
      ],
      english: [
        'I would love to teach you! Open the GUIDE tab and tap the mic to ask any task—I will walk you through each step one by one.',
        'No rush at all. Head into GUIDE mode and ask your question by voice or text for numbered step-by-step help.',
      ],
    };
    return pickVaried(pools[lang], history, clean);
  }

  // 5. Jokes, mood, tiredness, encouragement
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

  // 6. Thanks / goodbye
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

  // 7. Follow-up / continuation cues
  if (
    /\b(aur batao|phir|aage|what else|tell me more|kya matlab|hanji|yes|ok|acha|ji)\b/.test(
      lower
    ) &&
    prevUserTopic
  ) {
    const pools: Record<DetectedLang, string[]> = {
      urdu: [
        `جی بالکل، آپ کی پچھلی بات ("${prevUserTopic.slice(0, 35)}") کے حوالے سے بتاؤں تو آپ مزید تفصیل لکھیں یا مائیک پر بولیں تاکہ میں صحیح راستہ دکھا سکوں۔`,
        'جی ہاں، میں سن رہی ہوں! آپ چاہیں تو اسے DO، GUIDE، یا PROTECT میں چلا کر دیکھ سکتے ہیں۔',
      ],
      roman: [
        `Hanji! Aap ne jo abhi kaha ("${prevUserTopic.slice(0, 35)}"), us ke baare mein thora aur batayein — kya aap chahte hain ke main ise khud karke dikhaon ya step by step samjhaon?`,
        'Bilkul, main aapki baat follow kar rahi hoon. Agla sawal poochiye ya batayein kis app mein madad chahiye?',
      ],
      pashto: [
        'هو، زه ستاسو خبره تعقیبوم! مهرباني وکړئ لږ نور واضح ووایاست چې څه مرسته درسره وکړم.',
      ],
      english: [
        `Got it — continuing from "${prevUserTopic.slice(0, 35)}": would you like me to run that action, walk through steps, or check if something is safe?`,
        'Sure thing! Tell me a little more detail so I can give you the exact help you need.',
      ],
    };
    return pickVaried(pools[lang], history, clean);
  }

  // 8. Varied contextual clarifying replies (never repeating the same one twice)
  const fallbackPools: Record<DetectedLang, string[]> = {
    urdu: [
      `میں نے آپ کی بات سنی: "${clean.slice(0, 45)}". کیا آپ چاہتے ہیں کہ میں کوئی ایپ کھولوں، طریقہ سکھاؤں، یا پیغام کی حفاظت چیک کروں؟`,
      'بہت خوب! تھوڑا سا مزید بتائیں تاکہ میں بالکل درست مدد کر سکوں — اردو یا انگریزی کسی میں بھی بولیں۔',
      'میں آپ کے ساتھ ہوں۔ آپ فون کے کسی فیچر، واٹس ایپ، یا حفاظتی سوال کے بارے میں پوچھ سکتے ہیں۔',
    ],
    pashto: [
      `ما ستاسو خبره واوریده: "${clean.slice(0, 45)}". ایا تاسو غواړئ یو کار وکړم، طریقه درته وښیم، که کوم لینک وګورم؟`,
      'مهرباني وکړئ لږ نور تفصیل راکړئ — زه په پښتو او اردو دواړو کې مرسته کولی شم.',
      'زه ستاسو سره یم! هره پوښتنه یا د موبایل ستونزه چې لرئ، راته ووایاست.',
    ],
    roman: [
      `Main ne suna: "${clean.slice(0, 45)}". Kya aap chahte hain ke main yeh kaam khud kar doon, step-by-step sikhaon, ya safety check karoon?`,
      'Samajh rahi hoon! Thora aur wazeh batayein — jaise WhatsApp, YouTube, EasyPaisa, ya kisi call/message ke baare mein?',
      'Acha sawal hai! Aap mujh se Urdu, Pashto, Hindko ya English mein pooch sakte hain — agla qadam kya lena hai?',
    ],
    english: [
      `I heard "${clean.slice(0, 45)}". Would you like me to perform an action, teach you step by step, or check something for safety?`,
      'Interesting! Tell me a bit more about what you have in mind so I can guide you or jump into the right mode.',
      'I am listening—feel free to ask about a phone task, a tutorial, or just keep chatting with me.',
    ],
  };

  return pickVaried(fallbackPools[lang], history, clean);
}
