import { useId, useRef, useState } from 'react';
import { TurnstileWidget } from './TurnstileWidget';
import { Button } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import { useLocale } from '@/i18n/useLocale';
import { cx } from '@/lib/cx';
import {
  contactFieldsSchema,
  type ContactErrorCode,
  type ContactField,
  type ContactRequest,
  type ContactResponse,
} from '@shared/schemas/contact';

const FIELD = 'flex flex-col gap-2 text-label-lg text-muted';
const INPUT =
  'rounded-control border bg-bg px-3.5 py-3 text-ui text-text placeholder:text-muted aria-invalid:border-accent';
const FIELDS: readonly ContactField[] = ['name', 'email', 'message'];

type Status = 'idle' | 'sending' | 'success' | ContactErrorCode | 'network';

/**
 * Contact form. Validates with the same Zod schema as the Worker, shows errors next to each
 * field (linked with aria-describedby), announces the outcome in a live region, and sends the
 * message with a Turnstile token. Tokens are single use, so the widget is re-created after
 * every attempt.
 */
export function ContactForm({ className }: { className?: string }) {
  const { content, locale } = useLocale();
  const { form } = content.contact;
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [invalid, setInvalid] = useState<readonly ContactField[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);

  const fieldId = (field: string) => `${id}-${field}`;
  const errorId = (field: ContactField) => `${id}-${field}-error`;

  const focusFirst = (fields: readonly ContactField[]) => {
    const first = FIELDS.find((field) => fields.includes(field));
    if (first) document.getElementById(fieldId(first))?.focus();
  };

  const renewChallenge = () => {
    setToken(null);
    setWidgetKey((key) => key + 1);
  };

  async function handleSubmit(form: HTMLFormElement) {
    const data = new FormData(form);
    const parsed = contactFieldsSchema.safeParse({
      name: data.get('name'),
      email: data.get('email'),
      message: data.get('message'),
    });

    if (!parsed.success) {
      const fields = FIELDS.filter((field) =>
        parsed.error.issues.some((issue) => issue.path[0] === field),
      );
      setInvalid(fields);
      setStatus('validation');
      focusFirst(fields);
      return;
    }
    setInvalid([]);

    if (!token) {
      setStatus('turnstile');
      return;
    }

    setStatus('sending');
    const honeypot = data.get('website');
    const body: ContactRequest = {
      ...parsed.data,
      website: typeof honeypot === 'string' ? honeypot : '',
      turnstileToken: token,
      locale,
    };

    try {
      const response = await fetch(siteConfig.contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as ContactResponse;
      if (result.ok) {
        setStatus('success');
        formRef.current?.reset();
      } else {
        setStatus(result.error);
        if (result.fields) {
          setInvalid(result.fields);
          focusFirst(result.fields);
        }
      }
    } catch {
      setStatus('network');
    }
    renewChallenge();
  }

  const fieldProps = (field: ContactField) => {
    const isInvalid = invalid.includes(field);
    return {
      id: fieldId(field),
      name: field,
      'aria-invalid': isInvalid || undefined,
      'aria-describedby': isInvalid ? errorId(field) : undefined,
      className: cx(INPUT, isInvalid ? 'border-accent' : 'border-line'),
    };
  };

  const fieldError = (field: ContactField) =>
    invalid.includes(field) ? (
      <span id={errorId(field)} className="text-label text-accent">
        {form.errors[field]}
      </span>
    ) : null;

  const statusMessage =
    status === 'idle' ? '' : status === 'sending' ? form.sending : form.status[status];

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit(event.currentTarget);
      }}
      className={cx(
        'relative flex flex-col gap-4 rounded-card border border-line bg-surface p-7',
        className,
      )}
    >
      <div className="flex flex-wrap gap-4">
        <div className={cx(FIELD, 'flex-[1_1_180px]')}>
          <label htmlFor={fieldId('name')}>{form.name}</label>
          <input
            {...fieldProps('name')}
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            placeholder={form.namePlaceholder}
          />
          {fieldError('name')}
        </div>
        <div className={cx(FIELD, 'flex-[1_1_180px]')}>
          <label htmlFor={fieldId('email')}>{form.email}</label>
          <input
            {...fieldProps('email')}
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder={form.emailPlaceholder}
          />
          {fieldError('email')}
        </div>
      </div>
      <div className={FIELD}>
        <label htmlFor={fieldId('message')}>{form.message}</label>
        <textarea
          {...fieldProps('message')}
          rows={5}
          required
          maxLength={5000}
          placeholder={form.messagePlaceholder}
          className={cx(fieldProps('message').className, 'resize-y')}
        />
        {fieldError('message')}
      </div>

      {/* Honeypot: off screen and out of the tab order, so only bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={fieldId('website')}>{form.honeypot}</label>
        <input
          id={fieldId('website')}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TurnstileWidget
          key={widgetKey}
          siteKey={siteConfig.turnstileSiteKey}
          language={locale}
          onToken={setToken}
        />
        <Button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? form.sending : form.submit}
        </Button>
      </div>

      <p
        role="status"
        className={cx(
          'min-h-[1.5em] text-label-lg',
          status === 'success' ? 'text-text' : 'text-accent',
        )}
      >
        {statusMessage}
      </p>
    </form>
  );
}
