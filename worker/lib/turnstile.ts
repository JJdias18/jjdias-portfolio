const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

interface SiteverifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

export type TurnstileVerifier = (token: string, remoteIp: string | null) => Promise<boolean>;

/**
 * Server-side Turnstile check. Tokens are single use and valid for 300s, so a token is only
 * trusted after Cloudflare confirms it here. Network or parsing failures count as a failed
 * challenge (fail closed).
 */
export function createTurnstileVerifier(secret: string): TurnstileVerifier {
  return async (token, remoteIp) => {
    const body = new FormData();
    body.append('secret', secret);
    body.append('response', token);
    if (remoteIp) body.append('remoteip', remoteIp);

    try {
      const response = await fetch(SITEVERIFY_URL, { method: 'POST', body });
      if (!response.ok) return false;
      const result: SiteverifyResponse = await response.json();
      return result.success;
    } catch {
      return false;
    }
  };
}
