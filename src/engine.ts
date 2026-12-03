export type ActionKind =
  | 'LAUNCH_APP'
  | 'GROUND_UI'
  | 'TAP_COORDINATE'
  | 'INPUT_TEXT'
  | 'SCROLL'
  | 'SPEAK';

export interface PlanAction {
  kind: ActionKind;
  label: string;
  detail: string;
  scene: string;
  highlight?: string;
}

export interface TaskPlan {
  id: string;
  utterance: string;
  transcript: string;
  intent: string;
  actions: PlanAction[];
}

export const SAMPLE_COMMANDS: TaskPlan[] = [
  {
    id: 'netflix',
    utterance: 'Bouni, Netflix kholo aur Interstellar search karo.',
    transcript: 'bouni netflix kholo aur interstellar search karo',
    intent: 'OPEN_APP + SEARCH_TITLE',
    actions: [
      { kind: 'LAUNCH_APP', label: 'LAUNCH_APP', detail: 'com.netflix.mediaclient', scene: 'home', highlight: 'netflix' },
      { kind: 'GROUND_UI', label: 'GROUND_UI', detail: 'locate "Search" icon', scene: 'netflix', highlight: 'search' },
      { kind: 'TAP_COORDINATE', label: 'TAP_COORDINATE', detail: '(x: 812, y: 96)', scene: 'netflix', highlight: 'search' },
      { kind: 'INPUT_TEXT', label: 'INPUT_TEXT', detail: '"Interstellar"', scene: 'netflix-search', highlight: 'input' },
      { kind: 'SPEAK', label: 'SPEAK', detail: '"Interstellar mil gaya — play karoon?"', scene: 'netflix-results' },
    ],
  },
  {
    id: 'whatsapp',
    utterance: 'Ammi ko WhatsApp par "assalam o alaikum" bhejo.',
    transcript: 'ammi ko whatsapp par assalam o alaikum bhejo',
    intent: 'SEND_MESSAGE + CONTACT',
    actions: [
      { kind: 'LAUNCH_APP', label: 'LAUNCH_APP', detail: 'com.whatsapp', scene: 'home', highlight: 'whatsapp' },
      { kind: 'GROUND_UI', label: 'GROUND_UI', detail: 'locate contact "Ammi"', scene: 'whatsapp', highlight: 'ammi' },
      { kind: 'TAP_COORDINATE', label: 'TAP_COORDINATE', detail: '(x: 480, y: 300)', scene: 'whatsapp', highlight: 'ammi' },
      { kind: 'INPUT_TEXT', label: 'INPUT_TEXT', detail: '"assalam o alaikum"', scene: 'whatsapp-chat', highlight: 'composer' },
      { kind: 'TAP_COORDINATE', label: 'TAP_COORDINATE', detail: 'send (x: 902, y: 1180)', scene: 'whatsapp-chat', highlight: 'send' },
      { kind: 'SPEAK', label: 'SPEAK', detail: '"Message Ammi ko bhej diya gaya."', scene: 'whatsapp-sent' },
    ],
  },
  {
    id: 'youtube',
    utterance: 'YouTube par Naats sunao.',
    transcript: 'youtube par naats sunao',
    intent: 'OPEN_APP + PLAY_MEDIA',
    actions: [
      { kind: 'LAUNCH_APP', label: 'LAUNCH_APP', detail: 'com.google.android.youtube', scene: 'home', highlight: 'youtube' },
      { kind: 'GROUND_UI', label: 'GROUND_UI', detail: 'locate "Search"', scene: 'youtube', highlight: 'search' },
      { kind: 'INPUT_TEXT', label: 'INPUT_TEXT', detail: '"naats"', scene: 'youtube', highlight: 'search' },
      { kind: 'TAP_COORDINATE', label: 'TAP_COORDINATE', detail: 'first result (x: 480, y: 420)', scene: 'youtube-results', highlight: 'video' },
      { kind: 'SPEAK', label: 'SPEAK', detail: '"Naat chal rahi hai. Maza aaye!"', scene: 'youtube-playing' },
    ],
  },
];

export function matchCommand(text: string): TaskPlan {
  const t = text.toLowerCase();
  if (t.includes('whatsapp') || t.includes('ammi') || t.includes('message') || t.includes('bhejo')) return SAMPLE_COMMANDS[1];
  if (t.includes('youtube') || t.includes('naat') || t.includes('sunao') || t.includes('video')) return SAMPLE_COMMANDS[2];
  return SAMPLE_COMMANDS[0];
}

export interface GuideStep {
  highlight: string;
  urdu: string;
  english: string;
  tts: string;
}

export interface GuideLesson {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  scene: string;
  steps: GuideStep[];
}

