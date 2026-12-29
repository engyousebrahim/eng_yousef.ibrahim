import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail, MessageCircle, Share2 } from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';
import { useStudio } from '../context/StudioContext';
import { SpotlightCard } from './SpotlightCard';
import { SectionAmbientCanvas } from './SectionAmbientCanvas';

export function ContactSection() {
  const { lang, t } = useStudio();
  const { profile } = usePortfolioData();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSharePortfolio = async () => {
    const shareUrl = window.location.origin + window.location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${t.name} — GIS & Cartography Portfolio`,
          text: t.manifesto,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-alt)] py-24 lg:py-32"
    >
      <SectionAmbientCanvas variant="horizon" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, var(--bg-alt) 0%, transparent 32%, color-mix(in srgb, var(--bg-alt) 72%, transparent) 100%)',
        }}
      />
      <div className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs tabular-nums text-[var(--accent-secondary)]">
              {t.contact.kicker}
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="text-balance text-[clamp(1.9rem,3.4vw,2.9rem)] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                {t.contact.title}
              </h2>
              {lang === 'en' && (
                <span dir="rtl" lang="ar" className="text-lg font-medium text-[var(--ink-muted)]">
                  تواصل معنا
                </span>
              )}
            </div>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {t.contact.desc}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {profile.whatsappUrl && (
                <motion.a
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  href={profile.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-shimmer inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-[0_10px_28px_rgba(var(--accent-rgb),0.26)]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.contact.whatsappBtn}</span>
                </motion.a>
              )}

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)]"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--accent-secondary)]" />
                    <span>{t.contact.emailCopied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[var(--ink-muted)]" />
                    <span>{t.contact.copyEmail}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSharePortfolio}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)]"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--accent-secondary)]" />
                    <span>{t.contact.linkCopied}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-[var(--ink-muted)]" />
                    <span>{t.contact.share}</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7"
          >
            {profile.links.map((link, idx) => (
              <motion.div
                key={link.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
              >
                <SpotlightCard className="h-full rounded-xl">
                  <a
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className="group flex h-full flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors duration-300 hover:border-[var(--accent-secondary)]/70"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--accent-secondary)]">
                        {link.label}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[var(--accent-secondary)]" />
                    </div>
                    <div className="mt-6 flex items-center gap-2.5">
                      {link.id === 'email' && (
                        <Mail className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent-secondary)]" />
                      )}
                      {link.id === 'whatsapp' && (
                        <MessageCircle className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent-secondary)]" />
                      )}
                      <p dir="ltr" className="truncate text-sm font-medium text-[var(--ink-primary)]">
                        {link.displayValue}
                      </p>
                    </div>
                  </a>
                </SpotlightCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
