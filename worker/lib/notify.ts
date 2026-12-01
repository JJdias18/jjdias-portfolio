/** Sender of the notifications. It must belong to a domain onboarded in Cloudflare Email Sending. */
export const NOTIFY_FROM = { name: 'joaquindias.com', email: 'notifications@joaquindias.com' };

const SUBJECT_NAME_MAX = 60;

/** A stored contact message, as the owner should receive it. */
export interface ContactNotification {
  name: string;
  email: string;
  message: string;
  locale: string;
}

/** Sends a notification for a stored message. Never throws: failures are logged. */
export type ContactNotifier = (message: ContactNotification) => Promise<void>;

/** Collapses control characters (CR/LF included) so visitor input cannot shape header lines. */
function singleLine(value: string): string {
  return value.replace(/\p{Cc}+/gu, ' ').trim();
}

/**
 * Builds the notification email. Plain text only, so nothing the visitor typed is ever rendered
 * as HTML. Reply-To is the visitor, so answering the email answers them.
 */
export function buildNotificationEmail(
  message: ContactNotification,
  to: string,
  receivedAt = new Date(),
): EmailMessageBuilder {
  const name = singleLine(message.name);
  const shortName =
    name.length > SUBJECT_NAME_MAX ? `${name.slice(0, SUBJECT_NAME_MAX - 1)}…` : name;

  return {
    from: NOTIFY_FROM,
    to,
    replyTo: { name, email: message.email },
    subject: `New message from ${shortName} · joaquindias.com`,
    text: [
      'New message from the contact form on joaquindias.com.',
      '',
      `Name:     ${name}`,
      `Email:    ${message.email}`,
      `Language: ${message.locale}`,
      `Received: ${receivedAt.toISOString()}`,
      '',
      '----------------------------------------',
      message.message,
      '----------------------------------------',
      '',
      `Reply to this email to answer ${name} directly.`,
      'A copy is stored in the D1 database joaquindias-contact.',
    ].join('\n'),
  };
}

function errorSummary(error: unknown): string {
  if (error instanceof Error) {
    const code = (error as Error & { code?: unknown }).code;
    return typeof code === 'string' ? `${code}: ${error.message}` : error.message;
  }
  return String(error);
}

/**
 * Email notifier backed by a `send_email` binding. The recipient comes from a secret so the
 * personal address stays out of the public repository; without it the notification is skipped.
 * Logs never include the visitor's message.
 */
export function createEmailNotifier(sender: SendEmail, to: string | undefined): ContactNotifier {
  return async (message) => {
    if (!to) {
      console.warn('CONTACT_NOTIFY_TO is not set; skipping the contact notification');
      return;
    }
    try {
      await sender.send(buildNotificationEmail(message, to));
    } catch (error) {
      console.error(`Contact notification failed (${errorSummary(error)})`);
    }
  };
}
