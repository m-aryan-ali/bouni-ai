import { DEFAULT_ROUTER_URL, normalizeRouterUrl, useSettings } from '../store';

export type BouniIntent = 'DO' | 'GUIDE' | 'PROTECT' | 'UNKNOWN';
export type BouniRoute = '/do' | '/guide' | '/protect' | '/companion';

export interface IntentRouterResponse {
  text: string;
  intent: BouniIntent;
  confidence: number;
  probabilities: Record<BouniIntent, number>;
  route: BouniRoute;
  source: 'api' | 'fallback';
}

export interface RouterHealthResult {
  ok: boolean;
  url: string;
  latencyMs: number;
  error?: string;
}

export const INTENT_ROUTES: Record<BouniIntent, BouniRoute> = {
  DO: '/do',
  GUIDE: '/guide',
  PROTECT: '/protect',
  UNKNOWN: '/companion',
};

const VALID_ROUTES = new Set<BouniRoute>(['/do', '/guide', '/protect', '/companion']);
const VALID_INTENTS = new Set<BouniIntent>(['DO', 'GUIDE', 'PROTECT', 'UNKNOWN']);

export function getRouterBaseUrl(): string {
  const configured = useSettings.getState().routerUrl || DEFAULT_ROUTER_URL;
  return normalizeRouterUrl(configured);
}

/** Lightweight offline heuristic used if the local Python router service is unreachable. */
export function fallbackRouteIntent(text: string): IntentRouterResponse {
  const cleaned = text.trim();
  const lower = cleaned.toLowerCase();

  let intent: BouniIntent = 'UNKNOWN';

  if (
    /\b(otp|fraud|scam|phishing|virus|hack|dhoka|pin)\b/.test(lower) ||
    lower.includes('link safe') ||
    lower.includes('فراڈ') ||
    lower.includes('محفوظ') ||
    lower.includes('خوندي')
  ) {
    intent = 'PROTECT';
  } else if (
    /\b(how|teach|explain|sikhao|seekh|kaise|tareeqa|kiven|sanga)\b/.test(lower) ||
    lower.includes('کیسے') ||
    lower.includes('طریقہ') ||
    lower.includes('څنګه')
  ) {
    intent = 'GUIDE';
  } else if (
    /\b(open|kholo|khol|play|search|call|send|bhejo|laga|alarm|whatsapp|youtube|netflix|gmail|chrome|maps|wifi|wi-fi|bluetooth|flashlight)\b/.test(
      lower
    ) ||
    lower.includes('کھولو') ||
    lower.includes('بھیجو') ||
    lower.includes('چلاؤ') ||
    lower.includes('خلاص')
  ) {
    intent = 'DO';
  }

  const probabilities: Record<BouniIntent, number> = {
    DO: intent === 'DO' ? 0.7 : 0.1,
    GUIDE: intent === 'GUIDE' ? 0.7 : 0.1,
    PROTECT: intent === 'PROTECT' ? 0.7 : 0.1,
    UNKNOWN: intent === 'UNKNOWN' ? 0.7 : 0.1,
  };

  return {
    text: cleaned,
    intent,
    confidence: 0.7,
    probabilities,
    route: INTENT_ROUTES[intent],
    source: 'fallback',
  };
}

/** Verify connectivity to serve.py over localhost or LAN without modifying backend routes. */
export async function checkRouterHealth(
  overrideUrl?: string,
  timeoutMs = 2200
): Promise<RouterHealthResult> {
  const url = overrideUrl ? normalizeRouterUrl(overrideUrl) : getRouterBaseUrl();
  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${url}/route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'assalam o alaikum' }),
      signal: controller.signal,
    });
    const latencyMs = Date.now() - startedAt;

    if (!response.ok) {
      return { ok: false, url, latencyMs, error: `HTTP ${response.status}` };
    }

    const data = (await response.json()) as Partial<IntentRouterResponse>;
    if (!data.intent || !VALID_INTENTS.has(data.intent)) {
      return { ok: false, url, latencyMs, error: 'Invalid router response' };
    }

    return { ok: true, url, latencyMs };
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Timed out — check Wi-Fi & firewall'
        : 'Unreachable — check IP and serve.py';
    return { ok: false, url, latencyMs, error: message };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Call the local BOUNI intent router HTTP endpoint (/route) with a short timeout
 * and graceful offline fallback so UI navigation never hangs or fails.
 */
export async function classifyIntent(text: string, timeoutMs = 2500): Promise<IntentRouterResponse> {
  const cleaned = text.trim();
  if (!cleaned) {
    return fallbackRouteIntent('');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${getRouterBaseUrl()}/route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleaned }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return fallbackRouteIntent(cleaned);
    }

    const data = (await response.json()) as Partial<IntentRouterResponse>;
    const intent = data.intent && VALID_INTENTS.has(data.intent) ? data.intent : 'UNKNOWN';
    const route = data.route && VALID_ROUTES.has(data.route) ? data.route : INTENT_ROUTES[intent];

    return {
      text: typeof data.text === 'string' ? data.text : cleaned,
      intent,
      confidence: typeof data.confidence === 'number' ? data.confidence : 0,
      probabilities: data.probabilities ?? fallbackRouteIntent(cleaned).probabilities,
      route,
      source: 'api',
    };
  } catch {
    return fallbackRouteIntent(cleaned);
  } finally {
    clearTimeout(timer);
  }
}
