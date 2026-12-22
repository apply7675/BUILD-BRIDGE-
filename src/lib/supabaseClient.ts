import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type SupabaseConfigStatus = 'configured' | 'missing' | 'invalid';

export type SupabaseErrorKey =
  | 'missing_url'
  | 'missing_key'
  | 'invalid_url'
  | 'secret_key_not_allowed'
  | 'invalid_key'
  | 'client_init_failed';

export interface SupabaseConfigInfo {
  status: SupabaseConfigStatus;
  errorKey: SupabaseErrorKey | null;
  messageHi: string;
  messageEn: string;
}

function stripWrappingQuotes(value: string): string {
  const trimmed = (value || '').trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * Normalizes a Supabase URL value provided via VITE_SUPABASE_URL:
 * - Standard full https:// or http:// project URL (e.g. https://<ref>.supabase.co)
 * - Bare *.supabase.co host missing protocol (prepends https://)
 * - 20-character Supabase project reference ID (expands to https://<ref>.supabase.co)
 * Never requires the variable name to appear in the value.
 */
function normalizeSupabaseUrl(rawInput: string): string | null {
  const cleaned = stripWrappingQuotes(rawInput).replace(/\/+$/, '');
  if (!cleaned || /\s/.test(cleaned)) return null;
  if (/^(MY_|YOUR_|example)/i.test(cleaned)) return null;

  let candidate = cleaned;
  if (/^[a-z0-9]{20}$/i.test(cleaned)) {
    candidate = `https://${cleaned.toLowerCase()}.supabase.co`;
  } else if (
    !/^https?:\/\//i.test(cleaned) &&
    /^[a-z0-9-]+\.supabase\.(co|in|red)$/i.test(cleaned)
  ) {
    candidate = `https://${cleaned}`;
  }

  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      Boolean(parsed.hostname) &&
      !parsed.hostname.includes('your-project')
    ) {
      return parsed.origin + (parsed.pathname === '/' ? '' : parsed.pathname);
    }
    return null;
  } catch {
    return null;
  }
}

function decodeJwtRole(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[0].startsWith('eyJ')) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    const parsed = JSON.parse(json) as { role?: unknown };
    return typeof parsed.role === 'string' ? parsed.role : null;
  } catch {
    return null;
  }
}

function classifyAnonKey(
  rawInput: string,
): 'valid' | 'secret_key_not_allowed' | 'invalid_key' {
  const value = stripWrappingQuotes(rawInput);
  if (!value || /\s/.test(value)) return 'invalid_key';
  if (
    value === '__SECRET_KEY_REJECTED__' ||
    value.startsWith('sb_secret_')
  ) {
    return 'secret_key_not_allowed';
  }
  if (/^(MY_|YOUR_|example)/i.test(value) || value.length < 16) {
    return 'invalid_key';
  }
  // Accept Supabase new-format publishable keys (`sb_publishable_...`)
  if (value.startsWith('sb_publishable_')) {
    return value.length >= 20 ? 'valid' : 'invalid_key';
  }
  // Accept standard Supabase anon JWT (`eyJ...` with 3 parts), rejecting service_role
  const parts = value.split('.');
  if (parts.length === 3 && parts[0].startsWith('eyJ')) {
    const role = decodeJwtRole(value);
    if (role === 'service_role') {
      return 'secret_key_not_allowed';
    }
    return 'valid';
  }
  return 'invalid_key';
}

function errorMessagesForKey(key: SupabaseErrorKey): { hi: string; en: string } {
  switch (key) {
    case 'missing_url':
      return {
        hi: 'पब्लिक कुंजी मिली है, लेकिन प्रोजेक्ट URL खाली है। कृपया एनवायरनमेंट सेटिंग में अपना Supabase HTTPS प्रोजेक्ट URL (या 20-अक्षरों का प्रोजेक्ट रेफ़रेंस) जोड़ें।',
        en: 'The public key is set, but the Supabase project URL is empty. Add your HTTPS project URL (https://<ref>.supabase.co) in the environment settings.',
      };
    case 'missing_key':
      return {
        hi: 'प्रोजेक्ट URL मिला है, लेकिन पब्लिक कुंजी खाली है। कृपया अपनी sb_publishable_ या anon कुंजी जोड़ें।',
        en: 'The Supabase project URL is set, but the public key is empty. Add your sb_publishable_ or anon key in the environment settings.',
      };
    case 'invalid_url':
      return {
        hi: 'दिया गया Supabase प्रोजेक्ट URL सही रूप में नहीं है। यह https://<project-ref>.supabase.co जैसा वैध HTTPS URL होना चाहिए।',
        en: 'The configured Supabase project URL is not in a valid format. Please provide a valid HTTPS URL such as https://<project-ref>.supabase.co.',
      };
    case 'secret_key_not_allowed':
      return {
        hi: 'सुरक्षा त्रुटि: फ्रंटएंड पब्लिक कुंजी के लिए गुप्त (sb_secret_ या service_role) कुंजी नहीं डाल सकते। कृपया केवल पब्लिक sb_publishable_ या anon कुंजी उपयोग करें।',
        en: 'Security error: Do NOT use a secret key (sb_secret_ or service_role) in the frontend environment. Use only your public sb_publishable_ or anon key.',
      };
    case 'invalid_key':
      return {
        hi: 'दी गई पब्लिक कुंजी मान्य Supabase प्रारूप (sb_publishable_... या anon JWT) में नहीं है।',
        en: 'The configured public key does not match a valid Supabase publishable key (sb_publishable_...) or anon JWT.',
      };
    case 'client_init_failed':
      return {
        hi: 'Supabase क्लाइंट शुरू करने में त्रुटि हुई। कृपया प्रोजेक्ट URL और पब्लिक कुंजी जांचें।',
        en: 'Failed to initialize the Supabase client. Please verify the project URL and public key.',
      };
  }
}

