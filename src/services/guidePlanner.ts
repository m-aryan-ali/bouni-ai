import { GUIDE_LESSONS, GuideLesson } from '../engine';

const EXTRA_GUIDES: { keywords: string[]; lesson: GuideLesson }[] = [
  {
    keywords: ['easypaisa', 'jazzcash', 'bill', 'payment', 'ایزی پیسہ', 'جیز کیش', 'بل'],
    lesson: {
      id: 'mobile-wallet',
      title: 'EasyPaisa / JazzCash se bill ya payment',
      subtitle: 'Pay bills or send money safely',
      icon: 'wallet',
      scene: 'home',
      steps: [
        {
          highlight: 'home',
          urdu: 'Phone par EasyPaisa ya JazzCash app kholein aur apna PIN daal kar login karein.',
          english: 'Open EasyPaisa or JazzCash and sign in with your PIN.',
          tts: 'Phone par EasyPaisa ya JazzCash app kholein aur apna PIN daal kar login karein.',
        },
        {
          highlight: 'home',
          urdu: 'Home screen par "Bill Payment" ya "Money Transfer" option par tap karein.',
          english: 'Tap "Bill Payment" or "Money Transfer" on the home screen.',
          tts: 'Home screen par Bill Payment ya Money Transfer option par tap karein.',
        },
        {
          highlight: 'home',
          urdu: 'Consumer number ya mobile number likhein aur naam tasdeeq karein.',
          english: 'Enter the reference or phone number and verify the recipient name.',
          tts: 'Consumer number ya mobile number likhein aur naam tasdeeq karein.',
        },
        {
          highlight: 'home',
          urdu: 'Raqam check kar ke "Pay Now" dabayein. Apna MPIN kisi ko na batayein.',
          english: 'Confirm the amount and tap "Pay Now". Never share your MPIN with anyone.',
          tts: 'Raqam check kar ke Pay Now dabayein. Apna MPIN kisi ko na batayein.',
        },
      ],
    },
  },
  {
    keywords: ['balance', 'sim', 'load', 'بیلنس', 'سم'],
    lesson: {
      id: 'sim-balance',
      title: 'SIM ka balance check karna',
      subtitle: 'Check prepaid mobile balance',
      icon: 'call',
      scene: 'home',
      steps: [
        {
          highlight: 'home',
          urdu: 'Apne phone ki green Phone (Dialer) app kholein.',
          english: 'Open the green Phone (Dialer) app on your home screen.',
          tts: 'Apne phone ki green Phone app kholein.',
        },
        {
          highlight: 'home',
          urdu: 'Network ke mutabiq code dial karein: Jazz *111#, Telenor *444#, Zong *222#, Ufone *124#.',
          english: 'Dial your carrier USSD code: Jazz *111#, Telenor *444#, Zong *222#, or Ufone *124#.',
          tts: 'Apni SIM ka code dial karein, jaise Jazz ke liye star 111 hash ya Telenor ke liye star 444 hash.',
        },
        {
          highlight: 'home',
          urdu: 'Call (green) button dabayein aur screen par aane wala balance message parhein.',
          english: 'Press the green Call button and read your remaining balance on screen.',
          tts: 'Call button dabayein aur screen par apna balance dekh lein.',
        },
      ],
    },
  },
  {
    keywords: ['wifi', 'wi-fi', 'data', 'bluetooth', 'brightness', 'setting', 'وائی فای', 'ڈیٹا', 'بلوٹوتھ', 'روشنی'],
    lesson: {
      id: 'phone-settings',
      title: 'Wi-Fi, Data aur Phone Settings',
      subtitle: 'Adjust network & display settings',
      icon: 'settings',
      scene: 'home',
      steps: [
        {
          highlight: 'home',
          urdu: 'Screen ke bilkul upar se ungli neeche swipe karein taake Quick Settings khul jaye.',
          english: 'Swipe down from the top edge of the screen to open Quick Settings.',
          tts: 'Screen ke upar se ungli neeche swipe karein taake Quick Settings khul jaye.',
        },
        {
          highlight: 'home',
          urdu: 'Wi-Fi ya Mobile Data icon par ek baar tap kar ke use on karein.',
          english: 'Tap the Wi-Fi or Mobile Data icon once to turn it on.',
          tts: 'Wi-Fi ya Mobile Data icon par tap kar ke use on karein.',
        },
        {
          highlight: 'home',
          urdu: 'Wi-Fi network chunn-ne ke liye Wi-Fi icon ko 2 second dabaye rakhein aur password likhein.',
          english: 'Press and hold the Wi-Fi icon for 2 seconds to choose a network and enter its password.',
          tts: 'Wi-Fi network chunn-ne ke liye Wi-Fi icon ko thori der dabaye rakhein aur password likhein.',
        },
      ],
    },
  },
  {
    keywords: ['play store', 'download', 'install', 'پلے اسٹور', 'ڈاؤن لوڈ'],
    lesson: {
      id: 'play-store',
      title: 'Play Store se app download karna',
      subtitle: 'Install trusted apps safely',
      icon: 'download',
      scene: 'home',
      steps: [
        {
          highlight: 'home',
          urdu: 'Phone par Google Play Store icon par tap karein.',
          english: 'Tap the Google Play Store icon on your phone.',
          tts: 'Phone par Google Play Store icon par tap karein.',
        },
        {
          highlight: 'home',
          urdu: 'Upar Search bar mein app ka naam likhein aur keyboard par Search dabayein.',
          english: 'Type the app name in the top Search bar and press Search.',
          tts: 'Upar Search bar mein app ka naam likhein aur search karein.',
        },
        {
          highlight: 'home',
          urdu: 'Asli app pehchan kar "Install" button par click karein aur download mukammal hone dein.',
          english: 'Check the developer name and ratings, then tap "Install" and wait for it to finish.',
          tts: 'Asli app dekh kar Install button dabayein aur download mukammal hone dein.',
        },
      ],
    },
  },
  {
    keywords: ['block', 'بلاک'],
    lesson: {
      id: 'whatsapp-block',
      title: 'WhatsApp par kisi ko block karna',
      subtitle: 'Stop unwanted messages or calls',
      icon: 'ban',
      scene: 'whatsapp',
      steps: [
        {
          highlight: 'zara',
          urdu: 'WhatsApp kholein aur us shakhs ki chat open karein jise block karna hai.',
          english: 'Open WhatsApp and tap the chat of the person you want to block.',
          tts: 'WhatsApp kholein aur us shakhs ki chat open karein.',
        },
        {
          highlight: 'videocall',
          urdu: 'Upar daayen taraf 3 dots menu par tap karein aur "More" chunein.',
          english: 'Tap the 3-dot menu at the top right, then select "More".',
          tts: 'Upar daayen taraf teen dots par tap karein aur More chunein.',
        },
        {
          highlight: 'callbtn',
          urdu: '"Block" par tap kar ke tasdeeq karein — ab unke messages aur calls nahi aayenge.',
          english: 'Tap "Block" to confirm — they will no longer be able to call or message you.',
          tts: 'Block par tap kar ke tasdeeq karein.',
        },
      ],
    },
  },
];

