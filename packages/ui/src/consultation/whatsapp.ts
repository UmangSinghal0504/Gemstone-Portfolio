export type WhatsAppConsultationContext = {
  name?: string;
  gemstoneName?: string;
  referenceCode?: string;
  budget?: string;
  purpose?: string;
  referenceNumber?: string;
};

/** Builds a wa.me deep link with a prefilled luxury consultation message. */
export function buildWhatsAppConsultationLink(
  whatsappNumber: string | undefined,
  context: WhatsAppConsultationContext = {},
): string | null {
  const digits = (whatsappNumber ?? '').replace(/\D/g, '');
  if (!digits) return null;

  const lines = [
    'Hello — I would like to arrange a private gemstone consultation.',
    context.name ? `Name: ${context.name}` : undefined,
    context.gemstoneName ? `Gemstone: ${context.gemstoneName}` : undefined,
    context.referenceCode ? `Reference code: ${context.referenceCode}` : undefined,
    context.budget ? `Budget: ${context.budget}` : undefined,
    context.purpose ? `Purpose: ${context.purpose}` : undefined,
    context.referenceNumber ? `Inquiry reference: ${context.referenceNumber}` : undefined,
  ].filter((line): line is string => Boolean(line));

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${digits}?text=${text}`;
}