export const GUIDE_LESSONS: GuideLesson[] = [
  {
    id: 'attach',
    title: 'Email par file attach karna',
    subtitle: 'Attach a file to an email',
    icon: 'paperclip',
    scene: 'gmail-compose',
    steps: [
      { highlight: 'compose', urdu: 'Pehle "Compose" button par click karein.', english: 'First, tap the Compose button.', tts: 'Pehle Compose button par click karein.' },
      { highlight: 'to', urdu: '"To" mein email address likhein.', english: 'Type the email address in "To".', tts: 'To mein email address likhein.' },
      { highlight: 'paperclip', urdu: 'Ab is paperclip icon par click karein.', english: 'Now tap this paperclip icon.', tts: 'Ab is paperclip icon par click karein.' },
      { highlight: 'file', urdu: 'Apni file chunein, phir Send dabayein.', english: 'Pick your file, then press Send.', tts: 'Apni file chunein, phir Send dabayein.' },
    ],
  },
  {
    id: 'videocall',
    title: 'Poti se video call',
    subtitle: 'Start a video call on WhatsApp',
    icon: 'video',
    scene: 'whatsapp',
    steps: [
      { highlight: 'zara', urdu: 'Zara ke naam par click karein.', english: 'Tap Zara’s name.', tts: 'Zara ke naam par click karein.' },
      { highlight: 'videocall', urdu: 'Upar video camera icon dabayein.', english: 'Press the video camera icon at the top.', tts: 'Upar video camera icon dabayein.' },
      { highlight: 'callbtn', urdu: 'Call shuru ho gayi — muskurayein!', english: 'The call is starting — smile!', tts: 'Call shuru ho gayi. Muskurayein!' },
    ],
  },
  {
    id: 'voice',
    title: 'Voice message bhejna',
    subtitle: 'Send a voice message',
    icon: 'mic',
    scene: 'whatsapp-chat',
    steps: [
      { highlight: 'mic', urdu: 'Mic icon ko dabaye rakhein.', english: 'Press and hold the mic icon.', tts: 'Mic icon ko dabaye rakhein.' },
      { highlight: 'mic', urdu: 'Bolna shuru karein, phir ungli chhor dein.', english: 'Start speaking, then release your finger.', tts: 'Bolna shuru karein, phir ungli chhor dein.' },
      { highlight: 'sentmsg', urdu: 'Dekhein, aapka voice message chala gaya!', english: 'Look, your voice message was sent!', tts: 'Dekhein, aapka voice message chala gaya!' },
    ],
  },
];

export interface Threat {
  id: string;
  channel: string;
  sender: string;
  body: string;
  risk: number;
  reasons: string[];
  verdict: 'phishing' | 'scam' | 'suspicious' | 'safe';
}

export const THREAT_FEED: Threat[] = [
  {
    id: 't1',
    channel: 'SMS',
    sender: '+92-300-5551234',
    body: 'Mubarak ho! Aap ne Rs. 75,000 jeet lay hain. Fee Rs. 5,000 abhi bhejein: bit.ly/win75k',
    risk: 96,
    reasons: ['Shortened URL (bit.ly)', 'Upfront "fee" demand', 'Unsolicited prize claim'],
    verdict: 'scam',
  },
  {
    id: 't2',
    channel: 'WhatsApp',
    sender: '"Bank Support"',
    body: 'Your account will be blocked. Send your OTP and card number to verify now.',
    risk: 92,
    reasons: ['Requests OTP — banks never ask', 'Urgency pressure ("now")', 'Impersonates bank'],
    verdict: 'phishing',
  },
  {
    id: 't3',
    channel: 'Browser',
    sender: 'secure-bank-verify.tk',
    body: 'Login page asking for password + OTP on a .tk domain with a misspelled logo.',
    risk: 88,
    reasons: ['Untrusted TLD (.tk)', 'Lookalike branding', 'Password + OTP on one page'],
    verdict: 'phishing',
  },
  {
    id: 't4',
    channel: 'SMS',
    sender: 'TCS-Parcel',
    body: 'Parcel on hold. Pay Rs. 2,999 customs via this link to release delivery.',
    risk: 81,
    reasons: ['Unexpected customs fee', 'Payment via SMS link', 'Spoofed courier name'],
    verdict: 'suspicious',
  },
];

export const SAFE_TIPS = [
  'Bank kabhi OTP nahi maangta — kisi ko OTP na batayein.',
  'Links par tap karne se pehle Bouni Protect se scan karwayein.',
  'Unknown numbers se aayi "prize" messages ko ignore karein.',
  'App installs sirf Play Store se karein.',
];