/** Build a structured, numbered step-by-step GuideLesson for any spoken or typed user query. */
export function buildGuideLesson(query: string): GuideLesson {
  const clean = query.trim();
  const lower = clean.toLowerCase();

  if (lower.includes('email') || lower.includes('gmail') || lower.includes('attach') || clean.includes('ای میل')) {
    return GUIDE_LESSONS[0];
  }
  if (lower.includes('video') || lower.includes('ویڈیو کال')) {
    return GUIDE_LESSONS[1];
  }
  if (lower.includes('voice') || lower.includes('وائس میسج') || lower.includes('غږیز')) {
    return GUIDE_LESSONS[2];
  }

  for (const entry of EXTRA_GUIDES) {
    if (entry.keywords.some((kw) => lower.includes(kw) || clean.includes(kw))) {
      return entry.lesson;
    }
  }

  const label = clean.length > 48 ? `${clean.slice(0, 48)}…` : clean;
  return {
    id: `custom-${Date.now()}`,
    title: label,
    subtitle: 'Interactive voice-guided walkthrough',
    icon: 'book',
    scene: 'custom',
    steps: [
      {
        highlight: 'step1',
        urdu: `Sab se pehle apne phone ki home screen par mutaliqa app kholein ("${label}").`,
        english: `First, open the relevant app from your home screen for: "${label}".`,
        tts: `Sab se pehle apne phone par mutaliqa app kholein.`,
      },
      {
        highlight: 'step2',
        urdu: 'Screen par Search ya Settings icon dhoondein aur us par aaram se tap karein.',
        english: 'Look for the Search, Menu, or Settings icon and tap it once.',
        tts: 'Screen par Search ya Settings icon dhoondein aur tap karein.',
      },
      {
        highlight: 'step3',
        urdu: 'Zaroori maloomat darj karein, phir screen par dikhaye gaye Save ya Send button se tasdeeq karein.',
        english: 'Enter the required details carefully and confirm using Save, Next, or Send.',
        tts: 'Zaroori maloomat likh kar Save ya Send button dabayein.',
      },
      {
        highlight: 'step4',
        urdu: 'Agar koi OTP ya password maanga jaye jo mashkook lage, to ruk kar BOUNI PROTECT se check karein.',
        english: 'If anything asks unexpectedly for an OTP or password, pause and verify in BOUNI PROTECT.',
        tts: 'Agar koi mashkook code maanga jaye to BOUNI PROTECT se zaroor check karein.',
      },
    ],
  };
}

export type GuideVoiceAction = 'next' | 'repeat' | 'prev' | 'done' | 'ask';

/** Parse spoken step-navigation commands during an active interactive guide. */
export function parseGuideVoiceCommand(transcript: string): GuideVoiceAction {
  const lower = transcript.trim().toLowerCase();
  if (/\b(next|next step|agla|agla qadam|aage|continue)\b/.test(lower) || lower.includes('اگلا')) {
    return 'next';
  }
  if (/\b(repeat|again|dobara|phir|re-read)\b/.test(lower) || lower.includes('دوبارہ')) {
    return 'repeat';
  }
  if (/\b(prev|previous|back|peeche)\b/.test(lower) || lower.includes('پیچھے')) {
    return 'prev';
  }
  if (/\b(done|finish|complete|mukammal|stop)\b/.test(lower) || lower.includes('مکمل')) {
    return 'done';
  }
  return 'ask';
}
