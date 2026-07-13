import type { InquiryDto } from '@gemstone/contracts';

import type { EmailMessage } from '../ports/email.port';

function purposeLabel(value: InquiryDto['consultationPurpose']): string {
  if (!value) return 'Not specified';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Admin notification template for a new inquiry (no provider send). */
export function buildInquiryAdminNotificationEmail(
  inquiry: InquiryDto,
  adminEmail: string,
): EmailMessage {
  const lines = [
    `New inquiry ${inquiry.referenceNumber}`,
    '',
    `Type: ${inquiry.inquiryType}`,
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    inquiry.phone ? `Phone: ${inquiry.phone}` : undefined,
    inquiry.preferredContact ? `Preferred contact: ${inquiry.preferredContact}` : undefined,
    inquiry.consultationPurpose ? `Purpose: ${purposeLabel(inquiry.consultationPurpose)}` : undefined,
    inquiry.budget ? `Budget: ${inquiry.budget}` : undefined,
    inquiry.preferredDate ? `Preferred date: ${inquiry.preferredDate}` : undefined,
    inquiry.preferredTime ? `Preferred time: ${inquiry.preferredTime}` : undefined,
    inquiry.referenceCode ? `Reference: ${inquiry.referenceCode}` : undefined,
    inquiry.sourcePath ? `Source path: ${inquiry.sourcePath}` : undefined,
    inquiry.inquirySource ? `Inquiry source: ${inquiry.inquirySource}` : undefined,
    '',
    'Message:',
    inquiry.message,
  ].filter((line): line is string => line != null);

  return {
    to: adminEmail,
    subject: `[Inquiry] ${inquiry.referenceNumber} — ${inquiry.name}`,
    text: lines.join('\n'),
    html: `<pre style="font-family:Georgia,serif;white-space:pre-wrap">${lines.join('\n')}</pre>`,
    replyTo: inquiry.email,
  };
}

/** Customer confirmation template after inquiry submission. */
export function buildInquiryCustomerConfirmationEmail(inquiry: InquiryDto): EmailMessage {
  const text = [
    `Dear ${inquiry.name},`,
    '',
    'Thank you for requesting a private consultation.',
    `Your reference number is ${inquiry.referenceNumber}.`,
    '',
    'A specialist will respond within one business day with next steps.',
    '',
    'With kind regards,',
    'The Gemstone House team',
  ].join('\n');

  return {
    to: inquiry.email,
    subject: `Consultation received — ${inquiry.referenceNumber}`,
    text,
    html: `<div style="font-family:Georgia,serif;line-height:1.6;color:#1a1a1a">
      <p>Dear ${inquiry.name},</p>
      <p>Thank you for requesting a private consultation.</p>
      <p>Your reference number is <strong>${inquiry.referenceNumber}</strong>.</p>
      <p>A specialist will respond within one business day with next steps.</p>
      <p>With kind regards,<br/>The Gemstone House team</p>
    </div>`,
  };
}
