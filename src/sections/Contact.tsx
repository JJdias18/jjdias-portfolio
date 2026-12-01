import { ContactForm } from '@/components/contact/ContactForm';
import { DecodeText } from '@/components/effects/DecodeText';
import { AccentTail } from '@/components/ui/AccentTail';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { profile } from '@/content';
import { useLocale } from '@/i18n/useLocale';
import type { SectionProps } from '@/config/sections';

const LINK = 'font-mono text-label-lg text-muted hover:text-text';

export function Contact({ id, index }: SectionProps) {
  const { content } = useLocale();
  const { contact, sections, nav } = content;

  return (
    <section id={id} aria-labelledby="contact-title">
      <div className="mx-auto w-full max-w-page px-6 pt-6 pb-27.5">
        <SectionLabel index={index} className="mb-10">
          <DecodeText text={sections.contact.label} />
        </SectionLabel>
        <div className="flex flex-wrap gap-12">
          <div className="flex flex-[1_1_320px] flex-col items-start gap-4.5">
            <h2 id="contact-title" className="type-heading text-heading">
              <AccentTail>{contact.heading}</AccentTail>
            </h2>
            <p className="text-muted">{contact.text}</p>
            <a href={`mailto:${profile.email}`} className="font-mono text-ui text-text">
              {profile.email}
            </a>
            {[profile.links.github, profile.links.linkedin].map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className={LINK}>
                {link.label}
                <span className="sr-only"> {nav.opensInNewTab}</span>
              </a>
            ))}
          </div>
          <ContactForm className="flex-[1_1_460px]" />
        </div>
      </div>
    </section>
  );
}
