/** At most this many messages per sender in the window. */
export const RATE_LIMIT = { max: 5, windowMinutes: 60 } as const;

/** Salted SHA-256 of an IP address, hex encoded. The IP itself is never stored. */
export async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Whether a sender already reached the limit, counting their stored messages in the window.
 * Backed by D1 (the same table as the messages), so it needs no extra infrastructure and is
 * consistent across Worker instances.
 */
export async function isRateLimited(
  db: D1Database,
  ipHash: string,
  { max, windowMinutes } = RATE_LIMIT,
): Promise<boolean> {
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS total FROM contact_messages
       WHERE ip_hash = ?1 AND created_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now', ?2)`,
    )
    .bind(ipHash, `-${windowMinutes} minutes`)
    .first<{ total: number }>();
  return (row?.total ?? 0) >= max;
}
