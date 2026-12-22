interface PagesContext {
  env: Record<string, string | undefined>;
}

function stripWrappingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function decodeBase64UrlToUtf8(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(paddingLength);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function isForbiddenSecretKey(key: string): boolean {
  if (!key) return false;
  if (key.startsWith('sb_secret_')) return true;
  const parts = key.split('.');
  if (parts.length === 3 && parts[0].startsWith('eyJ')) {
    try {
      const payloadJson = decodeBase64UrlToUtf8(parts[1]);
      const payload = JSON.parse(payloadJson) as { role?: string };
      if (payload?.role === 'service_role') return true;
    } catch {
      // Ignore malformed JWT decode
    }
  }
  return false;
}

export function onRequestGet(context: PagesContext): Response {
  const supabaseUrl = stripWrappingQuotes(context.env.VITE_SUPABASE_URL || '');
  const rawAnonKey = stripWrappingQuotes(context.env.VITE_SUPABASE_ANON_KEY || '');
  const safeAnonKey = isForbiddenSecretKey(rawAnonKey)
    ? '__SECRET_KEY_REJECTED__'
    : rawAnonKey;

  return new Response(
    JSON.stringify({
      supabaseUrl,
      supabaseAnonKey: safeAnonKey,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}
