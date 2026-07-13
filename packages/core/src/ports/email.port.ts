/** Outbound email message — provider-agnostic. */
export type EmailMessage = {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

/**
 * Email delivery port (Phase 3.6 architecture).
 * Concrete providers (Resend, SES, SMTP) plug in later — no third-party wiring yet.
 */
export interface EmailPort {
  send(message: EmailMessage): Promise<void>;
}

/** No-op adapter used until a provider is configured. */
export function createNoopEmailAdapter(): EmailPort {
  return {
    async send(_message: EmailMessage): Promise<void> {
      // Intentionally empty — templates are prepared; delivery is deferred.
    },
  };
}