function initializeClientFromValues(
  rawUrlInput: string,
  rawKeyInput: string,
): { client: SupabaseClient | null; info: SupabaseConfigInfo } {
  const rawUrl = stripWrappingQuotes(rawUrlInput);
  const rawKey = stripWrappingQuotes(rawKeyInput);

  if (!rawUrl && !rawKey) {
    return {
      client: null,
      info: {
        status: 'missing',
        errorKey: null,
        messageHi: '',
        messageEn: '',
      },
    };
  }

  if (!rawUrl) {
    const msgs = errorMessagesForKey('missing_url');
    return {
      client: null,
      info: {
        status: 'invalid',
        errorKey: 'missing_url',
        messageHi: msgs.hi,
        messageEn: msgs.en,
      },
    };
  }

  if (!rawKey) {
    const msgs = errorMessagesForKey('missing_key');
    return {
      client: null,
      info: {
        status: 'invalid',
        errorKey: 'missing_key',
        messageHi: msgs.hi,
        messageEn: msgs.en,
      },
    };
  }

  const normalizedUrl = normalizeSupabaseUrl(rawUrl);
  if (!normalizedUrl) {
    const msgs = errorMessagesForKey('invalid_url');
    return {
      client: null,
      info: {
        status: 'invalid',
        errorKey: 'invalid_url',
        messageHi: msgs.hi,
        messageEn: msgs.en,
      },
    };
  }

  const keyCheck = classifyAnonKey(rawKey);
  if (keyCheck !== 'valid') {
    const msgs = errorMessagesForKey(keyCheck);
    return {
      client: null,
      info: {
        status: 'invalid',
        errorKey: keyCheck,
        messageHi: msgs.hi,
        messageEn: msgs.en,
      },
    };
  }

  try {
    const client = createClient(normalizedUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    return {
      client,
      info: {
        status: 'configured',
        errorKey: null,
        messageHi: '',
        messageEn: '',
      },
    };
  } catch {
    const msgs = errorMessagesForKey('client_init_failed');
    return {
      client: null,
      info: {
        status: 'invalid',
        errorKey: 'client_init_failed',
        messageHi: msgs.hi,
        messageEn: msgs.en,
      },
    };
  }
}

const initialUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const initialKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
const initialResult = initializeClientFromValues(initialUrl, initialKey);

export let supabase: SupabaseClient | null = initialResult.client;
export let supabaseConfigInfo: SupabaseConfigInfo = initialResult.info;
export let isSupabaseConfigured: boolean = initialResult.info.status === 'configured';

export function applyRuntimeSupabaseConfig(
  runtimeUrl: string,
  runtimeKey: string,
): SupabaseConfigInfo {
  const res = initializeClientFromValues(runtimeUrl, runtimeKey);
  supabase = res.client;
  supabaseConfigInfo = res.info;
  isSupabaseConfigured = res.info.status === 'configured';
  return res.info;
}

/**
 * Queries Supabase's SECURITY DEFINER function `is_approved_admin()`,
 * which compares the authenticated confirmed auth.users email against
 * the protected `public.admin_allowlist` table in PostgreSQL.
 * Returns false whenever Supabase is unconfigured or user is not an approved admin.
 */
export async function checkApprovedAdminInDatabase(): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { data, error } = await supabase.rpc('is_approved_admin');
    if (error) return false;
    return data === true;
  } catch {
    return false;
  }
}

export async function logAdminAuditEvent(params: {
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
}): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('admin_audit_logs').insert({
      admin_email: params.adminEmail,
      action: params.action,
      target_type: params.targetType,
      target_id: params.targetId,
      details: params.details,
    });
  } catch {
    // Non-fatal audit logging guard
  }
}
